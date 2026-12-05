import { runGenerate, runResearch, runSend } from "./pipeline";
import { logActivity } from "./activity";
import { getDiscoveryConfig, runDiscovery } from "./discovery";
import {
  DEFAULT_AUTO_SEND_END,
  DEFAULT_AUTO_SEND_INTERVAL,
  DEFAULT_AUTO_SEND_START,
  DEFAULT_SCHEDULE_TIME,
  getSetting,
  setSetting,
  SETTING_KEYS,
} from "./settings";
import { checkSendHygiene } from "./sending";
import { db } from "@/db";
import { leads } from "@/db/schema";
import { and, eq, gte, sql } from "drizzle-orm";

export interface RunSummary {
  startedAt: string;
  finishedAt: string;
  trigger: string;
  imported: number;
  discovered: number;
  researched: number;
  written: number;
  sent: number;
  failed: number;
  error?: string;
}

// Survive hot-reloads in dev — one scheduler, one in-flight job, per process.
const g = globalThis as typeof globalThis & {
  __reelityScheduler?: ReturnType<typeof setInterval>;
  __reelityJobRunning?: boolean;
  __reelityAutoSendLastAt?: number; // epoch ms of last auto-send fire
  __reelityReplySyncAt?: number;
  __reelityFollowupAt?: number;
  __reelityLimitWarned?: boolean;
};

export function isJobRunning(): boolean {
  return Boolean(g.__reelityJobRunning);
}

/** "2026-03-04" in the machine's local timezone. */
function localDayKey(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

function localHHMM(d = new Date()): string {
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

/**
 * The unattended run: pull new rows from the Sheet, research every one of
 * them, then write copy for every researched lead. Stops at the review gate —
 * nothing is ever drafted or sent without your approval.
 */
export async function runFullAutomation(
  trigger: string,
  options: { skipSheet?: boolean; skipDiscovery?: boolean } = {}
): Promise<RunSummary> {
  const startedAt = new Date();
  const summary: RunSummary = {
    startedAt: startedAt.toISOString(),
    finishedAt: startedAt.toISOString(),
    trigger,
    imported: 0,
    discovered: 0,
    researched: 0,
    written: 0,
    sent: 0,
    failed: 0,
  };

  if (g.__reelityJobRunning) {
    summary.error = "A run is already in progress.";
    summary.finishedAt = new Date().toISOString();
    return summary;
  }
  g.__reelityJobRunning = true;

  try {
    await logActivity(`Automation run started (${trigger})`, {
      level: "info",
      stage: "automation",
    });

    // 1 — Sheet (app → sheet mirror). v1.2 removed the import direction: the
    // automation run no longer ingests spreadsheet rows. It refreshes the
    // mirror instead so the sheet is current after a pipeline run.
    if (!options.skipSheet) {
      try {
        const { syncToSheet } = await import("./sheet-sync");
        const res = await syncToSheet();
        if (res.ok) summary.imported = 0;
      } catch (e) {
        const msg = e instanceof Error ? e.message : "Sheet sync failed";
        await logActivity(`Sheet sync skipped: ${msg}`, {
          level: "warn",
          stage: "sheets",
        });
      }
    }

    // 2 — Optional native YouTube discovery. The discovery config owns this
    // toggle; the daily scheduler and Run now both honor it.
    if (!options.skipDiscovery) {
      const discoveryConfig = await getDiscoveryConfig();
      if (discoveryConfig.scheduleEnabled && (discoveryConfig.queries.length > 0 || discoveryConfig.rotateSheetKeywords)) {
        const discovered = await runDiscovery(discoveryConfig, trigger);
        summary.discovered = discovered.imported;
        if (discovered.status === "failed") summary.failed++;
      }
    }

    // 3 — Research everything queued
    for (let i = 0; i < 400; i++) {
      const r = await runResearch({ limit: 8 });
      summary.researched += r.succeeded;
      summary.failed += r.failed;
      if (r.processed === 0 || r.remaining === 0) break;
    }

    // 4 — Write copy for everything researched
    for (let i = 0; i < 400; i++) {
      const r = await runGenerate({ limit: 40 });
      summary.written += r.succeeded;
      summary.failed += r.failed;
      if (r.processed === 0 || r.remaining === 0) break;
    }

    summary.finishedAt = new Date().toISOString();
    const mins = Math.max(
      1,
      Math.round((Date.parse(summary.finishedAt) - startedAt.getTime()) / 60000)
    );
    await logActivity(
      `Automation run finished in ~${mins}m — sheet mirrored, ` +
        `${summary.discovered} discovered, ${summary.researched} researched, ${summary.written} written` +
        (summary.failed ? `, ${summary.failed} failed` : "") +
        ". Ready for your review.",
      { level: "success", stage: "automation" }
    );
  } catch (e) {
    summary.error = e instanceof Error ? e.message : "Automation failed";
    summary.finishedAt = new Date().toISOString();
    await logActivity(`Automation run failed: ${summary.error}`, {
      level: "error",
      stage: "automation",
    });
  } finally {
    g.__reelityJobRunning = false;
    try {
      await setSetting(SETTING_KEYS.scheduleLastResult, JSON.stringify(summary));
    } catch {
      /* non-fatal */
    }
  }

  return summary;
}

/**
 * Auto-send: drip-sends ONE approved email per tick, spaced by the configured
 * interval (default 5 min), within the allowed hours window, and respecting
 * the daily send limit. Runs alongside the daily automation tick — they share
 * the 60s interval but have independent guards.
 */
async function autoSendTick() {
  try {
    const enabled = (await getSetting(SETTING_KEYS.autoSendEnabled)) === "true";
    if (!enabled) return;

    // One decision point for daily limit, drip interval, sending window and
    // suppression — see src/lib/sending.ts.
    const hygiene = await checkSendHygiene();
    if (!hygiene.ok) {
      if (hygiene.reason === "daily_limit" && !g.__reelityLimitWarned) {
        g.__reelityLimitWarned = true;
        await logActivity(hygiene.message ?? "Daily send limit reached", {
          level: "warn",
          stage: "auto-send",
        });
      }
      return;
    }
    g.__reelityLimitWarned = false;

    const intervalMin = hygiene.intervalMin;

    // Find ONE approved lead ready to send that is not suppressed.
    const ready = await db
      .select()
      .from(leads)
      .where(
        and(
          eq(leads.approved, true),
          sql`${leads.status} IN ('ready', 'drafted')`
        )
      )
      .orderBy(leads.id)
      .limit(5);

    const candidate = ready.find((l) => true);
    if (!candidate) return;

    const result = await runSend({ leadIds: [candidate.id], limit: 1 });
    g.__reelityAutoSendLastAt = Date.now();

    if (result.succeeded > 0) {
      await logActivity(
        `Auto-send: ${candidate.channelName ?? "lead"} → ${candidate.email} (${hygiene.sentToday + 1}/${hygiene.dailyLimit} today, next in ~${intervalMin}m)`,
        { leadId: candidate.id, level: "success", stage: "auto-send" }
      );
    }
  } catch {
    // Non-fatal — try again next tick.
  }
}

// Reply polling is expensive (Gmail quota + N messages.get calls), so it runs
// on its own cadence — every 2 minutes at most inside the 60s tick loop.
const REPLY_SYNC_EVERY_MS = 120_000;
const FOLLOWUP_EVERY_MS = 15 * 60_000;

/** Called once a minute; fires the daily job when the clock hits the configured time. */
async function tick() {
  // Sync outcomes from Cloudflare.
  //
  // `src/lib/tracking.ts` is pinned by contract and therefore cannot call the
  // sheet hook itself. It advances `TRACKING_SYNC_CURSOR` only when it actually
  // ingested events, so comparing the cursor before/after tells us whether any
  // open/click reached Postgres — and only then do we mirror the sheet.
  const { getSetting: getSettingForCursor, SETTING_KEYS: KEYS_FOR_CURSOR } =
    await import("./settings");
  const cursorBefore = await getSettingForCursor(KEYS_FOR_CURSOR.trackingSyncCursor);
  const { syncTrackingEvents } = await import("./tracking");
  await syncTrackingEvents();
  const cursorAfter = await getSettingForCursor(KEYS_FOR_CURSOR.trackingSyncCursor);
  if (cursorAfter !== cursorBefore) {
    const { scheduleSheetSync } = await import("./sheet-sync");
    scheduleSheetSync();
  }

  // Reply / bounce / unsubscribe detection through Gmail OAuth.
  if (Date.now() - (g.__reelityReplySyncAt ?? 0) >= REPLY_SYNC_EVERY_MS) {
    g.__reelityReplySyncAt = Date.now();
    try {
      const { syncReplies } = await import("./replies");
      await syncReplies();
    } catch (e) {
      await logActivity(
        `Reply sync failed: ${e instanceof Error ? e.message : "unknown"}`,
        { level: "warn", stage: "replies" }
      );
    }
  }

  // Follow-ups: only when enabled, and at most every 15 minutes.
  if (Date.now() - (g.__reelityFollowupAt ?? 0) >= FOLLOWUP_EVERY_MS) {
    g.__reelityFollowupAt = Date.now();
    try {
      const { runFollowups } = await import("./followups");
      const r = await runFollowups({ limit: 5 });
      if (r.sent > 0) {
        await logActivity(`Follow-ups sent: ${r.sent}`, { level: "info", stage: "followup" });
      }
    } catch (e) {
      await logActivity(
        `Follow-up run failed: ${e instanceof Error ? e.message : "unknown"}`,
        { level: "warn", stage: "followup" }
      );
    }
  }

  // Sheet sync safety net. The event-driven hooks (scheduleSheetSync) fire on
  // every lead change, but a fire-and-forget write can be lost if the process
  // restarts mid-debounce — so reconcile on a slow cadence as well.
  try {
    const { sheetSyncTick } = await import("./sheet-sync");
    await sheetSyncTick();
  } catch {
    /* never block the scheduler on the sheet mirror */
  }

  // Auto-send runs every tick regardless of the daily automation schedule.
  await autoSendTick();

  try {
    const enabled = (await getSetting(SETTING_KEYS.scheduleEnabled)) === "true";
    if (!enabled) return;
    if (g.__reelityJobRunning) return;

    const time = (await getSetting(SETTING_KEYS.scheduleTime)) || DEFAULT_SCHEDULE_TIME;
    if (localHHMM() !== time) return;

    const today = localDayKey();
    const lastRun = await getSetting(SETTING_KEYS.scheduleLastRun);
    if (lastRun === today) return; // already ran today

    await setSetting(SETTING_KEYS.scheduleLastRun, today);
    await runFullAutomation("scheduled");
  } catch {
    // DB not ready yet, or transient — try again next minute.
  }
}

export function startScheduler() {
  if (g.__reelityScheduler) return;
  g.__reelityScheduler = setInterval(() => void tick(), 60_000);
  // Don't hold the process open purely for the timer.
  if (typeof g.__reelityScheduler.unref === "function") g.__reelityScheduler.unref();
  console.log("[reelity] daily scheduler armed (checks every 60s)");
}

export async function getScheduleState() {
  const [enabled, time, lastRun, lastResultRaw] = await Promise.all([
    getSetting(SETTING_KEYS.scheduleEnabled),
    getSetting(SETTING_KEYS.scheduleTime),
    getSetting(SETTING_KEYS.scheduleLastRun),
    getSetting(SETTING_KEYS.scheduleLastResult),
  ]);
  let lastResult: RunSummary | null = null;
  if (lastResultRaw) {
    try {
      lastResult = JSON.parse(lastResultRaw) as RunSummary;
    } catch {
      lastResult = null;
    }
  }
  const [autoSendEnabled, autoSendInterval, autoSendStart, autoSendEnd] =
    await Promise.all([
      getSetting(SETTING_KEYS.autoSendEnabled),
      getSetting(SETTING_KEYS.autoSendIntervalMin),
      getSetting(SETTING_KEYS.autoSendStartHour),
      getSetting(SETTING_KEYS.autoSendEndHour),
    ]);

  return {
    enabled: enabled === "true",
    time: time || DEFAULT_SCHEDULE_TIME,
    lastRunDay: lastRun ?? null,
    ranToday: lastRun === localDayKey(),
    running: isJobRunning(),
    autoSend: {
      enabled: autoSendEnabled === "true",
      intervalMin: parseInt(autoSendInterval ?? "", 10) || DEFAULT_AUTO_SEND_INTERVAL,
      startHour: parseInt(autoSendStart ?? "", 10) || DEFAULT_AUTO_SEND_START,
      endHour: parseInt(autoSendEnd ?? "", 10) || DEFAULT_AUTO_SEND_END,
    },
    lastResult,
    serverTime: localHHMM(),
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  };
}
