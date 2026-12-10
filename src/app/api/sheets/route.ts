import { getSetting, setSetting, SETTING_KEYS } from "@/lib/settings";
import { parseServiceAccount, parseSpreadsheetId } from "@/lib/google-sheets";
import { getSheetSyncStatus, syncToSheet } from "@/lib/sheet-sync";
import { describeError } from "@/lib/errors";
import { ensureSchema } from "@/lib/schema-check";
import { logActivityForRequest } from "@/lib/activity";

// v1.2 — the spreadsheets route flipped direction: it no longer imports leads
// from a sheet, it configures and triggers the Postgres → Sheets mirror.
// Actions: save (connection), sync (run now), status.

export const dynamic = "force-dynamic";
export const maxDuration = 120;

export async function GET() {
  try {
    const status = await getSheetSyncStatus();
    return Response.json({
      // `configured` keeps its old meaning so existing UI checks still work.
      configured: status.configured,
      enabled: status.enabled,
      serviceAccountEmail: status.serviceAccountEmail,
      sheetId: status.spreadsheetId,
      lastAt: status.lastAt,
      lastResult: status.lastResult,
      lastError: status.lastError,
      // Tabs the mirror maintains.
      tabs: { leads: "Leads", activity: "Activity", suppressions: "Suppressions" },
    });
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : "Failed to load sheet config" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const action = String(body?.action ?? "save");

    if (action === "save") {
      // Saving the service account validates it first so bad JSON never
      // reaches the sync engine.
      if (typeof body.serviceAccount === "string" && body.serviceAccount.trim()) {
        const sa = parseServiceAccount(body.serviceAccount);
        await setSetting(SETTING_KEYS.sheetServiceAccount, body.serviceAccount.trim());
        if (typeof body.sheetId === "string") {
          await setSetting(SETTING_KEYS.sheetId, parseSpreadsheetId(body.sheetId));
        }
        if (typeof body.enabled === "boolean") {
          await setSetting(SETTING_KEYS.sheetSyncEnabled, body.enabled ? "true" : "false");
        }
        await logActivityForRequest(request, "Updated Google Sheets connection", { stage: "connections" });
        return Response.json({ ok: true, serviceAccountEmail: sa.client_email });
      }

      if (typeof body.sheetId === "string" && body.sheetId.trim()) {
        await setSetting(SETTING_KEYS.sheetId, parseSpreadsheetId(body.sheetId));
      }
      if (typeof body.enabled === "boolean") {
        await setSetting(SETTING_KEYS.sheetSyncEnabled, body.enabled ? "true" : "false");
      }
      await logActivityForRequest(request, "Updated Google Sheets connection", { stage: "connections" });
      return Response.json({ ok: true });
    }

    if (action === "sync") {
      // Repair the local schema first — a stale column can never block a sync.
      try {
        await ensureSchema();
      } catch (e) {
        return Response.json({
          ok: false,
          error: `Database schema sync failed: ${describeError(e)}. Confirm DATABASE_URL points at app_db and Postgres is running.`,
        });
      }
      // force: rewrite the Activity tab too, so a manual "Sync now" always
      // reconciles rather than only appending what is new.
      const result = await syncToSheet({ force: true });
      await logActivityForRequest(request, "Triggered Google Sheets sync", { stage: "connections" });
      return Response.json(result);
    }

    return Response.json({ error: `Unknown action "${action}"` }, { status: 400 });
  } catch (e) {
    return Response.json({ ok: false, error: describeError(e) }, { status: 200 });
  }
}
