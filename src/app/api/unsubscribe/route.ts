import { db } from "@/db";
import { leads } from "@/db/schema";
import { eq } from "drizzle-orm";
import { describeError } from "@/lib/errors";
import { suppress } from "@/lib/suppression";
import { logActivity } from "@/lib/activity";
import { scheduleSheetSync } from "@/lib/sheet-sync";

export const dynamic = "force-dynamic";

/**
 * One-click unsubscribe used by the footer link (`/u/<token>`).
 *
 * GET  /api/unsubscribe?token=…  → suppress the matching lead's address
 * POST /api/unsubscribe { token }
 *
 * Deliberately unauthenticated: the token is unguessable and only reveals the
 * address to the mailbox owner. It never leaks other lead data.
 */
async function handle(token: string, channel: "link" | "reply") {
  const clean = token.trim();
  if (!clean) return { ok: false, error: "Missing token", status: 400 };

  const [lead] = await db.select().from(leads).where(eq(leads.trackingToken, clean)).limit(1);
  if (!lead) return { ok: false, error: "Unknown unsubscribe token", status: 404 };

  if (!lead.unsubscribedAt) {
    await db
      .update(leads)
      .set({
        unsubscribedAt: new Date(),
        replyType: lead.replyType === "genuine" ? "genuine" : "unsubscribe",
        approved: false,
        nextStepAt: null,
        updatedAt: new Date(),
      })
      .where(eq(leads.id, lead.id));
    scheduleSheetSync();
  }
  await suppress(lead.email, "unsubscribe", {
    leadId: lead.id,
    note: `Opt-out via ${channel}`,
  });
  await logActivity(`${lead.channelName ?? lead.email} unsubscribed via ${channel}`, {
    leadId: lead.id,
    level: "warn",
    stage: "suppression",
  });
  return { ok: true, email: lead.email ?? "" };
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const result = await handle(url.searchParams.get("token") ?? "", "link");
    if (!result.ok) return Response.json(result, { status: result.status });
    return Response.json(result);
  } catch (e) {
    return Response.json({ error: describeError(e) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const result = await handle(String(body?.token ?? ""), "link");
    if (!result.ok) return Response.json(result, { status: result.status });
    return Response.json(result);
  } catch (e) {
    return Response.json({ error: describeError(e) }, { status: 500 });
  }
}
