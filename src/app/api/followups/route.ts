import { describeError } from "@/lib/errors";
import { followupStatus, runFollowups } from "@/lib/followups";
import { getSetting, setSetting, SETTING_KEYS } from "@/lib/settings";
import { logActivityForRequest } from "@/lib/activity";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

/** GET /api/followups → config + due counts */
export async function GET() {
  try {
    const status = await followupStatus();
    const [delayRaw, maxRaw] = await Promise.all([
      getSetting(SETTING_KEYS.followupDelayDays),
      getSetting(SETTING_KEYS.followupMaxCount),
    ]);
    return Response.json({
      ...status,
      delayDaysRaw: delayRaw ?? "",
      maxCountRaw: maxRaw ?? "",
    });
  } catch (e) {
    return Response.json({ error: describeError(e) }, { status: 500 });
  }
}

/**
 * POST /api/followups { action: "save", enabled, delayDays, maxCount }
 * POST /api/followups { action: "run", dryRun? }
 */
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const action = String(body?.action ?? "run");

    if (action === "save") {
      if (typeof body.enabled === "boolean") {
        await setSetting(SETTING_KEYS.autoFollowUpEnabled, body.enabled ? "true" : "false");
      }
      if (Number.isFinite(body.delayDays)) {
        await setSetting(
          SETTING_KEYS.followupDelayDays,
          String(Math.min(60, Math.max(1, Math.round(body.delayDays))))
        );
      }
      if (Number.isFinite(body.maxCount)) {
        await setSetting(
          SETTING_KEYS.followupMaxCount,
          String(Math.min(6, Math.max(1, Math.round(body.maxCount))))
        );
      }
      await logActivityForRequest(
        request,
        `Follow-ups ${body.enabled ? "enabled" : "saved"}: ${body.delayDays ?? "?"}d delay, max ${body.maxCount ?? "?"}`,
        { level: "info", stage: "followup" }
      );
      return Response.json({ ok: true, ...(await followupStatus()) });
    }

    if (action === "run") {
      const result = await runFollowups({ dryRun: body?.dryRun === true, limit: 10 });
      await logActivityForRequest(request, `${body?.dryRun === true ? "Previewed" : "Ran"} follow-ups`, { stage: "followup" });
      return Response.json({ ok: true, result, ...(await followupStatus()) });
    }

    return Response.json({ error: `Unknown action "${action}"` }, { status: 400 });
  } catch (e) {
    return Response.json({ ok: false, error: describeError(e) }, { status: 200 });
  }
}
