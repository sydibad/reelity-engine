import { db } from "@/db";
import { activityLog, authUser } from "@/db/schema";
import { asc, desc, gt, inArray } from "drizzle-orm";

export const dynamic = "force-dynamic";

async function attachActorNames(rows: (typeof activityLog.$inferSelect)[]) {
  const actorIds = [...new Set(rows.flatMap((row) => row.actorId ? [row.actorId] : []))];
  if (!actorIds.length) return rows.map((row) => ({ ...row, actorName: null }));
  const users = await db.select({ id: authUser.id, name: authUser.name }).from(authUser).where(inArray(authUser.id, actorIds));
  const names = new Map(users.map((user) => [user.id, user.name]));
  return rows.map((row) => ({ ...row, actorName: row.actorId ? names.get(row.actorId) ?? "Former user" : null }));
}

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
      return Response.json({ items: await attachActorNames(rows) });
    }

    const rows = await db
      .select()
      .from(activityLog)
      .orderBy(desc(activityLog.id))
      .limit(80);
    return Response.json({ items: await attachActorNames(rows.reverse()) });
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : "Failed to load activity" },
      { status: 500 }
    );
  }
}
