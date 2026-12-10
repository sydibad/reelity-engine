import { eq } from "drizzle-orm";
import { db } from "@/db";
import { authUser } from "@/db/schema";
import { auth } from "@/lib/auth";
import { logActivity } from "@/lib/activity";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ id: string }> };

export async function POST(request: Request, ctx: Ctx) {
  try {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session || session.user.role !== "admin") {
      return Response.json({ error: "Administrator access required" }, { status: 403 });
    }
    const { id } = await ctx.params;
    const [user] = await db.select({ id: authUser.id, email: authUser.email }).from(authUser).where(eq(authUser.id, id)).limit(1);
    if (!user) return Response.json({ error: "User not found" }, { status: 404 });
    const body = await request.json().catch(() => null) as { action?: unknown; password?: unknown } | null;

    if (body?.action === "reset-email") {
      const baseURL = process.env.BETTER_AUTH_URL || new URL(request.url).origin;
      // No admin session is needed for the internal reset dispatch; Better Auth
      // deliberately sends the message without exposing whether an account exists.
      await auth.api.requestPasswordReset({
        body: { email: user.email, redirectTo: `${baseURL}/reset-password` },
      });
      await logActivity(`Sent password reset email to ${user.email}`, {
        actorId: session.user.id,
        targetUserId: user.id,
        level: "info",
        stage: "users",
      });
      return Response.json({ ok: true });
    }

    if (body?.action !== "set-password" || typeof body.password !== "string") {
      return Response.json({ error: "Choose a password action" }, { status: 400 });
    }
    if (body.password.length < 12 || body.password.length > 128) {
      return Response.json({ error: "Password must be between 12 and 128 characters" }, { status: 400 });
    }
    await auth.api.setUserPassword({
      headers: request.headers,
      body: { userId: user.id, newPassword: body.password },
    });
    await auth.api.revokeUserSessions({ headers: request.headers, body: { userId: user.id } });
    await logActivity(`Password reset by administrator for ${user.email}; active sessions revoked`, {
      actorId: session.user.id,
      targetUserId: user.id,
      level: "warn",
      stage: "users",
    });
    return Response.json({ ok: true });
  } catch (error) {
    console.error("Unable to update user password", error);
    return Response.json({ error: "Unable to update password or send reset email" }, { status: 500 });
  }
}
