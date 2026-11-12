import { db } from "@/db";
import { leads, leadVideos } from "@/db/schema";
import { desc, eq, ilike, inArray, or, sql } from "drizzle-orm";
import { parseImportText } from "@/lib/pipeline";
import { logActivity } from "@/lib/activity";
import {
  filterDeletedLeads,
  invalidateDeletedLeadCache,
  rememberDeletedLead,
} from "@/lib/deleted-leads";
import { filterSuppressed } from "@/lib/suppression";
import { scheduleSheetSync } from "@/lib/sheet-sync";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const status = url.searchParams.get("status");
    const q = url.searchParams.get("q")?.trim();
    const tag = url.searchParams.get("tag")?.trim();
    const limit = Math.min(parseInt(url.searchParams.get("limit") ?? "300", 10) || 300, 1000);

    const conds = [];
    if (status && status !== "all") conds.push(eq(leads.status, status));
    if (q) {
      // Search covers channel, email, source video, tags and niche.
      conds.push(
        or(
          ilike(leads.channelName, `%${q}%`),
          ilike(leads.email, `%${q}%`),
          ilike(leads.videoUrl, `%${q}%`),
          ilike(leads.videoId, `%${q}%`),
          ilike(leads.niche, `%${q}%`),
          ilike(leads.tags, `%${q}%`)
        )!
      );
    }
    // Custom-tag filter — tags are stored as a JSON array string.
    if (tag) {
      conds.push(ilike(leads.tags, `%${tag}%`));
    }

    const whereClause = conds.length ? sql`${sql.join(conds, sql` and `)}` : undefined;

    const [rows, totalRows] = await Promise.all([
      db.select().from(leads).where(whereClause).orderBy(desc(leads.id)).limit(limit),
      db
        .select({ c: sql<number>`count(*)::int` })
        .from(leads)
        .where(whereClause),
    ]);

    return Response.json({ items: rows, total: totalRows[0]?.c ?? rows.length });
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : "Failed to load leads" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const text = String(body?.text ?? "");
    if (!text.trim()) {
      return Response.json({ error: "Paste at least one YouTube video URL." }, { status: 400 });
    }

    const { candidates, invalid } = parseImportText(text);
    if (candidates.length === 0) {
      return Response.json(
        { error: "No valid YouTube video URLs found in the input.", invalid },
        { status: 400 }
      );
    }

    const videoIds = candidates.map((c) => c.videoId);
    const existing = await db
      .select({ videoId: leads.videoId })
      .from(leads)
      .where(inArray(leads.videoId, videoIds));
    const existingSet = new Set(existing.map((r) => r.videoId));

    const newCandidates = candidates.filter((c) => !existingSet.has(c.videoId));

    // Gate 1 — never resurrect a lead the user deleted.
    const { kept, blocked } = await filterDeletedLeads(newCandidates);

    // Gate 2 — never queue an address that bounced or unsubscribed.
    const suppressed = await filterSuppressed(kept.map((c) => c.email));
    const toInsert = kept.filter((c) => !c.email || !suppressed.has(c.email.trim().toLowerCase()));

    if (toInsert.length > 0) {
      await db.insert(leads).values(
        toInsert.map((c) => ({
          videoUrl: c.videoUrl,
          videoId: c.videoId,
          email: c.email,
          emailSource: c.email ? "imported" : null,
          status: "new",
        }))
      );
    }

    await logActivity(
      `Imported ${toInsert.length} new lead${toInsert.length === 1 ? "" : "s"}` +
        (existingSet.size ? ` · ${existingSet.size} duplicate${existingSet.size === 1 ? "" : "s"} skipped` : "") +
        (blocked.length ? ` · ${blocked.length} previously deleted skipped` : "") +
        (kept.length - toInsert.length ? ` · ${kept.length - toInsert.length} suppressed skipped` : "") +
        (invalid ? ` · ${invalid} invalid line${invalid === 1 ? "" : "s"}` : ""),
      { level: "success", stage: "import" }
    );

    if (toInsert.length > 0) scheduleSheetSync();

    return Response.json({
      imported: toInsert.length,
      duplicates: existingSet.size,
      deletedBlocked: blocked.length,
      suppressed: kept.length - toInsert.length,
      invalid,
    });
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : "Import failed" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const body = await request.json();
    const ids: number[] = Array.isArray(body?.ids) ? body.ids : [];
    if (ids.length === 0) return Response.json({ error: "No ids provided" }, { status: 400 });

    const rows = await db.select().from(leads).where(inArray(leads.id, ids));
    const found = rows.map((r) => r.id);
    if (found.length > 0) {
      // Tombstone every lead first so newer batches can never resurrect them.
      for (const lead of rows) {
        await rememberDeletedLead({
          leadId: lead.id,
          videoId: lead.videoId,
          channelId: lead.channelId,
          channelUrl: lead.channelUrl,
          email: lead.email,
          channelName: lead.channelName,
          reason: "bulk delete",
        });
      }
      invalidateDeletedLeadCache();
      await db.delete(leadVideos).where(inArray(leadVideos.leadId, found));
      await db.delete(leads).where(inArray(leads.id, found));
      scheduleSheetSync();
    }
    await logActivity(`Deleted ${found.length} lead${found.length === 1 ? "" : "s"}`, {
      level: "warn",
      stage: "leads",
    });
    return Response.json({ deleted: found.length });
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : "Delete failed" },
      { status: 500 }
    );
  }
}
