import { describeError } from "@/lib/errors";
import {
  backfillVariants,
  getVariants,
  isAbTestActive,
  saveVariants,
  variantPerformance,
  type VariantMap,
} from "@/lib/variants";
import { getSetting, setSetting, SETTING_KEYS, AB_SAMPLE_MIN_SENDS } from "@/lib/settings";
import { logActivityForRequest } from "@/lib/activity";

export const dynamic = "force-dynamic";

/**
 * GET  /api/variants  → definitions, enabled flag, per-variant performance,
 *                       sample-size note, assignment counts.
 * POST /api/variants  → { action: "save", variants, enabled }
 *                       { action: "backfill" } — assign unassigned leads
 */
export async function GET() {
  try {
    const variants = await getVariants();
    const enabledRaw = await getSetting(SETTING_KEYS.abTestEnabled);
    const [performance, active] = await Promise.all([variantPerformance(), isAbTestActive()]);
    return Response.json({
      variants,
      enabled: enabledRaw !== "false",
      active,
      performance,
      sampleMin: AB_SAMPLE_MIN_SENDS,
      note: `A variant result is only meaningful after ${AB_SAMPLE_MIN_SENDS}+ sends per variant. Variants are assigned 50/50 at generation time and never change afterwards.`,
    });
  } catch (e) {
    return Response.json({ error: describeError(e) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const action = String(body?.action ?? "save");

    if (action === "save") {
      if (body?.variants && typeof body.variants === "object") {
        const saved = await saveVariants(body.variants as VariantMap);
        await logActivityForRequest(
          request,
          `A/B variants saved: ${Object.values(saved)
            .map((v) => v.id)
            .join(" / ")}`,
          { level: "info", stage: "ab-test" }
        );
      }
      if (typeof body?.enabled === "boolean") {
        await setSetting(SETTING_KEYS.abTestEnabled, body.enabled ? "true" : "false");
        await logActivityForRequest(request, body.enabled ? "A/B testing enabled" : "A/B testing disabled", {
          level: "info",
          stage: "ab-test",
        });
      }
      return Response.json({ ok: true, ...(await GETPayload()) });
    }

    if (action === "backfill") {
      const assigned = await backfillVariants(500);
      await logActivityForRequest(request, `Backfilled ${assigned} A/B variant assignment${assigned === 1 ? "" : "s"}`, { stage: "ab-test" });
      return Response.json({ ok: true, assigned, ...(await GETPayload()) });
    }

    return Response.json({ error: `Unknown action "${action}"` }, { status: 400 });
  } catch (e) {
    return Response.json({ ok: false, error: describeError(e) }, { status: 200 });
  }
}

async function GETPayload() {
  const variants = await getVariants();
  const enabledRaw = await getSetting(SETTING_KEYS.abTestEnabled);
  const [performance, active] = await Promise.all([variantPerformance(), isAbTestActive()]);
  return {
    variants,
    enabled: enabledRaw !== "false",
    active,
    performance,
    sampleMin: AB_SAMPLE_MIN_SENDS,
    note: `A variant result is only meaningful after ${AB_SAMPLE_MIN_SENDS}+ sends per variant.`,
  };
}
