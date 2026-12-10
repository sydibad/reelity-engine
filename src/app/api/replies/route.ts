import { describeError } from "@/lib/errors";
import { recentInbound, replyStats, syncReplies } from "@/lib/replies";
import { getSetting, setSetting, SETTING_KEYS } from "@/lib/settings";
import { hasReplyScope, GMAIL_SCOPES } from "@/lib/gmail";
import { logActivityForRequest } from "@/lib/activity";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

/**
 * GET  /api/replies          → reply counters, last sync, recent inbound mail
 * POST /api/replies { action: "sync" }          → run a poll now
 * POST /api/replies { action: "enable"|"disable" }
 */
export async function GET() {
  try {
    const [stats, recent, enabledRaw, scopeOk] = await Promise.all([
      replyStats(),
      recentInbound(40),
      getSetting(SETTING_KEYS.replyTrackingEnabled),
      hasReplyScope(),
    ]);
    return Response.json({
      stats,
      recent,
      enabled: enabledRaw === "true",
      hasReadonlyScope: scopeOk,
      needsReconnect: !scopeOk,
      scopesRequested: GMAIL_SCOPES,
    });
  } catch (e) {
    return Response.json({ error: describeError(e) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const action = String(body?.action ?? "sync");

    if (action === "enable") {
      await setSetting(SETTING_KEYS.replyTrackingEnabled, "true");
      await logActivityForRequest(request, "Enabled reply tracking", { stage: "replies" });
      return Response.json({ ok: true, enabled: true });
    }
    if (action === "disable") {
      await setSetting(SETTING_KEYS.replyTrackingEnabled, "false");
      await logActivityForRequest(request, "Disabled reply tracking", { stage: "replies" });
      return Response.json({ ok: true, enabled: false });
    }
    if (action === "sync") {
      const result = await syncReplies({ force: true });
      await logActivityForRequest(request, "Manually synced inbox replies", { stage: "replies" });
      return Response.json({ ok: true, result, stats: await replyStats() });
    }

    return Response.json({ error: `Unknown action "${action}"` }, { status: 400 });
  } catch (e) {
    return Response.json({ ok: false, error: describeError(e) }, { status: 200 });
  }
}
