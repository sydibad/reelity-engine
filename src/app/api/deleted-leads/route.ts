import { describeError } from "@/lib/errors";
import { listDeletedLeads, restoreDeletedLead } from "@/lib/deleted-leads";
import { scheduleSheetSync } from "@/lib/sheet-sync";
import { logActivityForRequest } from "@/lib/activity";

export const dynamic = "force-dynamic";

/** GET /api/deleted-leads → tombstones (the deleted-lead gate) */
export async function GET() {
  try {
    const archived = await listDeletedLeads(500);
    const items = archived.map(({ snapshot, ...item }) => ({ ...item, hasSnapshot: Boolean(snapshot) }));
    return Response.json({ items, total: items.length });
  } catch (e) {
    return Response.json({ error: describeError(e) }, { status: 500 });
  }
}

/** POST /api/deleted-leads { id } or { ids } → restore archived leads */
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const rawIds: unknown[] = Array.isArray(body?.ids) ? body.ids : [body?.id];
    const ids = [...new Set(rawIds.map((value) => Number.parseInt(String(value ?? ""), 10)).filter(Number.isFinite))];
    if (!ids.length) return Response.json({ error: "At least one deleted lead id is required." }, { status: 400 });

    const restored: Array<{ archiveId: number; leadId: number; fullSnapshot: boolean }> = [];
    const errors: Array<{ archiveId: number; message: string }> = [];
    for (const archiveId of ids) {
      try {
        const result = await restoreDeletedLead(archiveId);
        restored.push({ archiveId, ...result });
      } catch (e) {
        errors.push({ archiveId, message: describeError(e) });
      }
    }
    if (restored.length) {
      scheduleSheetSync();
      await logActivityForRequest(request, `Restored ${restored.length} deleted lead${restored.length === 1 ? "" : "s"}`, { stage: "leads" });
    }
    const archived = await listDeletedLeads(500);
    const items = archived.map(({ snapshot, ...item }) => ({ ...item, hasSnapshot: Boolean(snapshot) }));
    return Response.json({ ok: errors.length === 0, restored, errors, items, total: items.length });
  } catch (e) {
    return Response.json({ error: describeError(e) }, { status: 500 });
  }
}
