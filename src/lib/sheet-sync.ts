/**
 * Sheet SYNC (v1.2) — one-way mirror: Postgres → Google Sheets.
 *
 * The sheet stopped being a lead source and became a lead *database view*.
 * Postgres remains the single source of truth; this module writes snapshots of
 * the `leads`, `activity_log` and `suppressions` tables into three tabs.
 *
 * Design notes:
 *  - **Leads + Suppressions are full snapshots** (`clear` then `write`). That is
 *    the only way a status change or a deletion can be reflected — an append-
 *    only log would keep showing a lead as "new" forever.
 *  - **Activity is append-only** (`append`), because it is a history: rewriting
 *    it every time would burn quota and lose ordering.
 *  - **Coalescing**: changes land in bursts (one pipeline run flips a lead's
 *    status ~6 times). `scheduleSheetSync()` debounces so a burst costs one
 *    write, not one per keystroke.
 *  - **Serialized**: a module-level promise chain guarantees two syncs never
 *    overlap and interleave their clear/write pairs.
 *  - **Never throws into callers.** A Sheets outage must not fail a send, a
 *    reply poll or a delete. Every entry point catches and records the error.
 */

import { db } from "@/db";
import { activityLog, leads, suppressions } from "@/db/schema";
import { desc, gt } from "drizzle-orm";
import {
  appendSheetValues,
  ensureTab,
  parseServiceAccount,
  parseSpreadsheetId,
  replaceSheetValues,
  type ServiceAccount,
} from "./google-sheets";
import { getSetting, setSetting, SETTING_KEYS } from "./settings";
import { logActivity } from "./activity";

export const TAB_LEADS = "Leads";
export const TAB_ACTIVITY = "Activity";
export const TAB_SUPPRESSIONS = "Suppressions";

/** Safety net: even with event-driven sync, reconcile on a slow cadence. */
const SAFETY_NET_MS = 30 * 60 * 1000;
/** Debounce window — coalesces bursts of lead changes into one write. */
const DEBOUNCE_MS = 8_000;
/**
 * Hard ceiling: during a long pipeline run the debounce would keep being pushed
 * back, so cap how long a pending change may wait before it is flushed anyway.
 */
const MAX_DEFER_MS = 60_000;

export interface SheetSyncResult {
  ok: boolean;
  skipped?: "disabled" | "not_configured" | "busy";
  leads: number;
  activity: number;
  suppressions: number;
  tabsCreated: string[];
  durationMs: number;
  error?: string;
  at: string;
}

interface SyncConfig {
  enabled: boolean;
  sa: ServiceAccount;
  spreadsheetId: string;
}

/** Reads and validates the connection settings. Returns null + a reason when unusable. */
async function readConfig(): Promise<
  { config: SyncConfig } | { skip: "disabled" | "not_configured"; detail: string }
> {
  const [enabledRaw, saRaw, sheetRaw] = await Promise.all([
    getSetting(SETTING_KEYS.sheetSyncEnabled),
    getSetting(SETTING_KEYS.sheetServiceAccount),
    getSetting(SETTING_KEYS.sheetId),
  ]);

  if (enabledRaw !== "true") {
    return { skip: "disabled", detail: "Sheet sync is turned off in Settings." };
  }
  if (!saRaw || !sheetRaw) {
    return {
      skip: "not_configured",
      detail: "Add a service account JSON and a spreadsheet ID on the Source page.",
    };
  }
  let sa: ServiceAccount;
  try {
    sa = parseServiceAccount(saRaw);
  } catch {
    return { skip: "not_configured", detail: "The stored service account JSON is corrupted." };
  }
  return { config: { enabled: true, sa, spreadsheetId: parseSpreadsheetId(sheetRaw) } };
}

// --- serialization ---------------------------------------------------------

let running: Promise<SheetSyncResult> | null = null;
let pending = false;

/**
 * Runs a sync, serialized against any in-flight sync. If one is already
 * running, coalesces into a single follow-up run rather than queueing N of
 * them (a burst of 50 lead changes must not become 50 sequential syncs).
 */
export async function syncToSheet(options: { force?: boolean } = {}): Promise<SheetSyncResult> {
  if (running) {
    pending = true;
    return running;
  }
  running = doSync(options).finally(() => {
    running = null;
    if (pending) {
      pending = false;
      void syncToSheet(options).catch(() => undefined);
    }
  });
  return running;
}

/** Fire-and-forget trigger used by every write path. Never throws, never blocks. */
export function scheduleSheetSync(): void {
  const g = globalThis as typeof globalThis & {
    __reelitySheetTimer?: ReturnType<typeof setTimeout>;
    __reelitySheetFirstQueuedAt?: number;
  };
  // Restart the window on every change so a burst yields one write...
  if (g.__reelitySheetTimer) clearTimeout(g.__reelitySheetTimer);
  const now = Date.now();
  g.__reelitySheetFirstQueuedAt ??= now;
  // ...but never defer longer than the ceiling, or a busy run starves the sheet.
  const waited = now - g.__reelitySheetFirstQueuedAt;
  const delay = Math.max(0, Math.min(DEBOUNCE_MS, MAX_DEFER_MS - waited));

  g.__reelitySheetTimer = setTimeout(() => {
    g.__reelitySheetTimer = undefined;
    g.__reelitySheetFirstQueuedAt = undefined;
    void syncToSheet().catch(() => undefined);
  }, delay);
  g.__reelitySheetTimer.unref?.();
}

// --- the actual export -----------------------------------------------------

function ts(v: Date | null | undefined): string {
  return v ? v.toISOString().replace("T", " ").slice(0, 19) : "";
}

function yesNo(v: boolean | null | undefined): string {
  return v ? "yes" : "no";
}

function tagsToText(raw: string | null): string {
  if (!raw) return "";
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.join(", ") : String(raw);
  } catch {
    return raw;
  }
}

const LEAD_HEADERS = [
  "ID",
  "Status",
  "Approved",
  "Channel",
  "Channel URL",
  "Video URL",
  "Email",
  "Niche",
  "Score",
  "Variant",
  "Tags",
  "Subject",
  "Email Copy",
  "Sender",
  "Sent At",
  "Opened At",
  "Clicked At",
  "Replied At",
  "Reply Type",
  "Bounced At",
  "Bounce Type",
  "Unsubscribed At",
  "Follow-ups",
  "Last Follow-up",
  "Error",
  "Created At",
  "Updated At",
];

const ACTIVITY_HEADERS = ["ID", "When", "Level", "Stage", "Lead ID", "Message"];

const SUPPRESSION_HEADERS = ["Email", "Reason", "Note", "Lead ID", "When"];

/** How many activity rows to pull per append. Keeps the payload sane. */
const ACTIVITY_BATCH = 500;

async function doSync(options: { force?: boolean }): Promise<SheetSyncResult> {
  const startedAt = Date.now();
  const at = new Date().toISOString();
  const base: SheetSyncResult = {
    ok: false,
    leads: 0,
    activity: 0,
    suppressions: 0,
    tabsCreated: [],
    durationMs: 0,
    at,
  };

  const cfg = await readConfig();
  if ("skip" in cfg) {
    return { ...base, skipped: cfg.skip, error: cfg.detail, durationMs: Date.now() - startedAt };
  }

  const { sa, spreadsheetId } = cfg.config;
  const tabsCreated: string[] = [];

  try {
    // 1. Make sure the three tabs exist before touching them.
    for (const tab of [TAB_LEADS, TAB_ACTIVITY, TAB_SUPPRESSIONS]) {
      const created = await ensureTab({ sa, spreadsheetId, tab });
      if (created) tabsCreated.push(tab);
    }

    // 2. Leads — full snapshot.
    const leadRows = await db.select().from(leads).orderBy(desc(leads.id));
    const leadValues: unknown[][] = [
      LEAD_HEADERS,
      ...leadRows.map((l) => [
        l.id,
        l.status,
        yesNo(l.approved),
        l.channelName ?? "",
        l.channelUrl ?? "",
        l.videoUrl ?? "",
        l.email ?? "",
        l.niche ?? "",
        l.leadScore ?? "",
        l.variantId ?? "",
        tagsToText(l.tags),
        l.emailSubject ?? "",
        l.emailCopy ?? "",
        l.senderEmail ?? "",
        ts(l.sentAt),
        ts(l.openedAt),
        ts(l.clickedAt),
        ts(l.repliedAt),
        l.replyType ?? "",
        ts(l.bouncedAt),
        l.bounceType ?? "",
        ts(l.unsubscribedAt),
        l.followupCount ?? 0,
        ts(l.lastFollowupAt),
        l.error ?? "",
        ts(l.createdAt),
        ts(l.updatedAt),
      ]),
    ];
    await replaceSheetValues({ sa, spreadsheetId, tab: TAB_LEADS, values: leadValues });

    // 3. Suppressions — full snapshot (small table).
    const suppRows = await db.select().from(suppressions).orderBy(desc(suppressions.ts));
    const suppValues: unknown[][] = [
      SUPPRESSION_HEADERS,
      ...suppRows.map((s) => [s.email, s.reason, s.note ?? "", s.leadId ?? "", ts(s.ts)]),
    ];
    await replaceSheetValues({
      sa,
      spreadsheetId,
      tab: TAB_SUPPRESSIONS,
      values: suppValues,
    });

    // 4. Activity — append-only, driven by a stored high-water mark.
    let appended = 0;
    if (options.force) {
      // Forced sync rewrites the tab so a manual "Sync now" always reconciles.
      const rows = await db
        .select()
        .from(activityLog)
        .orderBy(desc(activityLog.id))
        .limit(ACTIVITY_BATCH);
      const values: unknown[][] = [
        ACTIVITY_HEADERS,
        ...rows.map((a) => [
          a.id,
          ts(a.createdAt),
          a.level,
          a.stage ?? "",
          a.leadId ?? "",
          a.message,
        ]),
      ];
      await replaceSheetValues({ sa, spreadsheetId, tab: TAB_ACTIVITY, values });
      appended = rows.length;
    } else {
      const cursorRaw = await getSetting(SETTING_KEYS.sheetSyncActivityCursor);
      const cursor = cursorRaw ? Number(cursorRaw) : 0;
      const fresh = await db
        .select()
        .from(activityLog)
        .where(cursor > 0 ? gt(activityLog.id, cursor) : undefined)
        .orderBy(activityLog.id)
        .limit(ACTIVITY_BATCH);

      if (fresh.length > 0) {
        const alreadyHasHeader = cursor > 0;
        const values: unknown[][] = [
          ...(alreadyHasHeader ? [] : [ACTIVITY_HEADERS]),
          ...fresh.map((a) => [
            a.id,
            ts(a.createdAt),
            a.level,
            a.stage ?? "",
            a.leadId ?? "",
            a.message,
          ]),
        ];
        appended = await appendSheetValues({
          sa,
          spreadsheetId,
          tab: TAB_ACTIVITY,
          values,
        });
        await setSetting(
          SETTING_KEYS.sheetSyncActivityCursor,
          String(fresh[fresh.length - 1].id)
        );
      }
    }

    const result: SheetSyncResult = {
      ok: true,
      leads: leadRows.length,
      activity: appended,
      suppressions: suppRows.length,
      tabsCreated,
      durationMs: Date.now() - startedAt,
      at,
    };

    await setSetting(SETTING_KEYS.sheetSyncLastAt, at);
    await setSetting(
      SETTING_KEYS.sheetSyncLastResult,
      `ok · ${result.leads} leads, ${result.activity} activity rows, ${result.suppressions} suppressions`
    );

    if (tabsCreated.length > 0) {
      await logActivity(`Sheet sync created tab(s): ${tabsCreated.join(", ")}`, {
        level: "info",
        stage: "sheets",
      });
    }
    return result;
  } catch (e) {
    const message = e instanceof Error ? e.message : "Sheet sync failed";
    await setSetting(SETTING_KEYS.sheetSyncLastAt, at).catch(() => undefined);
    await setSetting(SETTING_KEYS.sheetSyncLastResult, `error · ${message}`).catch(
      () => undefined
    );
    // Log once per failure, not once per debounced attempt.
    await logActivity(`Sheet sync failed: ${message}`, {
      level: "error",
      stage: "sheets",
    }).catch(() => undefined);
    return { ...base, error: message, tabsCreated, durationMs: Date.now() - startedAt };
  }
}

// --- status for the UI -----------------------------------------------------

export interface SheetSyncStatus {
  configured: boolean;
  enabled: boolean;
  lastAt: string | null;
  lastResult: string | null;
  serviceAccountEmail: string | null;
  spreadsheetId: string;
  lastError: string | null;
}

export async function getSheetSyncStatus(): Promise<SheetSyncStatus> {
  const [enabledRaw, saRaw, sheetRaw, lastAt, lastResult] = await Promise.all([
    getSetting(SETTING_KEYS.sheetSyncEnabled),
    getSetting(SETTING_KEYS.sheetServiceAccount),
    getSetting(SETTING_KEYS.sheetId),
    getSetting(SETTING_KEYS.sheetSyncLastAt),
    getSetting(SETTING_KEYS.sheetSyncLastResult),
  ]);

  let serviceAccountEmail: string | null = null;
  if (saRaw) {
    try {
      serviceAccountEmail = parseServiceAccount(saRaw).client_email;
    } catch {
      serviceAccountEmail = "invalid";
    }
  }

  const spreadsheetId = sheetRaw ? parseSpreadsheetId(sheetRaw) : "";
  return {
    configured: Boolean(saRaw && spreadsheetId),
    enabled: enabledRaw === "true",
    lastAt: lastAt || null,
    lastResult: lastResult || null,
    serviceAccountEmail,
    spreadsheetId,
    lastError: lastResult?.startsWith("error") ? lastResult.replace(/^error · /, "") : null,
  };
}

/** Safety-net tick, called by the scheduler. No-ops unless enabled + configured. */
export async function sheetSyncTick(now = Date.now()): Promise<void> {
  const g = globalThis as typeof globalThis & { __reelitySheetSyncAt?: number };
  if (now - (g.__reelitySheetSyncAt ?? 0) < SAFETY_NET_MS) return;
  g.__reelitySheetSyncAt = now;
  await syncToSheet().catch(() => undefined);
}
