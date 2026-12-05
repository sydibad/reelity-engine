// Sending hygiene — enforced in code, not just described in the UI.
//
//   • Daily limit (default 40)       → `checkSendHygiene()` + `recordSend()`
//   • Drip interval (minutes)        → `checkSendHygiene()`
//   • Sending window (start–end hr)  → `checkSendHygiene()`
//   • Multi-sender rotation          → `pickSender()`
//   • Suppression list gate          → `checkSendHygiene()`
//   • Opt-out footer                 → `applyFooter()`
//
// The scheduler (auto-send), the manual "Send" stage and the single-lead
// "Send now" button all funnel through this module, so the rules cannot be
// bypassed by using a different entry point.

import { db } from "@/db";
import { leads, warmupStats } from "@/db/schema";
import { and, eq, gte, sql } from "drizzle-orm";
import {
  DEFAULT_AUTO_SEND_END,
  DEFAULT_AUTO_SEND_INTERVAL,
  DEFAULT_AUTO_SEND_START,
  getSendDailyLimit,
  getSetting,
  SETTING_KEYS,
} from "./settings";
import { isSuppressed } from "./suppression";

export type SendBlockReason =
  | "daily_limit"
  | "outside_window"
  | "drip_interval"
  | "suppressed"
  | "disabled";

export interface SendHygiene {
  ok: boolean;
  reason?: SendBlockReason;
  message?: string;
  sentToday: number;
  dailyLimit: number;
  remainingToday: number;
  windowStart: number;
  windowEnd: number;
  intervalMin: number;
  msUntilNextAllowed: number;
  serverHour: number;
}

/** "2026-03-04" in the machine's local timezone (matches the scheduler). */
export function localDayKey(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

export function startOfLocalDay(d = new Date()): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

export async function sentTodayCount(): Promise<number> {
  const rows = await db
    .select({ c: sql<number>`count(*)::int` })
    .from(leads)
    .where(gte(leads.sentAt, startOfLocalDay()));
  return rows[0]?.c ?? 0;
}

/** Existing first sends plus follow-ups sent today, for follow-up gating only. */
async function sentTodayCountIncludingFollowups(): Promise<number> {
  const start = startOfLocalDay();
  const rows = await db
    .select({ c: sql<number>`(count(*) filter (where ${leads.sentAt} >= ${start}) + count(*) filter (where ${leads.lastFollowupAt} >= ${start}))::int` })
    .from(leads)
    .where(sql`${leads.sentAt} >= ${start} or ${leads.lastFollowupAt} >= ${start}`);
  return rows[0]?.c ?? 0;
}

async function lastSendAt(includeFollowups = false): Promise<Date | null> {
  const [sendRows, followupRows] = await Promise.all([
    db.select({ at: sql<Date | null>`max(${leads.sentAt})` }).from(leads)
      .where(sql`${leads.sentAt} is not null`),
    includeFollowups
      ? db.select({ at: sql<Date | null>`max(${leads.lastFollowupAt})` }).from(leads)
          .where(sql`${leads.lastFollowupAt} is not null`)
      : Promise.resolve([] as Array<{ at: Date | null }>),
  ]);
  const sentAt = sendRows[0]?.at ? new Date(sendRows[0].at) : null;
  const followupAt = followupRows[0]?.at ? new Date(followupRows[0].at) : null;
  return !sentAt ? followupAt : !followupAt ? sentAt : sentAt > followupAt ? sentAt : followupAt;
}

export interface SendWindow {
  startHour: number;
  endHour: number;
  intervalMin: number;
}

export async function getSendWindow(): Promise<SendWindow> {
  const [startRaw, endRaw, intervalRaw] = await Promise.all([
    getSetting(SETTING_KEYS.autoSendStartHour),
    getSetting(SETTING_KEYS.autoSendEndHour),
    getSetting(SETTING_KEYS.autoSendIntervalMin),
  ]);
  const startHour = clamp(parseInt(startRaw ?? "", 10) || DEFAULT_AUTO_SEND_START, 0, 23);
  const endHour = clamp(parseInt(endRaw ?? "", 10) || DEFAULT_AUTO_SEND_END, 1, 24);
  const intervalMin = clamp(parseInt(intervalRaw ?? "", 10) || DEFAULT_AUTO_SEND_INTERVAL, 0, 24 * 60);
  return { startHour, endHour, intervalMin };
}

function clamp(n: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, n));
}

/**
 * Decides whether a send may happen right now. `opts.email` is checked against
 * the suppression list; `opts.ignoreInterval` is for the manual "Send now"
 * button, which still honours the daily limit and window but not the drip
 * pause (a human explicitly clicked).
 */
export async function checkSendHygiene(opts: {
  email?: string | null;
  ignoreInterval?: boolean;
  ignoreWindow?: boolean;
  includeFollowups?: boolean;
} = {}): Promise<SendHygiene> {
  const [dailyLimit, sentToday, window, last] = await Promise.all([
    getSendDailyLimit(),
    opts.includeFollowups ? sentTodayCountIncludingFollowups() : sentTodayCount(),
    getSendWindow(),
    lastSendAt(opts.includeFollowups),
  ]);

  const now = new Date();
  const hour = now.getHours();
  const base: SendHygiene = {
    ok: true,
    sentToday,
    dailyLimit,
    remainingToday: Math.max(0, dailyLimit - sentToday),
    windowStart: window.startHour,
    windowEnd: window.endHour,
    intervalMin: window.intervalMin,
    msUntilNextAllowed: 0,
    serverHour: hour,
  };

  if (sentToday >= dailyLimit) {
    return {
      ...base,
      ok: false,
      reason: "daily_limit",
      message: `Daily send limit reached (${sentToday}/${dailyLimit}). Remaining leads stay queued for tomorrow.`,
    };
  }

  if (!opts.ignoreWindow && (hour < window.startHour || hour >= window.endHour)) {
    return {
      ...base,
      ok: false,
      reason: "outside_window",
      message: `Outside the sending window (${window.startHour}:00–${window.endHour}:00 server time; now ${hour}:00). Nothing is sent outside the window.`,
    };
  }

  if (!opts.ignoreInterval && window.intervalMin > 0 && last) {
    const elapsedMs = Date.now() - last.getTime();
    const requiredMs = window.intervalMin * 60_000;
    if (elapsedMs < requiredMs) {
      const wait = requiredMs - elapsedMs;
      return {
        ...base,
        ok: false,
        reason: "drip_interval",
        msUntilNextAllowed: wait,
        message: `Drip interval not elapsed — next send in ~${Math.ceil(wait / 60_000)} min (${window.intervalMin} min between emails).`,
      };
    }
  }

  if (opts.email && (await isSuppressed(opts.email))) {
    return {
      ...base,
      ok: false,
      reason: "suppressed",
      message: `${opts.email} is on the suppression list (bounced or unsubscribed) — skipped.`,
    };
  }

  return base;
}

// ---------------------------------------------------------------------------
// Multi-sender rotation
// ---------------------------------------------------------------------------

export interface SenderPoolEntry {
  name: string;
  email: string;
  enabled: boolean;
}

export interface SenderIdentity {
  name: string;
  email: string;
  /** True only for an explicit pool choice; primary Gmail identity uses Gmail profile defaults. */
  useFromHeader: boolean;
}

/**
 * Parses the SENDER_POOL setting. Accepted formats, one entry per line:
 *   "Alex <alex@reelity.io>"
 *   "alex@reelity.io"
 */
export function parseSenderPool(raw: string | null): SenderPoolEntry[] {
  if (!raw) return [];
  const out: SenderPoolEntry[] = [];
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const disabled = /^-\s*/.test(trimmed) || /\[off\]/i.test(trimmed);
    const body = trimmed.replace(/^-\s*/, "").replace(/\[off\]/i, "").trim();
    const m = body.match(/^(.*?)\s*<([^>]+)>$/);
    if (m) {
      out.push({ name: m[1].trim() || m[2].split("@")[0], email: m[2].trim().toLowerCase(), enabled: !disabled });
    } else if (/@/.test(body)) {
      out.push({ name: body.split("@")[0], email: body.toLowerCase(), enabled: !disabled });
    }
  }
  return out;
}

/**
 * Chooses the next sender for a lead.
 *
 * With rotation on, the sender with the FEWEST sends in the last 24h wins —
 * deterministic, self-balancing, and survives restarts without extra state.
 * With rotation off (or no pool), the connected Gmail address is used.
 */
export async function pickSender(connectedEmail: string | null): Promise<SenderIdentity | null> {
  const [poolRaw, rotationRaw] = await Promise.all([
    getSetting(SETTING_KEYS.senderPool),
    getSetting(SETTING_KEYS.senderRotationEnabled),
  ]);
  const pool = parseSenderPool(poolRaw).filter((s) => s.enabled);
  const rotation = rotationRaw === "true" && pool.length > 1;

  if (!rotation) {
    return connectedEmail
      ? { name: "", email: connectedEmail.toLowerCase(), useFromHeader: false }
      : null;
  }

  const since = new Date(Date.now() - 24 * 3600 * 1000);
  const rows = await db
    .select({ senderEmail: leads.senderEmail, c: sql<number>`count(*)::int` })
    .from(leads)
    .where(and(gte(leads.sentAt, since), sql`${leads.senderEmail} is not null`))
    .groupBy(leads.senderEmail);

  const counts = new Map<string, number>();
  for (const sender of pool) counts.set(sender.email, 0);
  for (const row of rows) {
    if (row.senderEmail && counts.has(row.senderEmail)) counts.set(row.senderEmail, row.c);
  }

  let best: SenderPoolEntry | null = null;
  let bestCount = Infinity;
  for (const sender of pool) {
    const count = counts.get(sender.email) ?? 0;
    if (count < bestCount) {
      best = sender;
      bestCount = count;
    }
  }
  return best
    ? { name: best.name, email: best.email, useFromHeader: true }
    : connectedEmail
      ? { name: "", email: connectedEmail.toLowerCase(), useFromHeader: false }
      : null;
}

/** Records a send in warmup_stats (used by the warm-up auto-scaler). */
export async function recordWarmupSend(senderEmail: string | null, limit: number): Promise<void> {
  try {
    const day = localDayKey();
    const sender = senderEmail ?? "default";
    const existing = await db
      .select()
      .from(warmupStats)
      .where(and(eq(warmupStats.senderEmail, sender), eq(warmupStats.date, day)))
      .limit(1);
    if (existing.length > 0) {
      await db
        .update(warmupStats)
        .set({ sentCount: (existing[0].sentCount ?? 0) + 1, limit })
        .where(eq(warmupStats.id, existing[0].id));
    } else {
      await db.insert(warmupStats).values({ senderEmail: sender, date: day, sentCount: 1, limit });
    }
  } catch {
    // Warm-up stats are advisory; never block a send on them.
  }
}

// ---------------------------------------------------------------------------
// Opt-out footer
// ---------------------------------------------------------------------------

export const OPT_OUT_MARKER = "Unsubscribe:";

/**
 * Appends the opt-out line if it is not already present. Idempotent — calling
 * it twice never double-appends.
 *
 * The URL is `UNSUBSCRIBE_PUBLIC_URL` when configured, otherwise the public
 * app origin + `/u/<token>`. The line also accepts a plain reply, so the opt-out
 * still works if the link is unreachable.
 */
export function applyFooter(
  body: string,
  params: { publicBaseUrl?: string | null; token?: string | null }
): string {
  const tail = body.split("\n").slice(-4).join("\n");
  if (/unsubscribe|opt[- ]?out/i.test(tail)) return body;

  const base = (params.publicBaseUrl ?? "").trim().replace(/\/+$/, "");
  const token = (params.token ?? "").trim();
  const url = base && token ? `${base}/u/${token}` : "";

  const line = url
    ? `${OPT_OUT_MARKER} ${url} (or just reply "unsubscribe")`
    : `${OPT_OUT_MARKER} reply "unsubscribe" and I'll remove you from this list.`;

  return `${body.trimEnd()}\n\n—\n${line}`;
}

/** Escape-hatch used by tests / manual cleanup. */
export function stripFooter(body: string): string {
  return body.replace(/\n\n—\n(Unsubscribe:.*)$/i, "");
}
