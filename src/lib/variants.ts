// A/B testing.
//
// Variant definitions live in the `settings` table under AB_VARIANTS as JSON:
//
//   {
//     A: { id: "A", name: "Direct offer", subjectPrefix: "", instruction: "…",
//          subjectInstruction: "Short, concrete, 3-6 words" },
//     B: { id: "B", name: "Curiosity", instruction: "…", subjectInstruction: "…" }
//   }
//
// Rules enforced here:
//   • A lead is assigned a variant ONCE, at generation time (50/50 by a
//     balance-aware coin flip so the arms stay even).
//   • `assignVariantForLead` refuses to change an existing variantId.
//   • The variant's `instruction` and `subjectInstruction` are injected into
//     the generation prompt; `subjectPrefix` is applied to the subject.

import { db } from "@/db";
import { leads, type Lead } from "@/db/schema";
import { and, eq, inArray, isNotNull, isNull, ne, sql } from "drizzle-orm";
import { getSetting, SETTING_KEYS, setSetting } from "./settings";
import { scheduleSheetSync } from "./sheet-sync";

export interface VariantDefinition {
  id: string; // "A" | "B" (kept generic for future C/D)
  name: string;
  /** Prompt instruction appended to the generation prompt. */
  instruction: string;
  /** Subject-line guidance appended to the prompt. */
  subjectInstruction: string;
  /** Optional literal prefix on the subject, e.g. "Quick question — ". */
  subjectPrefix: string;
  enabled: boolean;
}

export type VariantMap = Record<string, VariantDefinition>;

export const DEFAULT_VARIANTS: VariantMap = {
  A: {
    id: "A",
    name: "Variant A · Direct value",
    instruction:
      "Lead with the single most concrete observation about their channel, then state the outcome we can create in one sentence. No small talk, no question opener.",
    subjectInstruction:
      "Subject must be 3-6 words, specific to their channel, no clickbait, no emoji, no exclamation marks.",
    subjectPrefix: "",
    enabled: true,
  },
  B: {
    id: "B",
    name: "Variant B · Curiosity",
    instruction:
      "Open with a short, specific question about a gap visible in the data, then one sentence on how we would close it. Keep it conversational and peer-to-peer.",
    subjectInstruction:
      "Subject must be a short curiosity question of 4-8 words, no clickbait, no emoji.",
    subjectPrefix: "",
    enabled: true,
  },
};

export async function getVariants(): Promise<VariantMap> {
  const raw = await getSetting(SETTING_KEYS.abVariants);
  if (!raw) return { ...DEFAULT_VARIANTS };
  try {
    const parsed = JSON.parse(raw) as VariantMap;
    // Merge so a newly added default keys never disappear for old installs.
    return { ...DEFAULT_VARIANTS, ...parsed };
  } catch {
    return { ...DEFAULT_VARIANTS };
  }
}

export async function saveVariants(variants: VariantMap): Promise<VariantMap> {
  const clean: VariantMap = {};
  for (const [key, v] of Object.entries(variants)) {
    const id = String(v?.id ?? key).trim().toUpperCase().slice(0, 4) || key.toUpperCase();
    clean[id] = {
      id,
      name: String(v?.name ?? `Variant ${id}`).slice(0, 120),
      instruction: String(v?.instruction ?? "").slice(0, 4000),
      subjectInstruction: String(v?.subjectInstruction ?? "").slice(0, 2000),
      subjectPrefix: String(v?.subjectPrefix ?? "").slice(0, 120),
      enabled: v?.enabled !== false,
    };
  }
  if (Object.keys(clean).length === 0) throw new Error("At least one variant is required.");
  await setSetting(SETTING_KEYS.abVariants, JSON.stringify(clean));
  return clean;
}

/** True when the A/B test is on AND at least two variants are enabled. */
export async function isAbTestActive(): Promise<boolean> {
  const enabled = (await getSetting(SETTING_KEYS.abTestEnabled)) !== "false";
  if (!enabled) return false;
  const variants = await getVariants();
  return Object.values(variants).filter((v) => v.enabled).length >= 2;
}

/**
 * 50/50 assignment that also keeps the arms balanced: the variant with fewer
 * assigned leads is picked on ties and whenever the counts diverge by one.
 * Falls back to a coin flip when the balance is even.
 *
 * Callers must persist the returned id; `assignVariantForLead` does that with
 * a "only when null" guard so a variant can never change afterwards.
 */
export async function pickBalancedVariant(onlyIds?: string[]): Promise<string> {
  const ids =
    onlyIds && onlyIds.length > 0
      ? onlyIds
      : Object.values(await getVariants())
          .filter((v) => v.enabled)
          .map((v) => v.id);
  if (ids.length === 0) return "A";
  if (ids.length === 1) return ids[0];

  const rows = await db
    .select({ variantId: leads.variantId, c: sql<number>`count(*)::int` })
    .from(leads)
    .where(and(isNotNull(leads.variantId), inArray(leads.variantId, ids)))
    .groupBy(leads.variantId);

  const counts: Record<string, number> = {};
  for (const id of ids) counts[id] = 0;
  for (const r of rows) if (r.variantId) counts[r.variantId] = r.c;

  const min = Math.min(...ids.map((id) => counts[id]));
  const laggards = ids.filter((id) => counts[id] === min);
  if (laggards.length === 1) return laggards[0];
  return laggards[Math.floor(Math.random() * laggards.length)];
}

/**
 * Assigns a variant to a lead if — and only if — it does not already have one.
 * Returns the id that is now stored. This is the single write path for
 * `variantId`, which guarantees the variant never changes afterwards.
 */
export async function assignVariantForLead(lead: Pick<Lead, "id" | "variantId">): Promise<string | null> {
  if (lead.variantId) return lead.variantId;
  if (!(await isAbTestActive())) return null;

  const variantId = await pickBalancedVariant();
  const updated = await db
    .update(leads)
    .set({ variantId, updatedAt: new Date() })
    .where(and(eq(leads.id, lead.id), isNull(leads.variantId)))
    .returning({ variantId: leads.variantId });

  if (updated[0]?.variantId) scheduleSheetSync();
  return updated[0]?.variantId ?? null;
}

/** Backfills unassigned leads (used by the A/B settings screen). */
export async function backfillVariants(limit = 500): Promise<number> {
  if (!(await isAbTestActive())) return 0;
  const pending = await db
    .select({ id: leads.id, variantId: leads.variantId })
    .from(leads)
    .where(
      and(
        isNull(leads.variantId),
        inArray(leads.status, ["researched", "ready", "email_required", "drafted", "sent"])
      )
    )
    .limit(limit);

  let assigned = 0;
  for (const lead of pending) {
    if (await assignVariantForLead(lead)) assigned++;
  }
  return assigned;
}

export interface VariantPromptContext {
  id: string;
  instruction: string;
  subjectInstruction: string;
  subjectPrefix: string;
}

/** Resolves the prompt context for a variant id (null-safe). */
export async function variantContext(variantId: string | null): Promise<VariantPromptContext | null> {
  if (!variantId) return null;
  const variants = await getVariants();
  const v = variants[variantId];
  if (!v) return null;
  return {
    id: v.id,
    instruction: v.instruction,
    subjectInstruction: v.subjectInstruction,
    subjectPrefix: v.subjectPrefix,
  };
}

export interface VariantStatRow {
  variant: string;
  assigned: number;
  sent: number;
  replied: number;
  bounced: number;
  replyRate: number; // % of sent
  bounceRate: number;
}

/**
 * Per-variant performance. Counts are deliberately simple so the UI can show
 * "sent / replied / reply rate" exactly as specified.
 */
export async function variantPerformance(): Promise<VariantStatRow[]> {
  const variants = await getVariants();
  const ids = Object.keys(variants);

  const rows = await db
    .select({
      variantId: leads.variantId,
      assigned: sql<number>`count(*)::int`,
      sent: sql<number>`count(${leads.sentAt})::int`,
      replied: sql<number>`count(${leads.repliedAt})::int`,
      bounced: sql<number>`count(${leads.bouncedAt})::int`,
    })
    .from(leads)
    .where(and(isNotNull(leads.variantId), ne(leads.variantId, "")))
    .groupBy(leads.variantId);

  const byId = new Map(rows.map((r) => [r.variantId ?? "", r]));
  const out: VariantStatRow[] = [];

  for (const id of ids) {
    const r = byId.get(id);
    const sent = r?.sent ?? 0;
    const replied = r?.replied ?? 0;
    const bounced = r?.bounced ?? 0;
    out.push({
      variant: id,
      assigned: r?.assigned ?? 0,
      sent,
      replied,
      bounced,
      replyRate: sent > 0 ? (replied / sent) * 100 : 0,
      bounceRate: sent > 0 ? (bounced / sent) * 100 : 0,
    });
  }

  // Any variant ids that exist on leads but are no longer defined (renamed).
  for (const r of rows) {
    const id = r.variantId ?? "";
    if (id && !ids.includes(id)) {
      const sent = r.sent ?? 0;
      out.push({
        variant: id,
        assigned: r.assigned ?? 0,
        sent,
        replied: r.replied ?? 0,
        bounced: r.bounced ?? 0,
        replyRate: sent > 0 ? (r.replied / sent) * 100 : 0,
        bounceRate: sent > 0 ? (r.bounced / sent) * 100 : 0,
      });
    }
  }

  return out.sort((a, b) => a.variant.localeCompare(b.variant));
}
