import { db } from "@/db";
import { activityLog } from "@/db/schema";
import { asc, desc, gt } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const after = parseInt(url.searchParams.get("after") ?? "", 10);

    if (Number.isFinite(after)) {
      const rows = await db
        .select()
        .from(activityLog)
        .where(gt(activityLog.id, after))
        .orderBy(asc(activityLog.id))
        .limit(200);
      return Response.json({ items: rows });
    }

    const rows = await db
      .select()
      .from(activityLog)
      .orderBy(desc(activityLog.id))
      .limit(80);
    return Response.json({ items: rows.reverse() });
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : "Failed to load activity" },
      { status: 500 }
    );
  }
}
