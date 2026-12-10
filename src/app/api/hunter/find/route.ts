import { describeError } from "@/lib/errors";
import { logActivityForRequest } from "@/lib/activity";
import { findEmailForLead, getHunterKey } from "@/lib/hunter";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

/**
 * `GET /api/hunter/find` — reports whether the finder is usable, so the lead
 * page can disable the button and explain why instead of letting the user
 * press it and spend a credit on a request that cannot succeed.
 *
 * This route never contacts Hunter and never consumes a credit.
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
 * `POST /api/hunter/find` — `{ leadId }`
 *
 * Finds an email for one lead and saves it. **This spends one Hunter credit
 * and is only ever triggered by an explicit button press** — nothing in the
 * scheduler, pipeline, importer or discovery calls Hunter.
 *
 * Refuses without spending anything when the lead already has an email, or when
 * no company domain can be derived (social/mail hosts return nothing useful).
 */
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const leadId = Number(body?.leadId);
    if (!Number.isInteger(leadId) || leadId <= 0) {
      return Response.json({ error: "A valid leadId is required." }, { status: 400 });
    }

    const result = await findEmailForLead(leadId);
    await logActivityForRequest(request, `Used Hunter to find a contact email for lead #${leadId}`, { stage: "leads" });
    return Response.json(result);
  } catch (e) {
    return Response.json({ ok: false, error: describeError(e) }, { status: 200 });
  }
}
