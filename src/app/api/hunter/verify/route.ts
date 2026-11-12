import { describeError } from "@/lib/errors";
import { getHunterKey, verifyLeadEmail } from "@/lib/hunter";
import { getSetting, SETTING_KEYS } from "@/lib/settings";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

/**
 * GET /api/hunter/verify
 * Reports whether Hunter is configured, so the lead page knows whether to
 * render the lookup button at all.
 */
export async function GET() {
  try {
    const key = await getHunterKey();
    return Response.json({ configured: Boolean(key) });
  } catch (e) {
    return Response.json({ configured: false, error: describeError(e) });
  }
}

/**
 * POST /api/hunter/verify  { leadId: number }
 *
 * On-demand Hunter lookup for a single lead — the manual counterpart to the
 * automatic pre-send verification. Reuses `verifyLeadEmail()` so the manual and
 * automatic paths cannot drift: an undeliverable address is suppressed and
 * removed from the send queue either way.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const leadId = Number(body?.leadId);
    if (!Number.isInteger(leadId) || leadId <= 0) {
      return Response.json({ error: "A valid leadId is required." }, { status: 400 });
    }

    const key = await getSetting(SETTING_KEYS.hunterApiKey);
    if (!key) {
      return Response.json(
        {
          ok: false,
          configured: false,
          error:
            "Hunter is not configured. Add a Hunter.io API key in Settings → Email enrichment, then try again.",
        },
        { status: 200 }
      );
    }

    const result = await verifyLeadEmail(leadId);
    return Response.json({
      ok: true,
      configured: true,
      verified: result.verified,
      verdict: result.verdict,
      message: result.message,
    });
  } catch (e) {
    return Response.json({ ok: false, error: describeError(e) }, { status: 200 });
  }
}
