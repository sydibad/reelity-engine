import { db } from "@/db";
import { activityLog } from "@/db/schema";
import { desc, lt } from "drizzle-orm";

export type ActivityLevel = "info" | "success" | "warn" | "error";

export async function logActivity(
  message: string,
  opts: { leadId?: number; level?: ActivityLevel; stage?: string } = {}
) {
  try {
    await db.insert(activityLog).values({
      message,
      leadId: opts.leadId ?? null,
      level: opts.level ?? "info",
      stage: opts.stage ?? null,
    });
  } catch (e) {
    console.error("activity log failed", e);
  }
}

/** Keep the log bounded — called occasionally from the stats endpoint. */
export async function pruneActivity(keep = 1000) {
  try {
    const rows = await db
      .select({ id: activityLog.id })
      .from(activityLog)
      .orderBy(desc(activityLog.id))
      .limit(keep + 1);
    if (rows.length > keep) {
      await db.delete(activityLog).where(lt(activityLog.id, rows[keep].id));
    }
  } catch {
    // non-fatal
  }
}
