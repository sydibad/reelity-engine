import { and, desc, eq, lt, or, inArray } from "drizzle-orm";
import { db } from "@/db";
import { authUser, userAuditLog } from "@/db/schema";
import { auth } from "@/lib/auth";
import { ACCESS_PERMISSION_DEFINITIONS, normalizePermissions } from "@/lib/access-control";
import { getUserPermissions, saveUserPermissions } from "@/lib/user-permissions";
import { getUserDesignations, saveUserDesignations } from "@/lib/user-designations";
import { logActivity } from "@/lib/activity";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ id: string }> };

async function currentAdmin(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  return session?.user.role === "admin" ? session : null;
}

export async function GET(request: Request, ctx: Ctx) {
  try {
    const session = await currentAdmin(request);
    if (!session) return Response.json({ error: "Administrator access required" }, { status: 403 });
    const { id } = await ctx.params;
    const [user] = await db.select({
      id: authUser.id,
      name: authUser.name,
      email: authUser.email,
      emailVerified: authUser.emailVerified,
      role: authUser.role,
      banned: authUser.banned,
      createdAt: authUser.createdAt,
      updatedAt: authUser.updatedAt,
    }).from(authUser).where(eq(authUser.id, id)).limit(1);
    if (!user) return Response.json({ error: "User not found" }, { status: 404 });

    const url = new URL(request.url);
    const limit = Math.min(100, Math.max(1, Number(url.searchParams.get("limit")) || 50));
    const before = Number(url.searchParams.get("before"));
    const clauses = [or(eq(userAuditLog.actorId, id), eq(userAuditLog.subjectUserId, id))!];
    if (Number.isSafeInteger(before) && before > 0) clauses.push(lt(userAuditLog.id, before));
    const history = await db.select().from(userAuditLog)
      .where(and(...clauses))
      .orderBy(desc(userAuditLog.id))
      .limit(limit + 1);
    const hasMore = history.length > limit;
    const items = history.slice(0, limit);
    const actorIds = [...new Set(items.map((item) => item.actorId).filter((value): value is string => Boolean(value)))];
    const actors = actorIds.length
      ? await db.select({ id: authUser.id, name: authUser.name, email: authUser.email }).from(authUser).where(inArray(authUser.id, actorIds))
      : [];
    const actorById = new Map(actors.map((actor) => [actor.id, actor]));
    return Response.json({
      user,
      permissions: await getUserPermissions(user.id, user.role),
      designations: await getUserDesignations(user.id),
      history: items.map((item) => ({ ...item, actor: item.actorId ? actorById.get(item.actorId) ?? null : null })),
      nextBefore: hasMore ? items[items.length - 1]?.id ?? null : null,
    });
  } catch (error) {
    console.error("Unable to load user details", error);
    return Response.json({ error: "Unable to load user details" }, { status: 500 });
  }
}

export async function PATCH(request: Request, ctx: Ctx) {
  try {
    const session = await currentAdmin(request);
    if (!session) return Response.json({ error: "Administrator access required" }, { status: 403 });
    const { id } = await ctx.params;
    const body = await request.json().catch(() => null) as { permissions?: unknown; designations?: unknown } | null;
    if (!body || (body.permissions === undefined && body.designations === undefined)) {
      return Response.json({ error: "Provide permissions or designations to update" }, { status: 400 });
    }
    const [user] = await db.select({ email: authUser.email, role: authUser.role }).from(authUser).where(eq(authUser.id, id)).limit(1);
    if (!user) return Response.json({ error: "User not found" }, { status: 404 });

    if (body.designations !== undefined) {
      const designations = await saveUserDesignations(id, session.user.id, body.designations);
      await logActivity(`Updated designations for ${user.email}`, {
        actorId: session.user.id,
        targetUserId: id,
        level: "info",
        stage: "users",
        details: { designations },
      });
      return Response.json({ ok: true, designations });
    }

    if (!Array.isArray(body.permissions)) return Response.json({ error: "Provide a permissions list" }, { status: 400 });
    const allowed = new Set<string>(ACCESS_PERMISSION_DEFINITIONS.map(({ key }) => key));
    if (body.permissions.some((permission) => typeof permission !== "string" || !allowed.has(permission))) {
      return Response.json({ error: "The permission list contains an unsupported permission" }, { status: 400 });
    }
    const permissions = await saveUserPermissions(id, session.user.id, normalizePermissions(body.permissions));
    await logActivity(`Updated access permissions for ${user.email}`, {
      actorId: session.user.id,
      targetUserId: id,
      level: "warn",
      stage: "users",
      details: { permissions },
    });
    return Response.json({ ok: true, permissions });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to update user";
    const status = message === "User not found" ? 404 : message.includes("Administrator accounts") ? 409 : message.startsWith("Provide ") || message.startsWith("Use no more") || message.startsWith("Each designation") || message.startsWith("Designations ") ? 400 : 500;
    if (status === 500) console.error("Unable to update user", error);
    return Response.json({ error: status === 500 ? "Unable to update user" : message }, { status });
  }
}
