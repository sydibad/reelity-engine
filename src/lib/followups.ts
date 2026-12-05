// Follow-up engine (previously a documented placeholder — now implemented).
//
// A sent lead becomes eligible for follow-up N after SENT + delayDays, as long
// as:
//   • the lead has NOT replied (genuine reply, unsubscribe or bounce),
//   • the follow-up toggle is on,
//   • followupCount < maxCount,
//   • the address is not suppressed.
//
// Each follow-up is sent as a reply in the original Gmail thread (so it lands
// in the same conversation and keeps reply matching by thread id working).
// Sending respects the same hygiene rules as the main send stage.

import { db } from "@/db";
import { leads, type Lead } from "@/db/schema";
import { and, eq, isNull, sql } from "drizzle-orm";
import { logActivity } from "./activity";
import { sendThreadReply } from "./gmail-poll";
import { getGmailTokens } from "./gmail";
import {
  checkSendHygiene,
  getSendWindow,
  recordWarmupSend,
  parseSenderPool,
} from "./sending";
import { isSuppressed } from "./suppression";
import { scheduleSheetSync } from "./sheet-sync";
import {
  DEFAULT_FOLLOWUP_DELAY_DAYS,
  DEFAULT_FOLLOWUP_MAX_COUNT,
  getSendDailyLimit,
  getSetting,
  SETTING_KEYS,
} from "./settings";

export interface FollowupStatus {
  enabled: boolean;
  delayDays: number;
  maxCount: number;
  eligible: number; // sent leads with no reply, under max count
  due: number; // eligible AND past the delay
}

export async function getFollowupConfig(): Promise<{ enabled: boolean; delayDays: number; maxCount: number }> {
  const [enabledRaw, delayRaw, maxRaw] = await Promise.all([
    getSetting(SETTING_KEYS.autoFollowUpEnabled),
    getSetting(SETTING_KEYS.followupDelayDays),
    getSetting(SETTING_KEYS.followupMaxCount),
  ]);
  return {
    enabled: enabledRaw === "true",
    delayDays: parseInt(delayRaw ?? "", 10) || DEFAULT_FOLLOWUP_DELAY_DAYS,
    maxCount: parseInt(maxRaw ?? "", 10) || DEFAULT_FOLLOWUP_MAX_COUNT,
  };
}

export async function followupStatus(): Promise<FollowupStatus> {
  const cfg = await getFollowupConfig();
  try {
    const rows = await db
      .select({ c: sql<number>`count(*)::int` })
      .from(leads)
      .where(
        and(
          eq(leads.status, "sent"),
          isNull(leads.repliedAt),
          isNull(leads.unsubscribedAt),
          sql`${leads.bouncedAt} is null`,
          sql`coalesce(${leads.followupCount}, 0) < ${cfg.maxCount}`
        )
      );

    const cutoff = new Date(Date.now() - cfg.delayDays * 24 * 3600 * 1000);
    const dueRows = await db
      .select({ c: sql<number>`count(*)::int` })
      .from(leads)
      .where(
        and(
          eq(leads.status, "sent"),
          isNull(leads.repliedAt),
          isNull(leads.unsubscribedAt),
          sql`${leads.bouncedAt} is null`,
          sql`coalesce(${leads.followupCount}, 0) < ${cfg.maxCount}`,
          sql`coalesce(${leads.lastFollowupAt}, ${leads.sentAt}) < ${cutoff}`
        )
      );

    return {
      enabled: cfg.enabled,
      delayDays: cfg.delayDays,
      maxCount: cfg.maxCount,
      eligible: rows[0]?.c ?? 0,
      due: dueRows[0]?.c ?? 0,
    };
  } catch {
    return { enabled: cfg.enabled, delayDays: cfg.delayDays, maxCount: cfg.maxCount, eligible: 0, due: 0 };
  }
}

/** Builds the follow-up text. Short, plain, thread-aware, no tracking pixel. */
export function buildFollowupBody(_lead: Lead, step: number, senderName: string): string {
  // A YouTube channel title is not necessarily the recipient's personal name.
  // Avoid addressing people by a brand name (or an imported/stale channel title).
  const greeting = "Hi there,";
  if (step <= 1) {
    return [
      greeting,
      "",
      `Just floating this back to the top of your inbox in case it got buried.`,
      "",
      `If it's not a priority right now, no problem — tell me and I'll close the loop.`,
      "",
      `— ${senderName} · Reelity`,
    ].join("\n");
  }
  return [
    greeting,
    "",
    `Last note from me on this — I'll stop here so I'm not adding to the pile.`,
    "",
    `If channel growth comes back onto your list later this year, my inbox is open.`,
    "",
    `— ${senderName} · Reelity`,
  ].join("\n");
}

export interface FollowupRunResult {
  checked: number;
  sent: number;
  skipped: number;
  failed: number;
  dryRun: boolean;
  errors: Array<{ leadId: number; message: string }>;
}

/**
 * Sends the follow-ups that are due right now. Called by the scheduler tick
 * and by the manual "Send follow-ups now" button in Settings.
 */
export async function runFollowups(opts: { dryRun?: boolean; limit?: number } = {}): Promise<FollowupRunResult> {
  const cfg = await getFollowupConfig();
  const result: FollowupRunResult = {
    checked: 0,
    sent: 0,
    skipped: 0,
    failed: 0,
    dryRun: opts.dryRun === true,
    errors: [],
  };
  if (!cfg.enabled) return result;

  const window = await getSendWindow();
  const nowHour = new Date().getHours();
  if (!result.dryRun && (nowHour < window.startHour || nowHour >= window.endHour)) {
    return result;
  }

  const cutoff = new Date(Date.now() - cfg.delayDays * 24 * 3600 * 1000);
  const candidates = await db
    .select()
    .from(leads)
    .where(
      and(
        eq(leads.status, "sent"),
        isNull(leads.repliedAt),
        isNull(leads.unsubscribedAt),
        sql`${leads.bouncedAt} is null`,
        sql`coalesce(${leads.followupCount}, 0) < ${cfg.maxCount}`,
        sql`coalesce(${leads.lastFollowupAt}, ${leads.sentAt}) < ${cutoff}`,
        sql`${leads.gmailThreadId} is not null`
      )
    )
    .orderBy(sql`coalesce(${leads.lastFollowupAt}, ${leads.sentAt}) asc`)
    .limit(opts.limit ?? 10);

  result.checked = candidates.length;
  if (candidates.length === 0) return result;

  const gmail = await getGmailTokens();
  if (!gmail || !gmail.email) {
    result.errors.push({ leadId: 0, message: "Gmail is not connected — follow-ups cannot be sent." });
    return result;
  }
  const senderPool = parseSenderPool(await getSetting(SETTING_KEYS.senderPool));

  const senderName = (await getSetting(SETTING_KEYS.senderName)) || "Alex";
  const limit = await getSendDailyLimit();

  for (const lead of candidates) {
    if (await isSuppressed(lead.email)) {
      result.skipped++;
      continue;
    }
    const hygiene = await checkSendHygiene({ email: lead.email, includeFollowups: true });
    if (!hygiene.ok) {
      if (hygiene.reason === "daily_limit" || hygiene.reason === "drip_interval" || hygiene.reason === "outside_window") {
        break; // Follow-ups share the existing daily cap and send cadence.
      }
      result.skipped++;
      continue;
    }
    if (result.dryRun) {
      result.sent++;
      continue;
    }

    const step = (lead.followupCount ?? 0) + 1;
    const subject = lead.emailSubject
      ? lead.emailSubject.toLowerCase().startsWith("re:")
        ? lead.emailSubject
        : `Re: ${lead.emailSubject}`
      : "Re: your channel";
    const configuredSender = senderPool.find(
      (sender) => sender.email === lead.senderEmail?.toLowerCase()
    );
    const followupFrom =
      lead.senderEmail &&
      lead.senderEmail.toLowerCase() !== gmail.email.toLowerCase() &&
      configuredSender
        ? { email: configuredSender.email, name: configuredSender.name }
        : undefined;

    try {
      const sent = await sendThreadReply({
        to: lead.email!,
        subject,
        body: buildFollowupBody(lead, step, senderName),
        threadId: lead.gmailThreadId!,
        inReplyTo: lead.gmailMessageId,
        from: followupFrom,
      });
      await db
        .update(leads)
        .set({
          followupCount: step,
          lastFollowupAt: new Date(),
          nextStepAt: null,
          gmailMessageId: sent.id,
          updatedAt: new Date(),
        })
        .where(eq(leads.id, lead.id));
      scheduleSheetSync();
      await recordWarmupSend(lead.senderEmail, limit);
      result.sent++;
      await logActivity(
        `Follow-up ${step}/${cfg.maxCount} sent → ${lead.channelName ?? lead.email}`,
        { leadId: lead.id, level: "success", stage: "followup" }
      );
    } catch (e) {
      result.failed++;
      const message = e instanceof Error ? e.message : "Follow-up failed";
      result.errors.push({ leadId: lead.id, message });
      await logActivity(`Follow-up failed for ${lead.channelName ?? lead.email}: ${message}`, {
        leadId: lead.id,
        level: "error",
        stage: "followup",
      });
    }
  }

  return result;
}
