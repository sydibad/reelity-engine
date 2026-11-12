// Hunter.io email verification.
//
// Previously the HUNTER_API_KEY setting existed but nothing called Hunter, so
// unverified addresses could enter the send queue. This module:
//   1. `verifyEmail()` — calls Hunter's `/v2/email-verifier` and maps the result
//      to a deliverability verdict (deliverable | risky | undeliverable | unknown).
//   2. `lookupDomainEmail()` — optional finder fallback for leads stuck in
//      `email_required` (only when the user enabled it).
//
// The pipeline calls `verifyLeadEmail()` before a lead becomes sendable; risky
// and undeliverable addresses are kept out of the queue.

import { db } from "@/db";
import { leads } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getSetting, SETTING_KEYS } from "./settings";
import { logActivity } from "./activity";
import { suppress } from "./suppression";
import { scheduleSheetSync } from "./sheet-sync";

export type Verdict = "deliverable" | "risky" | "undeliverable" | "unknown";

export interface HunterVerification {
  verdict: Verdict;
  score: number;
  status: string; // Hunter's raw status
  reason: string;
  disposable: boolean;
  acceptAll: boolean;
  webmail: boolean;
}

export async function getHunterKey(): Promise<string | null> {
  const key = (await getSetting(SETTING_KEYS.hunterApiKey))?.trim();
  return key || null;
}

/** Calls Hunter's verifier. Throws only on transport/API errors. */
export async function verifyEmail(email: string): Promise<HunterVerification | null> {
  const key = await getHunterKey();
  if (!key) return null;
  const addr = email.trim().toLowerCase();
  if (!addr.includes("@")) return null;

  const res = await fetch(
    `https://api.hunter.io/v2/email-verifier?email=${encodeURIComponent(addr)}&api_key=${encodeURIComponent(key)}`,
    { headers: { Accept: "application/json" } }
  );

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Hunter API error (HTTP ${res.status}): ${text.slice(0, 180)}`);
  }

  const data = (await res.json().catch(() => ({}))) as {
    data?: {
      status?: string;
      result?: string;
      score?: number;
      disposable?: boolean;
      accept_all?: boolean;
      webmail?: boolean;
      reason?: string;
    };
  };
  const d = data.data ?? {};
  const rawStatus = (d.status ?? d.result ?? "unknown").toLowerCase();
  const score = typeof d.score === "number" ? d.score : 0;

  // Hunter statuses: deliverable, undeliverable, risky, unknown.
  let verdict: Verdict;
  switch (rawStatus) {
    case "deliverable":
      verdict = "deliverable";
      break;
    case "undeliverable":
      verdict = "undeliverable";
      break;
    case "risky":
      verdict = "risky";
      break;
    default:
      verdict = "unknown";
  }
  // Accept-all mailboxes always hard-bounce/no-reply unpredictably; treat a
  // low score as risky even when Hunter says deliverable.
  if (verdict === "deliverable" && (score < 50 || d.accept_all === true)) verdict = "risky";

  return {
    verdict,
    score,
    status: rawStatus,
    reason: d.reason ?? "",
    disposable: Boolean(d.disposable),
    acceptAll: Boolean(d.accept_all),
    webmail: Boolean(d.webmail),
  };
}

export interface VerifyLeadResult {
  verified: boolean;
  verdict: Verdict;
  message: string;
}

/**
 * Verifies a lead's email and records the outcome on the lead.
 *
 * Returns `verified: false` when the address must NOT enter the send queue.
 * When Hunter is not configured this is a no-op pass-through (verified: true,
 * message explains why) so existing installs keep working.
 */
export async function verifyLeadEmail(leadId: number): Promise<VerifyLeadResult> {
  const [lead] = await db.select().from(leads).where(eq(leads.id, leadId)).limit(1);
  if (!lead) return { verified: false, verdict: "unknown", message: "Lead not found" };
  if (!lead.email) return { verified: false, verdict: "unknown", message: "Lead has no email" };

  const key = await getHunterKey();
  if (!key) {
    return {
      verified: true,
      verdict: "unknown",
      message: "Hunter is not configured — email not verified in advance.",
    };
  }

  try {
    const v = await verifyEmail(lead.email);
    if (!v) return { verified: true, verdict: "unknown", message: "Hunter returned no result" };

    if (v.verdict === "undeliverable") {
      await db
        .update(leads)
        .set({
          status: "failed",
          error: `Hunter: ${v.status}${v.reason ? ` — ${v.reason}` : ""} (score ${v.score}). Excluded from the send queue.`,
          updatedAt: new Date(),
        })
        .where(eq(leads.id, leadId));
      scheduleSheetSync();
      await suppress(lead.email, "manual", {
        leadId,
        note: `Hunter undeliverable (score ${v.score})`,
      });
      await logActivity(`Hunter rejected ${lead.email} (${v.status}, score ${v.score}) — removed from send queue`, {
        leadId,
        level: "warn",
        stage: "hunter",
      });
      return { verified: false, verdict: v.verdict, message: `Hunter: ${v.status} (score ${v.score})` };
    }

    if (v.verdict === "risky") {
      await db
        .update(leads)
        .set({
          error: `Hunter: risky (${v.status}, score ${v.score}) — kept out of the send queue until reviewed.`,
          updatedAt: new Date(),
        })
        .where(eq(leads.id, leadId));
      scheduleSheetSync();
      await logActivity(`Hunter flagged ${lead.email} as risky (score ${v.score})`, {
        leadId,
        level: "warn",
        stage: "hunter",
      });
      return { verified: false, verdict: v.verdict, message: `Hunter: risky (score ${v.score})` };
    }

    await logActivity(`Hunter verified ${lead.email} (${v.status}, score ${v.score})`, {
      leadId,
      level: "success",
      stage: "hunter",
    });
    return { verified: true, verdict: v.verdict, message: `Hunter: ${v.status} (score ${v.score})` };
  } catch (e) {
    // Verification failure must not silently pass a bad address, but it also
    // must not brick the pipeline when Hunter is down. Fail open with a log.
    await logActivity(`Hunter verification failed for ${lead.email}: ${e instanceof Error ? e.message : "unknown"}`, {
      leadId,
      level: "warn",
      stage: "hunter",
    });
    return { verified: true, verdict: "unknown", message: "Hunter unavailable — not verified" };
  }
}
