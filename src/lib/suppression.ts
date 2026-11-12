// Suppression list: hard bounces and unsubscribes land here automatically and
// the send stage refuses to touch a matching address. `src/lib/sending.ts`
// checks this list before every outbound email, and the sheet/discovery
// importers consult it too so suppressed contacts never even enter the queue.

import { db } from "@/db";
import { suppressions, leads, type Suppression } from "@/db/schema";
import { eq, inArray, sql } from "drizzle-orm";
import { logActivity } from "./activity";
import { scheduleSheetSync } from "./sheet-sync";

export type SuppressionReason = "bounce_hard" | "bounce_soft" | "unsubscribe" | "manual";

export function normalizeEmail(raw: string | null | undefined): string {
  return (raw ?? "").trim().toLowerCase();
}

/** True when the address is on the suppression list. */
export async function isSuppressed(email: string | null | undefined): Promise<boolean> {
  const addr = normalizeEmail(email);
  if (!addr) return false;
  try {
    const rows = await db
      .select({ email: suppressions.email })
      .from(suppressions)
      .where(eq(suppressions.email, addr))
      .limit(1);
    return rows.length > 0;
  } catch {
    // Table missing during first boot — fail OPEN so sending still works;
    // schema-check creates it on the next restart.
    return false;
  }
}

/** Returns the subset of the given addresses that are suppressed. */
export async function filterSuppressed(emails: (string | null | undefined)[]): Promise<Set<string>> {
  const clean = [...new Set(emails.map(normalizeEmail).filter(Boolean))];
  if (clean.length === 0) return new Set();
  try {
    const rows = await db
      .select({ email: suppressions.email })
      .from(suppressions)
      .where(inArray(suppressions.email, clean));
    return new Set(rows.map((r) => r.email));
  } catch {
    return new Set();
  }
}

/**
 * Adds an address to the suppression list. Idempotent: re-running a sync pass
 * never duplicates rows, and a manual entry never downgrades a bounce record.
 */
export async function suppress(
  email: string | null | undefined,
  reason: SuppressionReason,
  opts: { leadId?: number | null; note?: string } = {}
): Promise<boolean> {
  const addr = normalizeEmail(email);
  if (!addr || !addr.includes("@")) return false;
  try {
    await db
      .insert(suppressions)
      .values({ email: addr, reason, leadId: opts.leadId ?? null, note: opts.note ?? null })
      .onConflictDoNothing({ target: suppressions.email });
    scheduleSheetSync();
    return true;
  } catch (e) {
    console.error("suppress() failed", e);
    return false;
  }
}

export async function unsuppress(email: string): Promise<boolean> {
  const addr = normalizeEmail(email);
  if (!addr) return false;
  await db.delete(suppressions).where(eq(suppressions.email, addr));
  scheduleSheetSync();
  return true;
}

export async function listSuppressions(limit = 500): Promise<Suppression[]> {
  try {
    return await db
      .select()
      .from(suppressions)
      .orderBy(sql`${suppressions.ts} desc`)
      .limit(limit);
  } catch {
    return [];
  }
}

export async function suppressionCounts(): Promise<Record<string, number>> {
  try {
    const rows = await db
      .select({ reason: suppressions.reason, c: sql<number>`count(*)::int` })
      .from(suppressions)
      .groupBy(suppressions.reason);
    const out: Record<string, number> = {};
    for (const r of rows) out[r.reason] = r.c;
    return out;
  } catch {
    return {};
  }
}

/**
 * Marks a lead as unsubscribed and suppresses the address. Used both by the
 * Gmail reply poller and by the manual "Unsubscribe" action in the UI.
 */
export async function unsubscribeLead(leadId: number, note = "unsubscribe request"): Promise<void> {
  const [lead] = await db.select().from(leads).where(eq(leads.id, leadId)).limit(1);
  if (!lead) return;
  await db
    .update(leads)
    .set({
      unsubscribedAt: new Date(),
      replyType: "unsubscribe",
      approved: false,
      error: null,
      updatedAt: new Date(),
    })
    .where(eq(leads.id, leadId));
  await suppress(lead.email, "unsubscribe", { leadId, note });
  await logActivity(`${lead.channelName ?? `Lead #${leadId}`} unsubscribed — suppressed`, {
    leadId,
    level: "warn",
    stage: "suppression",
  });
}
