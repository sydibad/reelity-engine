import { describeError } from "@/lib/errors";
import { forgetDeletedLead, listDeletedLeads } from "@/lib/deleted-leads";

export const dynamic = "force-dynamic";

/** GET /api/deleted-leads → tombstones (the deleted-lead gate) */
export async function GET() {
  try {
    const items = await listDeletedLeads(500);
    return Response.json({ items, total: items.length });
  } catch (e) {
    return Response.json({ error: describeError(e) }, { status: 500 });
  }
}

/** POST /api/deleted-leads { id } → remove a tombstone (allow re-import) */
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const id = parseInt(String(body?.id ?? ""), 10);
    if (!Number.isFinite(id)) {
      return Response.json({ error: "A tombstone id is required." }, { status: 400 });
    }
    await forgetDeletedLead(id);
    return Response.json({ ok: true, ...(await list()) });
  } catch (e) {
    return Response.json({ error: describeError(e) }, { status: 500 });
  }
}

async function list() {
  const items = await listDeletedLeads(500);
  return { items, total: items.length };
}
