import {
  getScheduleState,
  runFullAutomation,
  isJobRunning,
} from "@/lib/scheduler";
import { setSetting, SETTING_KEYS } from "@/lib/settings";
import { logActivityForRequest } from "@/lib/activity";

export const dynamic = "force-dynamic";
export const maxDuration = 800;

export async function GET() {
  try {
    return Response.json(await getScheduleState());
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : "Failed to load schedule" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const action = String(body?.action ?? "");

    if (action === "save") {
      if (typeof body.enabled === "boolean") {
        await setSetting(SETTING_KEYS.scheduleEnabled, body.enabled ? "true" : "false");
        await logActivityForRequest(
          request,
          body.enabled
            ? `Daily automation enabled for ${String(body.time ?? "").trim() || "the configured time"}`
            : "Daily automation disabled",
          { level: "info", stage: "automation" }
        );
      }
      if (typeof body.time === "string" && /^\d{2}:\d{2}$/.test(body.time)) {
        await setSetting(SETTING_KEYS.scheduleTime, body.time);
      }
      return Response.json({ ok: true, ...(await getScheduleState()) });
    }

    if (action === "saveAutoSend") {
      if (typeof body.enabled === "boolean") {
        await setSetting(SETTING_KEYS.autoSendEnabled, body.enabled ? "true" : "false");
      }
      if (typeof body.intervalMin === "number" && body.intervalMin >= 1) {
        await setSetting(SETTING_KEYS.autoSendIntervalMin, String(Math.round(body.intervalMin)));
      }
      if (typeof body.startHour === "number") {
        await setSetting(SETTING_KEYS.autoSendStartHour, String(Math.min(23, Math.max(0, Math.round(body.startHour)))));
      }
      if (typeof body.endHour === "number") {
        await setSetting(SETTING_KEYS.autoSendEndHour, String(Math.min(24, Math.max(1, Math.round(body.endHour)))));
      }
      await logActivityForRequest(
        request,
        body.enabled
          ? `Auto-send enabled: every ${body.intervalMin ?? "?"}min, ${body.startHour ?? "?"}h–${body.endHour ?? "?"}h`
          : "Auto-send disabled",
        { level: "info", stage: "auto-send" }
      );
      return Response.json({ ok: true, ...(await getScheduleState()) });
    }

    if (action === "run") {
      if (isJobRunning()) {
        return Response.json({ ok: false, error: "A run is already in progress." });
      }
      // Fire and forget so the HTTP request doesn't block on a long batch;
      // the UI follows progress through the activity feed.
      await logActivityForRequest(request, "Started manual automation", { stage: "automation" });
      void runFullAutomation("manual");
      return Response.json({ ok: true, started: true });
    }

    return Response.json({ error: `Unknown action "${action}"` }, { status: 400 });
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : "Automation request failed" },
      { status: 500 }
    );
  }
}
