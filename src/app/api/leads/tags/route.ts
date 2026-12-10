import { db } from "@/db";
import { leads } from "@/db/schema";
import { eq, inArray } from "drizzle-orm";
import { describeError } from "@/lib/errors";
import { logActivityForRequest } from "@/lib/activity";
import { scheduleSheetSync } from "@/lib/sheet-sync";

export const dynamic = "force-dynamic";

/** Same shape the per-lead PATCH enforces, so both paths stay consistent. */
const MAX_TAGS = 12;
const MAX_TAG_LEN = 40;

function parseTags(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return raw
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
  }
}

function normalizeTag(t: unknown): string {
  return String(t ?? "")
    .trim()
    .slice(0, MAX_TAG_LEN);
}

function dedupe(tags: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const t of tags) {
    const key = t.toLowerCase();
    if (!t || seen.has(key)) continue;
    seen.add(key);
    out.push(t);
  }
  return out.slice(0, MAX_TAGS);
}

/**
 * POST /api/leads/tags
 * {
 *   leadIds: number[],
 *   action: "add" | "remove" | "set",
 *   tag?: string,        // for add / remove
 *   tags?: string[]      // for set
 * }
 *
 * Applies a tag operation across many leads in one request so the pipeline can
 * tag a selection without opening each lead. Mirrors the per-lead PATCH rules:
 * trimmed, de-duplicated case-insensitively, capped at 12 tags per lead.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const ids: number[] = Array.isArray(body?.leadIds)
      ? [
          ...new Set<number>(
            (body.leadIds as unknown[])
              .map((n) => Number(n))
              .filter((n) => Number.isInteger(n) && n > 0)
          ),
        ]
      : [];

    if (ids.length === 0) {
      return Response.json({ error: "Select at least one lead." }, { status: 400 });
    }
    if (ids.length > 1000) {
      return Response.json({ error: "Too many leads in one request (max 1000)." }, { status: 400 });
    }

    const action = String(body?.action ?? "add");
    const single = normalizeTag(body?.tag);
    const many = Array.isArray(body?.tags) ? body.tags.map(normalizeTag) : [];

    if (action === "add" && !single) {
      return Response.json({ error: "A tag name is required." }, { status: 400 });
    }
    if (action === "remove" && !single) {
      return Response.json({ error: "A tag name is required." }, { status: 400 });
    }
    if (action === "set" && many.length === 0) {
      return Response.json({ error: "Provide the tags to set." }, { status: 400 });
    }

    const rows = await db
      .select({ id: leads.id, tags: leads.tags })
      .from(leads)
      .where(inArray(leads.id, ids));

    let changed = 0;
    for (const row of rows) {
      const current = parseTags(row.tags);
      let next: string[];

      if (action === "add") {
        if (current.some((t) => t.toLowerCase() === single.toLowerCase())) continue;
        next = dedupe([...current, single]);
      } else if (action === "remove") {
        const filtered = current.filter((t) => t.toLowerCase() !== single.toLowerCase());
        if (filtered.length === current.length) continue;
        next = filtered;
      } else {
        next = dedupe(many);
      }

      await db
        .update(leads)
        .set({ tags: next.length ? JSON.stringify(next) : null, updatedAt: new Date() })
        .where(eq(leads.id, row.id));
      changed++;
    }

    if (changed > 0) {
      scheduleSheetSync();
      await logActivityForRequest(
        request,
        `Bulk tag ${action}: ${single || many.join(", ")} on ${changed} lead${changed === 1 ? "" : "s"}`,
        { level: "info", stage: "tags" }
      );
    }

    return Response.json({ ok: true, updated: changed, requested: ids.length });
  } catch (e) {
    return Response.json({ error: describeError(e) }, { status: 500 });
  }
}
