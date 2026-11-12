import { db } from "@/db";
import { leads } from "@/db/schema";
import { and, eq, gte, isNotNull, sql } from "drizzle-orm";
import { describeError } from "@/lib/errors";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const range = url.searchParams.get("range") ?? "30d";
    
    let days = 30;
    if (range === "7d") days = 7;
    if (range === "24h") days = 1;

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // 1. High-level Funnel
    const [stats] = await db
      .select({
        totalSent: sql<number>`count(*)::int`,
        totalOpened: sql<number>`count(opened_at)::int`,
        totalClicked: sql<number>`count(clicked_at)::int`,
        totalReplied: sql<number>`count(replied_at)::int`,
        totalBounced: sql<number>`count(bounced_at)::int`,
      })
      .from(leads)
      .where(gte(leads.sentAt, startDate));

    // 2. Conversion Rates
    const openRate = stats.totalSent > 0 ? (stats.totalOpened / stats.totalSent) * 100 : 0;
    const clickRate = stats.totalOpened > 0 ? (stats.totalClicked / stats.totalOpened) * 100 : 0;
    const replyRate = stats.totalSent > 0 ? (stats.totalReplied / stats.totalSent) * 100 : 0;

    // 3. Performance by Niche
    const nicheStats = await db
      .select({
        niche: leads.niche,
        sent: sql<number>`count(*)::int`,
        replied: sql<number>`count(replied_at)::int`,
      })
      .from(leads)
      .where(and(gte(leads.sentAt, startDate), isNotNull(leads.niche)))
      .groupBy(leads.niche);

    // 4. Performance by A/B Variant
    const variantStats = await db
      .select({
        variant: leads.variantId,
        sent: sql<number>`count(*)::int`,
        replied: sql<number>`count(replied_at)::int`,
      })
      .from(leads)
      .where(and(gte(leads.sentAt, startDate), isNotNull(leads.variantId)))
      .groupBy(leads.variantId);

    // 5. Daily Trend
    const dailyTrend = await db.execute(sql`
      SELECT 
        TO_CHAR(sent_at, 'YYYY-MM-DD') as day,
        COUNT(*) as sent,
        COUNT(replied_at) as replied
      FROM leads
      WHERE sent_at > ${startDate.toISOString()}
      GROUP BY day
      ORDER BY day ASC
    `);

    return Response.json({
      funnel: {
        sent: stats.totalSent,
        opened: stats.totalOpened,
        clicked: stats.totalClicked,
        replied: stats.totalReplied,
        bounced: stats.totalBounced,
        openRate,
        clickRate,
        replyRate,
      },
      niches: nicheStats,
      variants: variantStats,
      dailyTrend: dailyTrend.rows,
    });
  } catch (e) {
    return Response.json({ error: describeError(e) }, { status: 500 });
  }
}
