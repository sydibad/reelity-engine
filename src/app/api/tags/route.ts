import { describeError } from "@/lib/errors";
import { getSetting, setSetting, SETTING_KEYS } from "@/lib/settings";
import { db } from "@/db";
import { leads } from "@/db/schema";
import { isNotNull, sql } from "drizzle-orm";
import { logActivityForRequest } from "@/lib/activity";
import { getTagColors, setTagColor } from "@/lib/tag-colors-server";

export const dynamic = "force-dynamic";

export interface TagSummary {
  tag: string;
  count: number;
}

export async function getCustomTags(): Promise<string[]> {
  const raw = await getSetting(SETTING_KEYS.customTags);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((t) => String(t).trim()).filter(Boolean).slice(0, 100);
  } catch {
    // Accept a comma-separated fallback so hand-edited settings still work.
    return raw
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 100);
  }
}

/** Every tag currently in use on leads, with counts (for the filter bar). */
export async function usedTags(): Promise<TagSummary[]> {
  try {
    const rows = await db
      .select({ tags: leads.tags })
      .from(leads)
      .where(isNotNull(leads.tags));
    const counts = new Map<string, number>();
    for (const r of rows) {
      if (!r.tags) continue;
      let list: string[] = [];
      try {
        const parsed = JSON.parse(r.tags);
        if (Array.isArray(parsed)) list = parsed.map(String);
      } catch {
        list = r.tags.split(",").map((t) => t.trim());
      }
      for (const t of list) {
        const tag = t.trim();
        if (tag) counts.set(tag, (counts.get(tag) ?? 0) + 1);
      }
    }
    return [...counts.entries()]
      .map(([tag, count]) => ({ tag, count }))
      .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
  } catch {
    return [];
  }
}

/** GET /api/tags → user-defined tag vocabulary + usage counts */
export async function GET() {
  try {
    const [custom, used, colors] = await Promise.all([
      getCustomTags(),
      usedTags(),
      getTagColors(),
    ]);
    return Response.json({ custom, used, colors });
  } catch (e) {
    return Response.json({ error: describeError(e) }, { status: 500 });
  }
}

/**
 * POST /api/tags { action: "add", tag }
 * POST /api/tags { action: "remove", tag }
 * POST /api/tags { action: "rename", from, to }
 *
 * Adding a tag to the vocabulary does not apply it to leads; the lead detail /
 * pipeline UI does that per lead. Custom tags persist in `settings.CUSTOM_TAGS`.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const action = String(body?.action ?? "add");
    const current = await getCustomTags();

    if (action === "add") {
      const tag = String(body?.tag ?? "").trim().slice(0, 40);
      if (!tag) return Response.json({ error: "A tag name is required." }, { status: 400 });
      if (!current.some((t) => t.toLowerCase() === tag.toLowerCase())) {
        current.push(tag);
        await setSetting(SETTING_KEYS.customTags, JSON.stringify(current));
        await logActivityForRequest(request, `Custom tag created: "${tag}"`, { level: "info", stage: "tags" });
      }
      return Response.json({
        ok: true,
        custom: current,
        used: await usedTags(),
        colors: await getTagColors(),
      });
    }

    if (action === "remove") {
      const tag = String(body?.tag ?? "").trim();
      const next = current.filter((t) => t.toLowerCase() !== tag.toLowerCase());
      await setSetting(SETTING_KEYS.customTags, JSON.stringify(next));
      await logActivityForRequest(request, `Custom tag removed: "${tag}"`, { level: "info", stage: "tags" });
      return Response.json({
        ok: true,
        custom: next,
        used: await usedTags(),
        colors: await getTagColors(),
      });
    }

    if (action === "rename") {
      const from = String(body?.from ?? "").trim();
      const to = String(body?.to ?? "").trim().slice(0, 40);
      if (!from || !to) return Response.json({ error: "from and to are required." }, { status: 400 });
      const next = current.map((t) => (t.toLowerCase() === from.toLowerCase() ? to : t));
      if (!next.some((t) => t.toLowerCase() === to.toLowerCase())) next.push(to);
      await setSetting(SETTING_KEYS.customTags, JSON.stringify([...new Set(next)]));
      await logActivityForRequest(request, `Custom tag renamed from "${from}" to "${to}"`, { level: "info", stage: "tags" });
      // Rewrite the tag on every lead that carries it.
      await db.execute(sql`
        UPDATE leads
        SET tags = replace(tags, ${JSON.stringify(from).slice(1, -1)}, ${JSON.stringify(to).slice(1, -1)})
        WHERE tags LIKE ${"%" + from + "%"}
      `);
      return Response.json({
        ok: true,
        custom: next,
        used: await usedTags(),
        colors: await getTagColors(),
      });
    }

    // Colour is independent of the vocabulary: any tag in use can be coloured.
    if (action === "color" || action === "colour") {
      const tag = String(body?.tag ?? "").trim();
      if (!tag) return Response.json({ error: "A tag name is required." }, { status: 400 });
      const raw = body?.color;
      const color = raw === null || raw === "" ? null : String(raw);
      const colors = await setTagColor(tag, color);
      await logActivityForRequest(request, `Updated tag color for "${tag}"`, { level: "info", stage: "tags" });
      return Response.json({ ok: true, colors, custom: current, used: await usedTags() });
    }

    return Response.json({ error: `Unknown action "${action}"` }, { status: 400 });
  } catch (e) {
    return Response.json({ error: describeError(e) }, { status: 500 });
  }
}
