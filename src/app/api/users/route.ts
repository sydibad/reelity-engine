import { randomBytes } from "node:crypto";
import { eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { authUser, userDesignations } from "@/db/schema";
import { auth } from "@/lib/auth";
import { logActivity } from "@/lib/activity";

export const dynamic = "force-dynamic";

async function currentAdmin(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session || session.user.role !== "admin") return null;
  return session;
}

async function sendInvitationEmails(request: Request, email: string) {
  const baseURL = process.env.BETTER_AUTH_URL || new URL(request.url).origin;
  // Do not forward the administrator's session cookie to these internal
  // Better Auth calls: sendVerificationEmail rejects a target email that does
  // not match the current session user. Authorization was checked by this
  // route before reaching this helper.
  await auth.api.sendVerificationEmail({
    body: { email, callbackURL: `${baseURL}/sign-in` },
  });
  await auth.api.requestPasswordReset({
    body: { email, redirectTo: `${baseURL}/sign-in` },
  });
}

export async function GET(request: Request) {
  try {
    const session = await currentAdmin(request);
    if (!session) return Response.json({ error: "Administrator access required" }, { status: 403 });
    const url = new URL(request.url);
    const limit = Math.min(100, Math.max(1, Number(url.searchParams.get("limit")) || 100));
    const offset = Math.max(0, Math.min(1_000_000, Number(url.searchParams.get("offset")) || 0));
    const result = await auth.api.listUsers({
      headers: request.headers,
      query: { limit, offset, sortBy: "createdAt", sortDirection: "desc" },
    });
    const ids = result.users.map((user) => user.id);
    const designationRows = ids.length
      ? await db.select({ userId: userDesignations.userId, designations: userDesignations.designations })
        .from(userDesignations).where(inArray(userDesignations.userId, ids))
      : [];
    const designationsByUser = new Map(designationRows.map((row) => [row.userId, row.designations]));
    return Response.json({
      users: result.users.map((user) => ({ ...user, designations: designationsByUser.get(user.id) ?? [] })),
      total: result.total,
    });
  } catch (error) {
    console.error("Unable to list users", error);
    return Response.json({ error: "Unable to load users" }, { status: 500 });
  }
}

/** Admin-created accounts are invitation-only: the app generates an unknown
 * one-time password, then emails both verification and password-setup links. */
export async function POST(request: Request) {
  try {
    const session = await currentAdmin(request);
    if (!session) return Response.json({ error: "Administrator access required" }, { status: 403 });
    const body = await request.json().catch(() => null) as { email?: unknown; name?: unknown; action?: unknown } | null;
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return Response.json({ error: "Enter a valid email address" }, { status: 400 });
    }
    if (body?.action === "resend") {
      const [existing] = await db.select({ id: authUser.id, email: authUser.email, emailVerified: authUser.emailVerified }).from(authUser).where(eq(authUser.email, email)).limit(1);
      if (!existing) return Response.json({ error: "User not found" }, { status: 404 });
      if (existing.emailVerified) return Response.json({ error: "This account is already verified; use password reset instead" }, { status: 409 });
      await sendInvitationEmails(request, email);
      await logActivity(`Resent invitation to ${email}`, { actorId: session.user.id, targetUserId: existing.id, level: "info", stage: "users" });
      return Response.json({ ok: true });
    }
    if (!name || name.length > 100) {
      return Response.json({ error: "Enter a name between 1 and 100 characters" }, { status: 400 });
    }

    const created = await auth.api.createUser({
      headers: request.headers,
      body: {
        email,
        name,
        role: "user",
        password: randomBytes(36).toString("base64url"),
      },
    });

    // Persist an audit event immediately: email delivery can fail after the
    // account transaction has already committed.
    await logActivity(`Created an invited account for ${email}`, {
      actorId: session.user.id,
      targetUserId: created.user.id,
      level: "info",
      stage: "users",
    });
    // The account remains inactive until the invitee verifies their email and
    // chooses their own password.
    await sendInvitationEmails(request, email);
    await logActivity(`Invitation emails sent to ${email}`, {
      actorId: session.user.id,
      targetUserId: created.user.id,
      level: "success",
      stage: "users",
    });
    return Response.json({ ok: true, user: created.user }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to invite user";
    if (/already exists|USER_ALREADY_EXISTS/i.test(message)) {
      return Response.json({ error: "An account already exists for that email" }, { status: 409 });
    }
    console.error("Unable to invite user", error);
    return Response.json({ error: "Unable to create account or send invitation emails" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await currentAdmin(request);
    if (!session) return Response.json({ error: "Administrator access required" }, { status: 403 });
    const body = await request.json().catch(() => null) as { userId?: unknown; role?: unknown; banned?: unknown } | null;
    const userId = typeof body?.userId === "string" ? body.userId : "";
    if (!userId || userId.length > 128) return Response.json({ error: "Invalid user id" }, { status: 400 });

    if (body?.role === "admin" || body?.role === "user") {
      const role = body.role;
      const updated = await db.transaction(async (tx) => {
        // Serialize role/removal changes so concurrent requests cannot remove
        // the last administrator.
        await tx.execute(sql`SELECT pg_advisory_xact_lock(573981247)`);
        const [target] = await tx.select({ id: authUser.id, role: authUser.role, email: authUser.email, emailVerified: authUser.emailVerified }).from(authUser).where(eq(authUser.id, userId)).limit(1);
        if (!target) return { error: "User not found", status: 404 as const };
        if (role === "admin" && !target.emailVerified) return { error: "Verify the user's email before granting admin access", status: 409 as const };
        if (role === "user" && target.role === "admin") {
          const admins = await tx.select({ id: authUser.id }).from(authUser).where(eq(authUser.role, "admin"));
          if (admins.length <= 1) return { error: "The last administrator cannot be demoted", status: 409 as const };
        }
        const [user] = await tx.update(authUser).set({ role }).where(eq(authUser.id, userId)).returning();
        return { user };
      });
      if ("error" in updated) return Response.json({ error: updated.error }, { status: updated.status });
      await logActivity(`Changed ${updated.user.email} role to ${role}`, {
        actorId: session.user.id,
        targetUserId: updated.user.id,
        level: "warn",
        stage: "users",
      });
      return Response.json({ ok: true, user: updated.user });
    }

    if (typeof body?.banned === "boolean") {
      if (body.banned) {
        if (userId === session.user.id) return Response.json({ error: "You cannot disable your own account" }, { status: 409 });
        const result = await db.transaction(async (tx) => {
          await tx.execute(sql`SELECT pg_advisory_xact_lock(573981247)`);
          const [target] = await tx.select({ role: authUser.role }).from(authUser).where(eq(authUser.id, userId)).limit(1);
          if (!target) return { error: "User not found", status: 404 as const };
          if (target.role === "admin") {
            const admins = await tx.select({ id: authUser.id }).from(authUser).where(eq(authUser.role, "admin"));
            if (admins.length <= 1) return { error: "The last administrator cannot be disabled", status: 409 as const };
          }
          const response = await auth.api.banUser({ headers: request.headers, body: { userId, banReason: "Disabled by administrator" } });
          return { response };
        });
        if ("error" in result) return Response.json({ error: result.error }, { status: result.status });
        await logActivity(`Disabled account ${userId}`, { actorId: session.user.id, targetUserId: userId, level: "warn", stage: "users" });
        return Response.json({ ok: true, result: result.response });
      }
      const result = await auth.api.unbanUser({ headers: request.headers, body: { userId } });
      await logActivity(`Re-enabled account ${userId}`, { actorId: session.user.id, targetUserId: userId, level: "warn", stage: "users" });
      return Response.json({ ok: true, result });
    }
    return Response.json({ error: "Choose a role or account status to update" }, { status: 400 });
  } catch (error) {
    console.error("Unable to update user", error);
    return Response.json({ error: "Unable to update user" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await currentAdmin(request);
    if (!session) return Response.json({ error: "Administrator access required" }, { status: 403 });
    const body = await request.json().catch(() => null) as { userId?: unknown } | null;
    const userId = typeof body?.userId === "string" ? body.userId : "";
    if (!userId || userId.length > 128) return Response.json({ error: "Invalid user id" }, { status: 400 });
    if (userId === session.user.id) return Response.json({ error: "You cannot delete your own account here" }, { status: 409 });
    const removed = await db.transaction(async (tx) => {
      await tx.execute(sql`SELECT pg_advisory_xact_lock(573981247)`);
      const [target] = await tx.select({ id: authUser.id, role: authUser.role, email: authUser.email }).from(authUser).where(eq(authUser.id, userId)).limit(1);
      if (!target) return { error: "User not found", status: 404 as const };
      if (target.role === "admin") {
        const admins = await tx.select({ id: authUser.id }).from(authUser).where(eq(authUser.role, "admin"));
        if (admins.length <= 1) return { error: "The last administrator cannot be deleted", status: 409 as const };
      }
      await tx.delete(authUser).where(eq(authUser.id, userId));
      return { target };
    });
    if ("error" in removed) return Response.json({ error: removed.error }, { status: removed.status });
    await logActivity(`Deleted account ${removed.target.email}`, {
      actorId: session.user.id,
      targetUserId: removed.target.id,
      level: "warn",
      stage: "users",
    });
    return Response.json({ ok: true });
  } catch (error) {
    console.error("Unable to delete user", error);
    return Response.json({ error: "Unable to delete user" }, { status: 500 });
  }
}
