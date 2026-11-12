import { db } from "@/db";
import { leads } from "@/db/schema";
import { and, inArray, isNull, ne, or, sql } from "drizzle-orm";
import { logActivity } from "@/lib/activity";
import { describeError } from "@/lib/errors";
import { scheduleSheetSync } from "@/lib/sheet-sync";

export const dynamic = "force-dynamic";

/**
 * Pushes leads back to "new" so the research stage re-runs against the
 * YouTube API. Used to backfill leads that were imported in sheet-reuse mode
 * and therefore never got median views / cadence / trend / Shorts split.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const scope = String(body?.scope ?? "missing_metrics");

    let where;
    if (scope === "ids") {
      const ids: number[] = Array.isArray(body?.ids)
        ? body.ids.map((x: unknown) => parseInt(String(x), 10)).filter(Number.isFinite)
        : [];
      if (ids.length === 0) {
        return Response.json({ error: "No ids provided" }, { status: 400 });
      }
      where = inArray(leads.id, ids);
    } else if (scope === "all") {
      // Everything except leads already sent — never re-touch those.
      where = ne(leads.status, "sent");
    } else {
      // Default: leads that have no long-form analytics yet.
      where = and(
        ne(leads.status, "sent"),
        or(isNull(leads.medianViews), isNull(leads.longformCount))
      );
    }

    const targets = await db.select({ id: leads.id }).from(leads).where(where);
    if (targets.length === 0) {
      return Response.json({ ok: true, requeued: 0 });
    }

    await db
      .update(leads)
      .set({ status: "new", error: null, updatedAt: new Date() })
      .where(where);
    scheduleSheetSync();

    await logActivity(
      `${targets.length} lead${targets.length === 1 ? "" : "s"} requeued for YouTube enrichment ` +
        `(median views, cadence, trend, Shorts split)`,
      { level: "info", stage: "research" }
    );

    return Response.json({ ok: true, requeued: targets.length });
  } catch (e) {
    return Response.json({ ok: false, error: describeError(e) }, { status: 200 });
  }
}

/** Counts how many leads are missing enrichment, for the UI. */
export async function GET() {
  try {
    const rows = await db
      .select({ c: sql<number>`count(*)::int` })
      .from(leads)
      .where(
        and(
          ne(leads.status, "sent"),
          or(isNull(leads.medianViews), isNull(leads.longformCount))
        )
      );
    return Response.json({ missingMetrics: rows[0]?.c ?? 0 });
  } catch (e) {
    return Response.json({ error: describeError(e) }, { status: 500 });
  }
}
