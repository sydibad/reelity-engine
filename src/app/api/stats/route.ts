import { db } from "@/db";
import { leads } from "@/db/schema";
import { and, eq, gte, isNull, sql } from "drizzle-orm";
import { getGmailTokens } from "@/lib/gmail";
import { getSendDailyLimit, getSetting, SETTING_KEYS, DEFAULT_GEMINI_MODEL } from "@/lib/settings";
import { pruneActivity } from "@/lib/activity";
import { describeError } from "@/lib/errors";
import { checkSchemaDrift } from "@/lib/schema-check";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const schemaDrift = await checkSchemaDrift();
    if (schemaDrift.length > 0) {
      return Response.json({
        schemaDrift,
        counts: {},
        total: 0,
        createdToday: 0,
        sentToday: 0,
        approvedReady: 0,
        failedRecent: [],
        integrations: null,
      });
    }
    const byStatus = await db
      .select({ status: leads.status, c: sql<number>`count(*)::int` })
      .from(leads)
      .groupBy(leads.status);

    const counts: Record<string, number> = {};
    let total = 0;
    for (const r of byStatus) {
      counts[r.status] = r.c;
      total += r.c;
    }

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const [createdToday, sentToday, approvedReady, failedRecent, enrichQueue] = await Promise.all([
      db
        .select({ c: sql<number>`count(*)::int` })
        .from(leads)
        .where(gte(leads.createdAt, startOfToday)),
      db
        .select({ c: sql<number>`count(*)::int` })
        .from(leads)
        .where(gte(leads.sentAt, startOfToday)),
      db
        .select({ c: sql<number>`count(*)::int` })
        .from(leads)
        .where(and(eq(leads.status, "ready"), eq(leads.approved, true))),
      db
        .select({
          id: leads.id,
          channelName: leads.channelName,
          videoUrl: leads.videoUrl,
          error: leads.error,
        })
        .from(leads)
        .where(eq(leads.status, "failed"))
        .orderBy(sql`${leads.updatedAt} desc`)
        .limit(6),
      // Researched in sheet-reuse mode but never enriched: no deep metrics.
      db
        .select({ c: sql<number>`count(*)::int` })
        .from(leads)
        .where(and(eq(leads.status, "researched"), isNull(leads.longformCount))),
    ]);

    const gmailTokens = await getGmailTokens();
    const [
      ytKey,
      geminiKey,
      geminiModel,
      sheetId,
      sheetServiceAccount,
      sheetEnrich,
      llmProvider,
      localBaseUrl,
      localModel,
    ] = await Promise.all([
      getSetting(SETTING_KEYS.youtubeApiKey),
      getSetting(SETTING_KEYS.geminiApiKey),
      getSetting(SETTING_KEYS.geminiModel),
      getSetting(SETTING_KEYS.sheetId),
      getSetting(SETTING_KEYS.sheetServiceAccount),
      getSetting(SETTING_KEYS.sheetEnrichYoutube),
      getSetting(SETTING_KEYS.llmProvider),
      getSetting(SETTING_KEYS.localLlmBaseUrl),
      getSetting(SETTING_KEYS.localLlmModel),
    ]);
    const sendDailyLimit = await getSendDailyLimit();
    const effectiveProvider = llmProvider === "local" ? "local" : "gemini";
    const localReady = Boolean((localBaseUrl ?? "").trim() && (localModel ?? "").trim());
    const llmReady = effectiveProvider === "local" ? localReady : Boolean(geminiKey);

    // opportunistic pruning, ~1 in 20 calls
    if (Math.random() < 0.05) void pruneActivity();

    return Response.json({
      schemaDrift: [],
      counts,
      enrichQueue: enrichQueue[0]?.c ?? 0,
      total,
      createdToday: createdToday[0]?.c ?? 0,
      sentToday: sentToday[0]?.c ?? 0,
      approvedReady: approvedReady[0]?.c ?? 0,
      failedRecent,
      integrations: {
        youtube: Boolean(ytKey),
        gemini: Boolean(geminiKey),
        llmProvider: effectiveProvider,
        llmReady,
        localLlm: localReady,
        gmail: Boolean(gmailTokens),
        gmailEmail: gmailTokens?.email ?? null,
        geminiModel: geminiModel || DEFAULT_GEMINI_MODEL,
        sendDailyLimit,
        sheet: Boolean(sheetId && sheetServiceAccount),
        // Reuse-only mode only when the user explicitly disabled enrichment.
        sheetReuse: Boolean(sheetId && sheetServiceAccount) && sheetEnrich === "false",
      },
    });
  } catch (e) {
    return Response.json({ error: describeError(e) }, { status: 500 });
  }
}