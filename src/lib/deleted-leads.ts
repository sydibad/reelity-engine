// Tombstones for deleted leads.
//
// The requirement: "no leads from newer batches may match previously deleted
// leads". Every delete path writes a tombstone row here (video id, channel id,
// canonical channel URL, email) and every insert path — manual import, sheet
// sync, native discovery — consults this gate first.

import { db } from "@/db";
import { deletedLeads } from "@/db/schema";
import { eq, sql } from "drizzle-orm";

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
}): Promise<void> {
  try {
    await db.insert(deletedLeads).values({
      leadId: params.leadId,
      videoId: params.videoId ?? null,
      channelId: params.channelId ?? null,
      channelUrl: params.channelUrl ?? null,
      email: params.email ? params.email.trim().toLowerCase() : null,
      channelName: params.channelName ?? null,
      reason: params.reason ?? "manual delete",
    });
  } catch (e) {
    console.error("rememberDeletedLead failed", e);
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

/** Restores a tombstoned lead so a future batch may re-import it. */
export async function forgetDeletedLead(id: number): Promise<void> {
  await db.delete(deletedLeads).where(eq(deletedLeads.id, id));
  invalidateDeletedLeadCache();
}
