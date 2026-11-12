// Reply / bounce / unsubscribe detection + classification + lead matching.
//
// This module owns the *interpretation* of Gmail messages (src/lib/gmail-poll.ts
// owns the raw API access). Everything here is idempotent: the caller records
// each Gmail message id in `inbound_messages` (unique index) before touching a
// lead, and the cursor only advances after a message has been fully processed.

import { db } from "@/db";
import { inboundMessages, leads, settings, type Lead } from "@/db/schema";
import { and, eq, inArray, isNotNull, or, sql } from "drizzle-orm";
import { logActivity } from "./activity";
import { getSetting, SETTING_KEYS, setSetting } from "./settings";
import { suppress } from "./suppression";
import { scheduleSheetSync } from "./sheet-sync";
import {
  extractBody,
  getMessage,
  header,
  listInboundMessageIds,
  parseAddress,
  parseMessageIdList,
  type GmailFullMessage,
} from "./gmail-poll";

export type ReplyClassification =
  | "genuine"
  | "auto_reply"
  | "out_of_office"
  | "bounce_hard"
  | "bounce_soft"
  | "unsubscribe"
  | "unmatched";

export type MatchMethod = "thread" | "in_reply_to" | "references" | "sender" | "none";

export interface ClassifiedMessage {
  classification: ReplyClassification;
  matchedBy: MatchMethod;
  leadId: number | null;
  fromEmail: string;
  subject: string;
  snippet: string;
  receivedAt: Date;
  hardBounce: boolean;
}

// ---------------------------------------------------------------------------
// Classification heuristics
// ---------------------------------------------------------------------------

const UNSUBSCRIBE_RE =
  /\b(unsubscribe|opt[\s-]?out|remove me|take me off|stop emailing|do not (contact|email)|don['’]t (contact|email)|no longer (interested in receiving|want to receive)|unsubscribed)\b/i;

const OOO_RE =
  /\b(out of (the )?office|out-of-office|away from (my|the) (desk|office)|on (annual )?leave|on vacation|maternity leave|paternity leave|currently (away|travelling|traveling)|will be back|back in the office|auto[\s-]?reply|autoreply|automatic reply|abwesenheit|aus dem büro|fuera de la oficina|ausencia)\b/i;

const AUTO_REPLY_RE =
  /\b(auto[\s-]?(reply|response|responder)|automatic(al)? (reply|response)|thank you for (your|contacting)|we (have )?received your (message|email|request)|ticket (has been|was) (created|received)|do not reply to this (email|message)|this is an automated)\b/i;

const HARD_BOUNCE_RE =
  /\b(address (not found|does not exist|rejected)|user unknown|unknown (user|recipient)|recipient (address )?(rejected|not found)|mailbox (unavailable|not found|does not exist)|no such (user|recipient|mailbox)|5\.1\.[01]\b|5\.1\.10\b|5\.4\.1\b|5\.4\.4\b|550[- ]?5\.1\.1|delivery (to .* )?(failed|has failed) permanently|permanently (failed|rejected)|undeliverable)\b/i;

const SOFT_BOUNCE_RE =
  /\b(mailbox (is )?full|over ?quota|quota exceeded|temporarily (unavailable|deferred|rejected)|try again later|delay(ed)? (in )?delivery|delivery (is )?delayed|4\.2\.2\b|4\.7\.0\b|421\b|450\b|452\b|greylist)/i;

// Only true bounce agents count on their own. `noreply@` / `do-not-reply@` are
// just as common on auto-acknowledgements, so those require DSN evidence.
const BOUNCE_AGENT_RE = /^(mailer-daemon|postmaster|bounce[s]?|bounces?\+)/i;
const DSN_SUBJECT_RE =
  /^(undeliverable|delivery status notification|mail delivery (failed|subsystem)|returned mail|failure notice|delivery (has )?failed)/i;
const DSN_BODY_RE =
  /\b(delivery status notification|undelivered mail|mail delivery failed|return-path|final-recipient|x-failed-recipients)\b/i;

function looksLikeBounce(fromEmail: string, subject: string, body: string): boolean {
  const senderLocal = fromEmail.split("@")[0] ?? "";
  const dsnSubject = DSN_SUBJECT_RE.test(subject.trim());
  const dsnBody = DSN_BODY_RE.test(body.slice(0, 6000));
  if (BOUNCE_AGENT_RE.test(senderLocal)) return true;
  return dsnSubject || dsnBody;
}

/**
 * Classifies one inbound message. `body` should be the plain-text part when
 * available (the caller falls back to the snippet).
 */
export function classifyMessage(input: {
  fromEmail: string;
  subject: string;
  body: string;
  autoSubmitted?: string;
  precedence?: string;
}): ReplyClassification {
  const { fromEmail, subject, body } = input;
  const haystack = `${subject}\n${body}`.slice(0, 20_000);
  const autoSubmitted = (input.autoSubmitted ?? "").toLowerCase();
  const precedence = (input.precedence ?? "").toLowerCase();

  // 1. Bounces first — a bounce is never a "reply".
  if (looksLikeBounce(fromEmail, subject, body)) {
    if (HARD_BOUNCE_RE.test(haystack)) return "bounce_hard";
    if (SOFT_BOUNCE_RE.test(haystack)) return "bounce_soft";
    // DSN without machine-readable detail: treat as soft (safer — no suppression).
    return "bounce_soft";
  }

  // 2. Unsubscribe requests beat auto-reply rules (a human explicitly asking).
  if (UNSUBSCRIBE_RE.test(haystack)) return "unsubscribe";

  // 3. Out-of-office before generic auto-reply.
  if (OOO_RE.test(haystack) || autoSubmitted.includes("auto-replied")) {
    return OOO_RE.test(haystack) ? "out_of_office" : "auto_reply";
  }

  // 4. Generic machine-generated mail.
  if (
    AUTO_REPLY_RE.test(haystack) ||
    autoSubmitted === "auto-generated" ||
    autoSubmitted === "auto-notified" ||
    precedence === "bulk" ||
    precedence === "auto_reply" ||
    precedence === "junk"
  ) {
    return "auto_reply";
  }

  return "genuine";
}

// ---------------------------------------------------------------------------
// Lead matching
// ---------------------------------------------------------------------------

interface MatchResult {
  lead: Lead | null;
  matchedBy: MatchMethod;
}

function cleanMessageId(raw: string): string {
  return raw.trim().replace(/[<>]/g, "");
}

/**
 * Match order is fixed by the requirement: thread id → In-Reply-To/References →
 * sender address. Later stages only run when earlier ones found nothing, so a
 * thread match always wins.
 */
async function matchLead(
  threadId: string,
  inReplyTo: string,
  references: string[],
  fromEmail: string
): Promise<MatchResult> {
  if (threadId) {
    const rows = await db
      .select()
      .from(leads)
      .where(eq(leads.gmailThreadId, threadId))
      .limit(1);
    if (rows[0]) return { lead: rows[0], matchedBy: "thread" };
  }

  const replyTo = cleanMessageId(inReplyTo);
  if (replyTo) {
    const rows = await db
      .select()
      .from(leads)
      .where(eq(leads.gmailMessageId, replyTo))
      .limit(1);
    if (rows[0]) return { lead: rows[0], matchedBy: "in_reply_to" };
  }

  const refs = references.map(cleanMessageId).filter((r) => r && r !== replyTo);
  if (refs.length > 0) {
    const rows = await db
      .select()
      .from(leads)
      .where(inArray(leads.gmailMessageId, refs.slice(0, 40)))
      .limit(1);
    if (rows[0]) return { lead: rows[0], matchedBy: "references" };
  }

  if (fromEmail) {
    const rows = await db
      .select()
      .from(leads)
      .where(and(eq(leads.email, fromEmail), isNotNull(leads.sentAt)))
      .orderBy(sql`${leads.sentAt} desc`)
      .limit(1);
    if (rows[0]) return { lead: rows[0], matchedBy: "sender" };
  }

  return { lead: null, matchedBy: "none" };
}

// ---------------------------------------------------------------------------
// Lead updates
// ---------------------------------------------------------------------------

async function applyClassificationToLead(
  lead: Lead,
  classification: ReplyClassification,
  receivedAt: Date,
  raw: { fromEmail: string; subject: string }
): Promise<void> {
  const patch: Record<string, unknown> = { updatedAt: new Date() };

  switch (classification) {
    case "genuine":
      if (!lead.repliedAt) patch.repliedAt = receivedAt;
      patch.replyType = "genuine";
      // A real human answered: stop the follow-up sequence.
      patch.nextStepAt = null;
      break;
    case "out_of_office":
      // OOO is not a reply for the KPI — but it does pause follow-ups, because
      // the person is away and a chaser would land on a dead inbox.
      patch.replyType = lead.replyType === "genuine" ? "genuine" : "out_of_office";
      patch.nextStepAt = null;
      break;
    case "auto_reply":
      patch.replyType = lead.replyType === "genuine" ? "genuine" : "auto_reply";
      break;
    case "unsubscribe":
      patch.replyType = "unsubscribe";
      patch.unsubscribedAt = receivedAt;
      patch.approved = false;
      patch.nextStepAt = null;
      await suppress(lead.email, "unsubscribe", {
        leadId: lead.id,
        note: `Unsubscribe request: "${raw.subject.slice(0, 120)}"`,
      });
      break;
    case "bounce_hard":
      patch.replyType = "bounce_hard";
      patch.bounceType = "hard";
      patch.bouncedAt = receivedAt;
      patch.nextStepAt = null;
      await suppress(lead.email, "bounce_hard", {
        leadId: lead.id,
        note: raw.subject.slice(0, 200),
      });
      break;
    case "bounce_soft":
      patch.replyType = "bounce_soft";
      patch.bounceType = "soft";
      // Soft bounces are recorded and pause follow-ups but do NOT suppress the
      // address — mailboxes fill up and come back.
      patch.nextStepAt = null;
      break;
    default:
      break;
  }

  await db.update(leads).set(patch).where(eq(leads.id, lead.id));
  // A reply / bounce / unsubscribe is exactly the kind of change the sheet
  // exists to show, so mirror it immediately.
  scheduleSheetSync();
}

// ---------------------------------------------------------------------------
// Sync orchestration
// ---------------------------------------------------------------------------

export interface ReplySyncResult {
  scanned: number;
  matched: number;
  genuineReplies: number;
  autoReplies: number;
  outOfOffice: number;
  hardBounces: number;
  softBounces: number;
  unsubscribes: number;
  unmatched: number;
  duplicates: number;
  cursor: number;
  skipped?: string;
}

const CLASS_LABEL: Record<ReplyClassification, string> = {
  genuine: "reply",
  auto_reply: "auto-reply",
  out_of_office: "out-of-office",
  bounce_hard: "hard bounce",
  bounce_soft: "soft bounce",
  unsubscribe: "unsubscribe",
  unmatched: "unmatched",
};

function messageDate(msg: GmailFullMessage): Date {
  const internal = msg.internalDate ? Number(msg.internalDate) : NaN;
  if (Number.isFinite(internal) && internal > 0) return new Date(internal);
  const dateHeader = header(msg.payload, "Date");
  const parsed = dateHeader ? new Date(dateHeader) : null;
  if (parsed && !Number.isNaN(parsed.getTime())) return parsed;
  return new Date();
}

/**
 * Pulls new Gmail messages and applies reply/bounce classification.
 *
 * Safe to run twice: each Gmail message id is inserted into `inbound_messages`
 * first (unique index → conflict = already processed, skipped), and the cursor
 * only moves after the whole page has been handled.
 */
export async function syncReplies(options: { force?: boolean } = {}): Promise<ReplySyncResult> {
  const result: ReplySyncResult = {
    scanned: 0,
    matched: 0,
    genuineReplies: 0,
    autoReplies: 0,
    outOfOffice: 0,
    hardBounces: 0,
    softBounces: 0,
    unsubscribes: 0,
    unmatched: 0,
    duplicates: 0,
    cursor: 0,
  };

  const enabled =
    options.force === true ||
    (await getSetting(SETTING_KEYS.replyTrackingEnabled)) === "true";
  if (!enabled) {
    result.skipped = "Reply tracking is off";
    return result;
  }

  const cursorRaw = await getSetting(SETTING_KEYS.replySyncCursor);
  const afterMs = Number.parseInt(cursorRaw ?? "0", 10) || 0;
  result.cursor = afterMs;

  const ids = await listInboundMessageIds(afterMs, 100);
  if (ids.length === 0) {
    await setSetting(SETTING_KEYS.replySyncLastAt, new Date().toISOString());
    await setSetting(
      SETTING_KEYS.replySyncLastResult,
      JSON.stringify({ ...result, at: new Date().toISOString() })
    );
    return result;
  }

  // Our own addresses — never treat an outbound copy as an inbound reply.
  const senderPool = await getSetting(SETTING_KEYS.senderPool);

  let highestDate = afterMs;

  for (const { id } of ids) {
    result.scanned++;

    // Idempotency gate: claim the message id before doing any work.
    const claimed = await db
      .insert(inboundMessages)
      .values({
        gmailMessageId: id,
        classification: "unmatched",
        matchedBy: "none",
      })
      .onConflictDoNothing({ target: inboundMessages.gmailMessageId })
      .returning({ id: inboundMessages.id });

    if (claimed.length === 0) {
      result.duplicates++;
      continue;
    }

    try {
      const msg = await getMessage(id);
      const fromRaw = header(msg.payload, "From");
      const { email: fromEmail } = parseAddress(fromRaw);
      const subject = header(msg.payload, "Subject");
      const body = extractBody(msg.payload) || msg.snippet || "";
      const inReplyTo = header(msg.payload, "In-Reply-To");
      const references = parseMessageIdList(header(msg.payload, "References"));
      const receivedAt = messageDate(msg);
      if (receivedAt.getTime() > highestDate) highestDate = receivedAt.getTime();

      const classification = classifyMessage({
        fromEmail,
        subject,
        body,
        autoSubmitted: header(msg.payload, "Auto-Submitted"),
        precedence: header(msg.payload, "Precedence"),
      });

      const { lead, matchedBy } = await matchLead(
        msg.threadId,
        inReplyTo,
        references,
        fromEmail
      );

      // Our own sender pool replying to itself (forwarding rules etc.)
      if (senderPool && senderPool.includes(fromEmail) && !lead) {
        await db
          .update(inboundMessages)
          .set({
            classification: "unmatched",
            matchedBy: "none",
            fromEmail,
            subject,
            snippet: msg.snippet ?? "",
            gmailThreadId: msg.threadId,
            receivedAt,
          })
          .where(eq(inboundMessages.gmailMessageId, id));
        continue;
      }

      await db
        .update(inboundMessages)
        .set({
          gmailThreadId: msg.threadId,
          leadId: lead?.id ?? null,
          fromEmail,
          subject,
          snippet: (msg.snippet ?? "").slice(0, 500),
          classification,
          matchedBy,
          receivedAt,
        })
        .where(eq(inboundMessages.gmailMessageId, id));

      if (lead) {
        result.matched++;
        await applyClassificationToLead(lead, classification, receivedAt, { fromEmail, subject });
      } else {
        result.unmatched++;
        // Bounces and unsubscribe asks can arrive for an address we know even
        // when the lead was already deleted — still suppress them.
        if (classification === "bounce_hard") {
          await suppress(fromEmail, "bounce_hard", { note: subject.slice(0, 200) });
        } else if (classification === "unsubscribe") {
          await suppress(fromEmail, "unsubscribe", { note: subject.slice(0, 200) });
        }
      }

      switch (classification) {
        case "genuine":
          result.genuineReplies++;
          break;
        case "auto_reply":
          result.autoReplies++;
          break;
        case "out_of_office":
          result.outOfOffice++;
          break;
        case "bounce_hard":
          result.hardBounces++;
          break;
        case "bounce_soft":
          result.softBounces++;
          break;
        case "unsubscribe":
          result.unsubscribes++;
          break;
        default:
          break;
      }

      if (lead && classification !== "auto_reply") {
        await logActivity(
          `${CLASS_LABEL[classification]} from ${lead.channelName ?? lead.email} — matched by ${matchedBy}`,
          {
            leadId: lead.id,
            level:
              classification === "genuine"
                ? "success"
                : classification === "bounce_hard" || classification === "unsubscribe"
                  ? "warn"
                  : "info",
            stage: "replies",
          }
        );
      }
    } catch (e) {
      // Leave the row in place with an error-ish classification so a retry
      // does not loop forever, and log for the operator.
      await db
        .update(inboundMessages)
        .set({ classification: "unmatched", snippet: `processing error: ${e instanceof Error ? e.message : "unknown"}`.slice(0, 500) })
        .where(eq(inboundMessages.gmailMessageId, id));
      await logActivity(`Reply sync failed for message ${id}: ${e instanceof Error ? e.message : "unknown"}`, {
        level: "error",
        stage: "replies",
      });
    }
  }

  // Cursor advances only after the batch is fully processed.
  const nextCursor = Math.max(afterMs, highestDate, Date.now() - 5 * 60_000);
  result.cursor = nextCursor;
  await setSetting(SETTING_KEYS.replySyncCursor, String(nextCursor));
  await setSetting(SETTING_KEYS.replySyncLastAt, new Date().toISOString());
  await setSetting(
    SETTING_KEYS.replySyncLastResult,
    JSON.stringify({ ...result, at: new Date().toISOString() })
  );

  const touched =
    result.genuineReplies + result.autoReplies + result.outOfOffice + result.hardBounces + result.softBounces + result.unsubscribes;
  if (touched > 0) {
    await logActivity(
      `Reply sync: ${result.genuineReplies} replies, ${result.autoReplies} auto-replies, ` +
        `${result.outOfOffice} out-of-office, ${result.hardBounces} hard / ${result.softBounces} soft bounces, ` +
        `${result.unsubscribes} unsubscribes (${result.scanned} scanned, ${result.duplicates} already seen)`,
      { level: "info", stage: "replies" }
    );
  }

  return result;
}

/** Counts for the dashboard: replies, bounces and unsubscribes. */
export async function replyStats(): Promise<{
  genuine: number;
  auto: number;
  ooo: number;
  hard: number;
  soft: number;
  unsubscribe: number;
  lastSyncAt: string | null;
  lastResult: ReplySyncResult | null;
  enabled: boolean;
}> {
  const rows = await db
    .select({ classification: inboundMessages.classification, c: sql<number>`count(*)::int` })
    .from(inboundMessages)
    .groupBy(inboundMessages.classification);
  const map: Record<string, number> = {};
  for (const r of rows) map[r.classification] = r.c;

  const [enabledRaw, lastAt, lastResultRaw] = await Promise.all([
    getSetting(SETTING_KEYS.replyTrackingEnabled),
    getSetting(SETTING_KEYS.replySyncLastAt),
    getSetting(SETTING_KEYS.replySyncLastResult),
  ]);
  let lastResult: ReplySyncResult | null = null;
  if (lastResultRaw) {
    try {
      lastResult = JSON.parse(lastResultRaw) as ReplySyncResult;
    } catch {
      lastResult = null;
    }
  }

  return {
    genuine: map.genuine ?? 0,
    auto: map.auto_reply ?? 0,
    ooo: map.out_of_office ?? 0,
    hard: map.bounce_hard ?? 0,
    soft: map.bounce_soft ?? 0,
    unsubscribe: map.unsubscribe ?? 0,
    lastSyncAt: lastAt ?? null,
    lastResult,
    enabled: enabledRaw === "true",
  };
}

/** Recent classified inbound messages, for the analytics UI. */
export async function recentInbound(limit = 40) {
  return db
    .select()
    .from(inboundMessages)
    .where(or(isNotNull(inboundMessages.leadId), isNotNull(inboundMessages.classification)))
    .orderBy(sql`${inboundMessages.createdAt} desc`)
    .limit(limit);
}
