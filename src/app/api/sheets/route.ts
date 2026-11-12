import { getSetting, setSetting, SETTING_KEYS } from "@/lib/settings";
import { parseServiceAccount, parseSpreadsheetId } from "@/lib/google-sheets";
import { loadConfiguredSheet, importFromSheetAndLog } from "@/lib/sheet-import";
import { findColumn } from "@/lib/google-sheets";
import { describeError } from "@/lib/errors";
import { ensureSchema } from "@/lib/schema-check";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

export async function GET() {
  try {
    const [saRaw, sheetId, tab, enrich] = await Promise.all([
      getSetting(SETTING_KEYS.sheetServiceAccount),
      getSetting(SETTING_KEYS.sheetId),
      getSetting(SETTING_KEYS.sheetTab),
      getSetting(SETTING_KEYS.sheetEnrichYoutube),
    ]);

    let serviceAccountEmail: string | null = null;
    if (saRaw) {
      try {
        serviceAccountEmail = parseServiceAccount(saRaw).client_email;
      } catch {
        serviceAccountEmail = "invalid";
      }
    }

    return Response.json({
      configured: Boolean(saRaw && sheetId),
      serviceAccountEmail,
      sheetId: sheetId ?? "",
      sheetTab: tab ?? "",
      enrichYoutube: enrich !== "false",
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
      if (typeof body.serviceAccount === "string" && body.serviceAccount.trim()) {
        // Validate before persisting so bad JSON never reaches the scheduler.
        const sa = parseServiceAccount(body.serviceAccount);
        await setSetting(SETTING_KEYS.sheetServiceAccount, body.serviceAccount.trim());
        await setSetting(SETTING_KEYS.sheetId, parseSpreadsheetId(String(body.sheetId ?? "")));
        await setSetting(SETTING_KEYS.sheetTab, String(body.sheetTab ?? "").trim());
        if (typeof body.enrichYoutube === "boolean") {
          await setSetting(
            SETTING_KEYS.sheetEnrichYoutube,
            body.enrichYoutube ? "true" : "false"
          );
        }
        return Response.json({ ok: true, serviceAccountEmail: sa.client_email });
      }
      if (typeof body.sheetId === "string") {
        await setSetting(SETTING_KEYS.sheetId, parseSpreadsheetId(body.sheetId));
      }
      if (typeof body.sheetTab === "string") {
        await setSetting(SETTING_KEYS.sheetTab, body.sheetTab.trim());
      }
      if (typeof body.enrichYoutube === "boolean") {
        await setSetting(
          SETTING_KEYS.sheetEnrichYoutube,
          body.enrichYoutube ? "true" : "false"
        );
      }
      return Response.json({ ok: true });
    }

    if (action === "preview") {
      const table = await loadConfiguredSheet();
      const iVideo = findColumn(table.headers, ["Video URL", "Video Link", "URL"]);
      const iName = findColumn(table.headers, ["Channel Name", "Channel"]);
      const iEmail = findColumn(table.headers, ["Email 1", "Email"]);
      return Response.json({
        ok: true,
        headers: table.headers,
        totalRows: table.rows.length,
        detected: {
          videoUrl: iVideo >= 0 ? table.headers[iVideo] : null,
          channelName: iName >= 0 ? table.headers[iName] : null,
          email: iEmail >= 0 ? table.headers[iEmail] : null,
        },
        sample: table.rows.slice(0, 5).map((r) => ({
          channel: iName >= 0 ? r[iName] ?? "" : "",
          video: iVideo >= 0 ? r[iVideo] ?? "" : "",
          email: iEmail >= 0 ? r[iEmail] ?? "" : "",
        })),
      });
    }

    if (action === "import") {
      // Auto-repair before touching the tables — a stale local schema can
      // never block an import again.
      try {
        await ensureSchema();
      } catch (e) {
        return Response.json({
          ok: false,
          error: `Database schema sync failed: ${describeError(e)}. Confirm DATABASE_URL in .env points at app_db and Postgres is running.`,
        });
      }
      const result = await importFromSheetAndLog("manual");
      return Response.json({ ok: true, ...result });
    }

    return Response.json({ error: `Unknown action "${action}"` }, { status: 400 });
  } catch (e) {
    return Response.json({ ok: false, error: describeError(e) }, { status: 200 });
  }
}
