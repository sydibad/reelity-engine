import { db } from "@/db";
import { leads } from "@/db/schema";
import { and, eq, gte, isNull, sql } from "drizzle-orm";
import { getGmailTokens, hasReplyScope } from "@/lib/gmail";
import { getSendDailyLimit, getSetting, SETTING_KEYS, DEFAULT_GEMINI_MODEL } from "@/lib/settings";
import { pruneActivity } from "@/lib/activity";
import { describeError } from "@/lib/errors";
import { checkSchemaDrift } from "@/lib/schema-check";
import { BOUNCE_ALERT_THRESHOLD, AB_SAMPLE_MIN_SENDS } from "@/lib/settings";
import { variantPerformance } from "@/lib/variants";
import { followupStatus } from "@/lib/followups";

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
        outcomes: null,
        variants: [],
        followups: null,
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

    // Outcome health: reply/bounce rates + the 3% bounce banner.
    const [outcomes] = await db
      .select({
        sent: sql<number>`count(${leads.sentAt})::int`,
        replied: sql<number>`count(${leads.repliedAt})::int`,
        bounced: sql<number>`count(${leads.bouncedAt})::int`,
        unsubscribed: sql<number>`count(${leads.unsubscribedAt})::int`,
        opened: sql<number>`count(${leads.openedAt})::int`,
      })
      .from(leads)
      .where(sql`${leads.sentAt} is not null`);

    const sentTotal = outcomes?.sent ?? 0;
    const bounceRate = sentTotal > 0 ? ((outcomes?.bounced ?? 0) / sentTotal) * 100 : 0;
    const replyRate = sentTotal > 0 ? ((outcomes?.replied ?? 0) / sentTotal) * 100 : 0;

    let variants: Awaited<ReturnType<typeof variantPerformance>> = [];
    let followups: Awaited<ReturnType<typeof followupStatus>> | null = null;
    try {
      variants = await variantPerformance();
      followups = await followupStatus();
    } catch {
      /* analytics is optional — never block the dashboard */
    }

    const gmailTokens = await getGmailTokens();
    let replyScopeOk = false;
    try {
      replyScopeOk = await hasReplyScope();
    } catch {
      replyScopeOk = false;
    }
    const [
      ytKey,
      geminiKey,
      trackingDomain,
      geminiModel,
      sheetId,
      sheetServiceAccount,
      llmProvider,
      localBaseUrl,
      localModel,
    ] = await Promise.all([
      getSetting(SETTING_KEYS.youtubeApiKey),
      getSetting(SETTING_KEYS.geminiApiKey),
      getSetting(SETTING_KEYS.trackingDomain),
      getSetting(SETTING_KEYS.geminiModel),
      getSetting(SETTING_KEYS.sheetId),
      getSetting(SETTING_KEYS.sheetServiceAccount),
      getSetting(SETTING_KEYS.llmProvider),
      getSetting(SETTING_KEYS.localLlmBaseUrl),
      getSetting(SETTING_KEYS.localLlmModel),
    ]);
    let cloudflare = false;
    let cfRay: string | null = null;
    if (trackingDomain) {
      try {
        const workerUrl = new URL(trackingDomain);
        if (workerUrl.protocol === "https:") {
          const health = await fetch(`${workerUrl.origin}/health`, {
            cache: "no-store",
            signal: AbortSignal.timeout(4000),
          });
          cfRay = health.headers.get("cf-ray");
          const payload = health.ok ? await health.json().catch(() => null) as { ok?: boolean } | null : null;
          cloudflare = health.ok && payload?.ok === true && Boolean(cfRay);
        }
      } catch {
        cloudflare = false;
      }
    }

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
      outcomes: {
        sent: sentTotal,
        replied: outcomes?.replied ?? 0,
        bounced: outcomes?.bounced ?? 0,
        unsubscribed: outcomes?.unsubscribed ?? 0,
        opened: outcomes?.opened ?? 0,
        replyRate,
        bounceRate,
        bounceThreshold: BOUNCE_ALERT_THRESHOLD * 100,
        bounceAlert: sentTotal > 0 && bounceRate > BOUNCE_ALERT_THRESHOLD * 100,
        sampleMin: AB_SAMPLE_MIN_SENDS,
      },
      variants,
      followups,
      integrations: {
        youtube: Boolean(ytKey),
        gemini: Boolean(geminiKey),
        llmProvider: effectiveProvider,
        llmReady,
        localLlm: localReady,
        gmail: Boolean(gmailTokens),
        gmailEmail: gmailTokens?.email ?? null,
        gmailReplyScope: replyScopeOk,
        gmailNeedsReconnect: Boolean(gmailTokens) && !replyScopeOk,
        geminiModel: geminiModel || DEFAULT_GEMINI_MODEL,
        sendDailyLimit,
        sheet: Boolean(sheetId && sheetServiceAccount),
        cloudflare,
        cfRay,
        // v1.2: the sheet is an output mirror, so "reuse sheet research" mode
        // no longer exists — research always deep-enriches.
        sheetReuse: false,
      },
    });
  } catch (e) {
    return Response.json({ error: describeError(e) }, { status: 500 });
  }
}