import { computeAnalytics } from "@/lib/analytics";
import { describeError } from "@/lib/errors";

export const dynamic = "force-dynamic";

/**
 * GET /api/analytics
 *
 * Range query params:
 *   ?range=24h | 7d | 30d | 90d | mtd | ytd | all
 *   ?range=custom&from=2026-11-11&to=2026-11-11     single day / span
 *   ?range=custom&month=2026-11                   whole month ("November")
 */
export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const payload = await computeAnalytics(url.searchParams);
    return Response.json(payload);
  } catch (e) {
    return Response.json({ error: describeError(e) }, { status: 500 });
  }
}
