import { db } from "@/db";
import { activityLog, userAuditLog } from "@/db/schema";
import { desc, lt } from "drizzle-orm";

export type ActivityLevel = "info" | "success" | "warn" | "error";

export type ActivityOptions = {
  leadId?: number;
  actorId?: string;
  targetUserId?: string;
  details?: Record<string, unknown>;
  level?: ActivityLevel;
  stage?: string;
};

export async function logActivity(
  message: string,
  opts: ActivityOptions = {}
) {
  try {
    await db.insert(activityLog).values({
      message,
      actorId: opts.actorId ?? null,
      leadId: opts.leadId ?? null,
      level: opts.level ?? "info",
      stage: opts.stage ?? null,
    });
  } catch (e) {
    console.error("activity log failed", e);
  }
  if (opts.actorId || opts.targetUserId) {
    try {
      await db.insert(userAuditLog).values({
        actorId: opts.actorId ?? null,
        subjectUserId: opts.targetUserId ?? null,
        action: message,
        details: { ...(opts.details ?? {}), level: opts.level ?? "info", stage: opts.stage ?? null },
      });
    } catch (e) {
      console.error("user audit log failed", e);
    }
  }
}

/** Attribute an interactive operation to the validated Better Auth session. */
export async function logActivityForRequest(
  request: Request,
  message: string,
  opts: Omit<ActivityOptions, "actorId"> = {}
) {
  try {
    const { auth } = await import("@/lib/auth");
    const session = await auth.api.getSession({ headers: request.headers });
    await logActivity(message, { ...opts, actorId: session?.user.id });
  } catch (error) {
    console.error("Unable to resolve activity actor", error);
    await logActivity(message, opts);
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
