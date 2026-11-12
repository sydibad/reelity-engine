import { db } from "@/db";
import { leads, warmupStats } from "@/db/schema";
import { and, eq, gte, sql } from "drizzle-orm";
import { getSetting, setSetting, SETTING_KEYS, getSendDailyLimit } from "./settings";
import { logActivity } from "./activity";

/**
 * Calculates a lead score (0-100) based on subscriber count, 
 * performance (median views vs subs), and original lead generator views.
 */
export function calculateLeadScore(lead: {
  subscribers: number | null;
  medianViews: number | null;
  sourceVideoViews: number | null;
}): number {
  let score = 50; // base

  // 1. Scale
  const subs = lead.subscribers ?? 0;
  if (subs > 100_000) score += 15;
  else if (subs > 10_000) score += 10;
  else if (subs > 1_000) score += 5;

  // 2. Engagement / Opportunity
  const median = lead.medianViews ?? 0;
  if (subs > 0) {
    const ratio = median / subs;
    if (ratio > 0.1) score += 20; // high engagement
    else if (ratio < 0.01) score += 15; // huge opportunity for Reelity to fix
  }

  // 3. Current Momentum
  const sourceViews = lead.sourceVideoViews ?? 0;
  if (sourceViews > 50_000) score += 10;

  return Math.min(100, Math.max(0, score));
}

/** 
 * Logic for daily email warm-up. 
 * Increases the daily limit by 2 per day of successful sending 
 * until the max limit is reached.
 */
export async function handleWarmupScaling() {
  const isEnabled = (await getSetting(SETTING_KEYS.warmupEnabled)) === "true";
  if (!isEnabled) return;

  const currentLimit = await getSendDailyLimit();
  
  // Logic: find the last 3 days of sending. If they all hit the limit, increase by 5.
  const stats = await db.select().from(warmupStats).orderBy(sql`${warmupStats.date} desc`).limit(3);
  
  if (stats.length < 3) return;

  const allFull = stats.every(s => (s.sentCount ?? 0) >= s.limit);
  
  if (allFull) {
    const nextLimit = currentLimit + 5;
    await setSetting(SETTING_KEYS.sendDailyLimit, String(nextLimit));
    await logActivity(`Warmup scale: Daily limit increased to ${nextLimit}`, { level: "success", stage: "warmup" });
  }
}

/** 
 * Automatically tags the niche based on descriptions/titles. 
 * For Reelity, we focus on SaaS, Finance, and Business.
 */
export function detectNiche(text: string): string {
  const lower = text.toLowerCase();
  if (lower.includes("saas") || lower.includes("software") || lower.includes("founder")) return "SaaS";
  if (lower.includes("money") || lower.includes("finance") || lower.includes("invest")) return "Finance";
  if (lower.includes("coach") || lower.includes("consultant") || lower.includes("strategy")) return "Business";
  return "Creator";
}
