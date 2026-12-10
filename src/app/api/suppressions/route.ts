import { describeError } from "@/lib/errors";
import {
  listSuppressions,
  suppress,
  suppressionCounts,
  unsuppress,
  type SuppressionReason,
} from "@/lib/suppression";
import { logActivityForRequest } from "@/lib/activity";

export const dynamic = "force-dynamic";

const REASONS: SuppressionReason[] = ["bounce_hard", "bounce_soft", "unsubscribe", "manual"];

/** GET /api/suppressions → list + counts */
export async function GET() {
  try {
    const [items, counts] = await Promise.all([listSuppressions(500), suppressionCounts()]);
    return Response.json({ items, counts, total: items.length });
  } catch (e) {
    return Response.json({ error: describeError(e) }, { status: 500 });
  }
}

/**
 * POST /api/suppressions { email, reason?, note? }  → add
 * POST /api/suppressions { remove: "email" }        → remove
 */
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));

    if (typeof body?.remove === "string" && body.remove.trim()) {
      await unsuppress(body.remove);
      await logActivityForRequest(request, `Removed ${body.remove} from the suppression list`, {
        level: "info",
        stage: "suppression",
      });
      return Response.json({ ok: true, removed: body.remove });
    }

    const email = String(body?.email ?? "").trim();
    if (!email || !email.includes("@")) {
      return Response.json({ error: "A valid email address is required." }, { status: 400 });
    }
    const reason: SuppressionReason = REASONS.includes(body?.reason) ? body.reason : "manual";
    await suppress(email, reason, { note: typeof body?.note === "string" ? body.note : undefined });
    await logActivityForRequest(request, `Suppressed ${email} (${reason})`, { level: "warn", stage: "suppression" });
    return Response.json({ ok: true, ...(await listAndCounts()) });
  } catch (e) {
    return Response.json({ error: describeError(e) }, { status: 500 });
  }
}

async function listAndCounts() {
  const [items, counts] = await Promise.all([listSuppressions(500), suppressionCounts()]);
  return { items, counts, total: items.length };
}
