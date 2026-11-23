// Tombstones for deleted leads.
//
// The requirement: "no leads from newer batches may match previously deleted
// leads". Every delete path writes a tombstone row here (video id, channel id,
// canonical channel URL, email) and every insert path — manual import, sheet
// sync, native discovery — consults this gate first.

import { db } from "@/db";
import { deletedLeads, leadVideos, leads } from "@/db/schema";
import { and, eq, isNull, sql } from "drizzle-orm";

export interface DeletedGateCandidate {
  videoId?: string | null;
  channelId?: string | null;
  channelUrl?: string | null;
  email?: string | null;
}

/**
 * Records a tombstone. Called from the DELETE handlers BEFORE the lead row is
 * removed; it is best-effort and never blocks a delete.
 */
export async function rememberDeletedLead(params: {
  leadId: number;
  videoId?: string | null;
  channelId?: string | null;
  channelUrl?: string | null;
  email?: string | null;
  channelName?: string | null;
  reason?: string;
  snapshot?: { lead: unknown; videos: unknown[] };
}): Promise<number | null> {
  try {
    const [archived] = await db.insert(deletedLeads).values({
      leadId: params.leadId,
      videoId: params.videoId ?? null,
      channelId: params.channelId ?? null,
      channelUrl: params.channelUrl ?? null,
      email: params.email ? params.email.trim().toLowerCase() : null,
      channelName: params.channelName ?? null,
      reason: params.reason ?? "manual delete",
      snapshot: params.snapshot ? JSON.stringify(params.snapshot) : null,
    }).returning({ id: deletedLeads.id });
    return archived?.id ?? null;
  } catch (e) {
    console.error("rememberDeletedLead failed", e);
    // If a full snapshot was requested, do not continue into a destructive
    // delete without it. Legacy tombstones remain best-effort for compatibility.
    if (params.snapshot) throw e;
    return null;
  }
}

export interface DeletedGateResult {
  blocked: boolean;
  reason?: string;
}

let cache: { at: number; videoIds: Set<string>; channelIds: Set<string>; urls: Set<string>; emails: Set<string> } | null =
  null;
const CACHE_MS = 30_000;

async function loadTombstones() {
  if (cache && Date.now() - cache.at < CACHE_MS) return cache;
  const rows = await db
    .select({
      videoId: deletedLeads.videoId,
      channelId: deletedLeads.channelId,
      channelUrl: deletedLeads.channelUrl,
      email: deletedLeads.email,
    })
    .from(deletedLeads)
    .where(isNull(deletedLeads.restoredAt))
    .limit(20_000);

  const videoIds = new Set<string>();
  const channelIds = new Set<string>();
  const urls = new Set<string>();
  const emails = new Set<string>();
  for (const r of rows) {
    if (r.videoId) videoIds.add(r.videoId);
    if (r.channelId) channelIds.add(r.channelId);
    if (r.channelUrl) urls.add(canonicalChannelUrl(r.channelUrl));
    if (r.email) emails.add(r.email.toLowerCase());
  }
  cache = { at: Date.now(), videoIds, channelIds, urls, emails };
  return cache;
}

function canonicalChannelUrl(raw: string): string {
  const s = raw.trim().replace(/\/+$/, "").toLowerCase();
  return s.replace("http://", "https://");
}

/**
 * True when the candidate matches a previously deleted lead. Called before any
 * insert. Errors fail open (an unreachable tombstone table must not stall the
 * whole import), but are logged.
 */
export async function matchesDeletedLead(c: DeletedGateCandidate): Promise<DeletedGateResult> {
  try {
    const t = await loadTombstones();
    if (c.videoId && t.videoIds.has(c.videoId)) {
      return { blocked: true, reason: `video ${c.videoId} was previously deleted` };
    }
    if (c.channelId && t.channelIds.has(c.channelId)) {
      return { blocked: true, reason: `channel ${c.channelId} was previously deleted` };
    }
    if (c.channelUrl && t.urls.has(canonicalChannelUrl(c.channelUrl))) {
      return { blocked: true, reason: "channel URL was previously deleted" };
    }
    if (c.email && t.emails.has(c.email.trim().toLowerCase())) {
      return { blocked: true, reason: "email belongs to a previously deleted lead" };
    }
    return { blocked: false };
  } catch (e) {
    console.error("matchesDeletedLead failed (failing open)", e);
    return { blocked: false };
  }
}

/** Filters candidates in one pass (bulk imports). */
export async function filterDeletedLeads<T extends DeletedGateCandidate>(
  candidates: T[]
): Promise<{ kept: T[]; blocked: T[] }> {
  try {
    const t = await loadTombstones();
    const kept: T[] = [];
    const blocked: T[] = [];
    for (const c of candidates) {
      const hit =
        (c.videoId && t.videoIds.has(c.videoId)) ||
        (c.channelId && t.channelIds.has(c.channelId)) ||
        (c.channelUrl && t.urls.has(canonicalChannelUrl(c.channelUrl))) ||
        (c.email && t.emails.has(c.email.trim().toLowerCase()));
      if (hit) blocked.push(c);
      else kept.push(c);
    }
    return { kept, blocked };
  } catch (e) {
    console.error("filterDeletedLeads failed (failing open)", e);
    return { kept: candidates, blocked: [] };
  }
}

/** Invalidates the in-process tombstone cache (called after a delete). */
export function invalidateDeletedLeadCache(): void {
  cache = null;
}

/** Paginated list for the Suppression / hygiene screen. */
export async function listDeletedLeads(limit = 300) {
  try {
    return await db
      .select()
      .from(deletedLeads)
      .orderBy(sql`${deletedLeads.deletedAt} desc`)
      .limit(limit);
  } catch {
    return [];
  }
}

/**
 * Restores the archived lead. Newer deletes have a complete row/video snapshot;
 * older tombstones can only be reconstructed from their saved identity fields.
 */
export async function restoreDeletedLead(id: number): Promise<{ leadId: number; fullSnapshot: boolean }> {
  const restored = await db.transaction(async (tx) => {
    const [archive] = await tx
      .select()
      .from(deletedLeads)
      .where(and(eq(deletedLeads.id, id), isNull(deletedLeads.restoredAt)))
      .limit(1);
    if (!archive) throw new Error("This deletion is no longer available to restore.");

    let savedLead: Record<string, unknown> | null = null;
    let savedVideos: Array<Record<string, unknown>> = [];
    if (archive.snapshot) {
      try {
        const parsed = JSON.parse(archive.snapshot) as { lead?: unknown; videos?: unknown };
        if (parsed.lead && typeof parsed.lead === "object" && !Array.isArray(parsed.lead)) {
          savedLead = parsed.lead as Record<string, unknown>;
          if (Array.isArray(parsed.videos)) {
            savedVideos = parsed.videos.filter(
              (video): video is Record<string, unknown> => !!video && typeof video === "object" && !Array.isArray(video)
            );
          }
        }
      } catch {
        // Fall through to legacy reconstruction below.
      }
    }

    const fullSnapshot = Boolean(savedLead);
    const videoUrl = archive.channelUrl ??
      (archive.videoId ? `https://www.youtube.com/watch?v=${archive.videoId}` :
        archive.channelId ? `https://www.youtube.com/channel/${archive.channelId}` : null);
    if (!savedLead && !videoUrl) {
      throw new Error("This older deletion has no saved channel or video URL and cannot be restored automatically.");
    }

    const leadRow: Record<string, unknown> = savedLead
      ? { ...savedLead }
      : {
          ...(archive.leadId ? { id: archive.leadId } : {}),
          videoUrl: videoUrl!,
          videoId: archive.videoId,
          channelId: archive.channelId,
          channelUrl: archive.channelUrl,
          channelName: archive.channelName,
          email: archive.email,
          emailSource: archive.email ? "imported" : null,
          status: "new",
          approved: false,
        };

    for (const field of [
      "openedAt", "clickedAt", "repliedAt", "bouncedAt", "unsubscribedAt",
      "nextStepAt", "sentAt", "lastFollowupAt", "createdAt", "updatedAt",
    ]) {
      const value = leadRow[field];
      if (typeof value === "string") {
        const parsedDate = new Date(value);
        leadRow[field] = Number.isNaN(parsedDate.getTime()) ? null : parsedDate;
      }
    }

    const [inserted] = await tx
      .insert(leads)
      .values(leadRow as typeof leads.$inferInsert)
      .returning({ id: leads.id });

    if (savedVideos.length) {
      await tx.insert(leadVideos).values(savedVideos.map((video) => {
        const { id: _oldId, leadId: _oldLeadId, ...fields } = video;
        return { ...fields, leadId: inserted.id } as typeof leadVideos.$inferInsert;
      }));
    }

    await tx.update(deletedLeads).set({ restoredAt: new Date() }).where(eq(deletedLeads.id, id));
    return { leadId: inserted.id, fullSnapshot };
  });

  invalidateDeletedLeadCache();
  return restored;
}
