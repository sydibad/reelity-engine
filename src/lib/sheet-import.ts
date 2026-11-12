import { db } from "@/db";
import { leads, leadVideos } from "@/db/schema";
import { inArray } from "drizzle-orm";
import {
  fetchSheetValues,
  findColumn,
  parseServiceAccount,
  parseSpreadsheetId,
  type SheetTable,
} from "./google-sheets";
import { parseDurationSec, parseVideoId } from "./youtube";
import { getSetting, SETTING_KEYS } from "./settings";
import { logActivity } from "./activity";
import { filterDeletedLeads } from "./deleted-leads";
import { filterSuppressed } from "./suppression";
import { verifyEmail } from "./hunter";

// Column aliases — tolerant of header renames and column reordering.
const COL = {
  videoUrl: ["Video URL", "VideoURL", "Video Link", "URL", "Video"],
  videoTitle: ["Video Title", "Title", "Video Name"],
  videoViews: ["Video Views", "Views", "View Count"],
  videoLikes: ["Video Likes", "Likes", "Like Count"],
  videoComments: ["Video Comments", "Comments", "Comment Count"],
  publishedDate: ["Published Date", "Published", "Publish Date", "Video Published At"],
  duration: ["Duration", "Video Duration"],
  channelUrl: ["Channel URL", "ChannelURL", "Channel Link"],
  channelName: ["Channel Name", "Channel", "Creator", "Creator Name"],
  subscribers: ["Subscribers", "Subs", "Subscriber Count"],
  totalChannelViews: ["Total Channel Views", "Channel Views", "Total Views"],
  videoCount: ["Video Count", "Channel Video Count", "Videos"],
  country: ["Country", "Channel Country"],
  email1: ["Email 1", "Email1", "Email", "Contact Email", "Business Email"],
  email2: ["Email 2", "Email2", "Alt Email"],
  email3: ["Email 3", "Email3"],
  batch: ["Batch #", "Batch", "Batch Number", "Batch Name"],
};

const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

export interface SheetImportResult {
  scannedRows: number;
  imported: number;
  duplicates: number;
  /** Rows matching a previously deleted lead (gate). */
  deletedBlocked: number;
  /** Rows dropped because the address is suppressed. */
  suppressedSkipped: number;
  /** Rows dropped after Hunter verification. */
  hunterRejected: number;
  skippedNoUrl: number;
  withEmail: number;
  reusedSheetResearch: number;
  youtubeEnrichment: boolean;
  headers: string[];
  mapping: Record<string, string | null>;
  sampleChannels: string[];
}

function cell(row: string[], idx: number): string {
  if (idx < 0) return "";
  return (row[idx] ?? "").toString().trim();
}

function parseCount(raw: string): number | null {
  if (!raw) return null;
  const cleaned = raw.toLowerCase().replace(/[,\s]/g, "");
  const m = cleaned.match(/^(-?[\d.]+)([kmb])?$/);
  if (!m) return null;
  const base = Number(m[1]);
  if (!Number.isFinite(base)) return null;
  const mult = m[2] === "k" ? 1e3 : m[2] === "m" ? 1e6 : m[2] === "b" ? 1e9 : 1;
  return Math.round(base * mult);
}

function parseSheetDate(raw: string): string {
  if (!raw) return "";
  // Google Sheets date serial (days since 1899-12-30), returned by
  // UNFORMATTED_VALUE when the cell is a real date.
  if (/^\d+(?:\.\d+)?$/.test(raw)) {
    const serial = Number(raw);
    if (serial > 20_000 && serial < 100_000) {
      return new Date(Date.UTC(1899, 11, 30) + serial * 86_400_000).toISOString();
    }
  }
  const d = new Date(raw);
  return Number.isNaN(d.getTime()) ? raw : d.toISOString();
}

function parseDuration(raw: string): number {
  if (!raw) return 0;
  if (/^PT/i.test(raw)) return parseDurationSec(raw.toUpperCase());
  if (/^\d+(?:\.\d+)?$/.test(raw)) {
    const n = Number(raw);
    // A Sheets time/duration cell can arrive as a fraction of a day.
    return n < 1 ? Math.round(n * 86_400) : Math.round(n);
  }
  const parts = raw.split(":").map((p) => parseInt(p, 10));
  if (parts.every(Number.isFinite)) {
    if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
    if (parts.length === 2) return parts[0] * 60 + parts[1];
  }
  return 0;
}

function pickEmail(row: string[], idxs: number[]): string | null {
  for (const idx of idxs) {
    const v = cell(row, idx).toLowerCase();
    if (v && EMAIL_RE.test(v)) return v;
  }
  return null;
}

/** Loads the configured service account + spreadsheet, returning the raw table. */
export async function loadConfiguredSheet(): Promise<SheetTable> {
  const saRaw = await getSetting(SETTING_KEYS.sheetServiceAccount);
  if (!saRaw) throw new Error("No Google service account JSON saved — add it in Lead Source.");
  const sheetRef = await getSetting(SETTING_KEYS.sheetId);
  if (!sheetRef) throw new Error("No spreadsheet URL/ID saved — add it in Lead Source.");
  const tab = await getSetting(SETTING_KEYS.sheetTab);

  const sa = parseServiceAccount(saRaw);
  const spreadsheetId = parseSpreadsheetId(sheetRef);
  return fetchSheetValues({ sa, spreadsheetId, tab });
}

/**
 * Pulls every row and inserts only new video IDs. In the default mode, all
 * research already present in the sheet is reused and the lead moves directly
 * to Gemini. YouTube is called only when optional enrichment is enabled or
 * the row lacks a channel name.
 */
export async function importFromSheet(): Promise<SheetImportResult> {
  const [table, enrichSetting, ytKey] = await Promise.all([
    loadConfiguredSheet(),
    getSetting(SETTING_KEYS.sheetEnrichYoutube),
    getSetting(SETTING_KEYS.youtubeApiKey),
  ]);
  // Enrichment is the default (set to "false" to go reuse-only). Without a
  // YouTube key configured it degrades gracefully to reuse mode.
  const youtubeEnrichment = enrichSetting !== "false" && Boolean(ytKey);

  if (table.headers.length === 0) {
    throw new Error("The sheet appears to be empty — no header row found.");
  }

  const idx = {
    videoUrl: findColumn(table.headers, COL.videoUrl),
    videoTitle: findColumn(table.headers, COL.videoTitle),
    videoViews: findColumn(table.headers, COL.videoViews),
    videoLikes: findColumn(table.headers, COL.videoLikes),
    videoComments: findColumn(table.headers, COL.videoComments),
    publishedDate: findColumn(table.headers, COL.publishedDate),
    duration: findColumn(table.headers, COL.duration),
    channelUrl: findColumn(table.headers, COL.channelUrl),
    channelName: findColumn(table.headers, COL.channelName),
    subscribers: findColumn(table.headers, COL.subscribers),
    totalChannelViews: findColumn(table.headers, COL.totalChannelViews),
    videoCount: findColumn(table.headers, COL.videoCount),
    country: findColumn(table.headers, COL.country),
    email1: findColumn(table.headers, COL.email1),
    email2: findColumn(table.headers, COL.email2),
    email3: findColumn(table.headers, COL.email3),
    batch: findColumn(table.headers, COL.batch),
  };

  if (idx.videoUrl === -1) {
    throw new Error(
      `No "Video URL" column found. Headers detected: ${table.headers.slice(0, 12).join(", ")}`
    );
  }

  const header = (i: number) => (i >= 0 ? table.headers[i] : null);
  const mapping: Record<string, string | null> = {
    "Video URL": header(idx.videoUrl),
    "Video Title": header(idx.videoTitle),
    "Video Views": header(idx.videoViews),
    "Video Likes": header(idx.videoLikes),
    "Video Comments": header(idx.videoComments),
    "Published Date": header(idx.publishedDate),
    Duration: header(idx.duration),
    "Channel Name": header(idx.channelName),
    "Channel URL": header(idx.channelUrl),
    Subscribers: header(idx.subscribers),
    "Total Channel Views": header(idx.totalChannelViews),
    "Video Count": header(idx.videoCount),
    Country: header(idx.country),
    Email:
      [idx.email1, idx.email2, idx.email3]
        .filter((i) => i >= 0)
        .map((i) => table.headers[i])
        .join(" → ") || null,
  };

  type Candidate = {
    videoUrl: string;
    videoId: string;
    videoTitle: string;
    videoViews: number;
    videoLikes: number;
    videoComments: number;
    publishedAt: string;
    durationSec: number;
    email: string | null;
    channelName: string | null;
    channelUrl: string | null;
    subscribers: number | null;
    totalViews: number | null;
    videoCount: number | null;
    country: string | null;
    sheetRow: number;
    batch: string | null;
    canReuseResearch: boolean;
  };

  const seen = new Set<string>();
  const candidates: Candidate[] = [];
  let skippedNoUrl = 0;

  table.rows.forEach((row, i) => {
    const rawUrl = cell(row, idx.videoUrl);
    const videoId = rawUrl ? parseVideoId(rawUrl) : null;
    if (!videoId) {
      if (rawUrl) skippedNoUrl++;
      return;
    }
    if (seen.has(videoId)) return;
    seen.add(videoId);

    const channelName = cell(row, idx.channelName) || null;
    candidates.push({
      videoUrl: rawUrl.startsWith("http") ? rawUrl : `https://www.youtube.com/watch?v=${videoId}`,
      videoId,
      videoTitle: cell(row, idx.videoTitle) || "Qualifying source video",
      videoViews: parseCount(cell(row, idx.videoViews)) ?? 0,
      videoLikes: parseCount(cell(row, idx.videoLikes)) ?? 0,
      videoComments: parseCount(cell(row, idx.videoComments)) ?? 0,
      publishedAt: parseSheetDate(cell(row, idx.publishedDate)),
      durationSec: parseDuration(cell(row, idx.duration)),
      email: pickEmail(row, [idx.email1, idx.email2, idx.email3]),
      channelName,
      channelUrl: cell(row, idx.channelUrl) || null,
      subscribers: parseCount(cell(row, idx.subscribers)),
      totalViews: parseCount(cell(row, idx.totalChannelViews)),
      videoCount: parseCount(cell(row, idx.videoCount)),
      country: cell(row, idx.country) || null,
      sheetRow: table.rowNumbers[i],
      batch: cell(row, idx.batch) || null,
      canReuseResearch: Boolean(channelName),
    });
  });

  const emptyResult: SheetImportResult = {
    scannedRows: table.rows.length,
    imported: 0,
    duplicates: 0,
    deletedBlocked: 0,
    suppressedSkipped: 0,
    hunterRejected: 0,
    skippedNoUrl,
    withEmail: 0,
    reusedSheetResearch: 0,
    youtubeEnrichment,
    headers: table.headers,
    mapping,
    sampleChannels: [] as string[],
  };
  if (candidates.length === 0) return emptyResult;

  // Dedupe against what we already have (chunked to keep the query sane).
  const existing = new Set<string>();
  const ids = candidates.map((c) => c.videoId);
  for (let i = 0; i < ids.length; i += 500) {
    const rows = await db
      .select({ videoId: leads.videoId })
      .from(leads)
      .where(inArray(leads.videoId, ids.slice(i, i + 500)));
    for (const r of rows) if (r.videoId) existing.add(r.videoId);
  }

  const newRows = candidates.filter((c) => !existing.has(c.videoId));

  // Gate — rows matching a previously deleted lead never come back.
  const { kept: notDeleted, blocked } = await filterDeletedLeads(newRows);

  // Gate — suppressed addresses (bounce/unsubscribe) are dropped at import.
  const suppressed = await filterSuppressed(notDeleted.map((c) => c.email));
  const fresh = notDeleted.filter(
    (c) => !c.email || !suppressed.has(c.email.trim().toLowerCase())
  );

  // Optional Hunter pre-check: verify sheet emails BEFORE they can reach the
  // send queue. Only runs when a Hunter key exists; undeliverable rows are
  // dropped, risky rows are kept but flagged via performanceSummary.
  const riskyEmails = new Set<string>();
  if (fresh.length > 0 && (await getSetting(SETTING_KEYS.hunterApiKey))) {
    for (const c of fresh.slice(0, 25)) {
      if (!c.email) continue;
      try {
        const v = await verifyEmail(c.email);
        if (!v) continue;
        if (v.verdict === "undeliverable") {
          riskyEmails.add(c.email.toLowerCase());
        }
      } catch {
        // Hunter hiccup must not break the import.
      }
    }
  }
  const verifiedFresh = fresh.filter(
    (c) => !c.email || !riskyEmails.has(c.email.toLowerCase())
  );
  const hunterRejected = fresh.length - verifiedFresh.length;

  const byVideoId = new Map(verifiedFresh.map((c) => [c.videoId, c]));
  let reusedSheetResearch = 0;

  for (let i = 0; i < verifiedFresh.length; i += 200) {
    const chunk = verifiedFresh.slice(i, i + 200);
    const inserted = await db
      .insert(leads)
      .values(
        chunk.map((c) => {
          const reuse = !youtubeEnrichment && c.canReuseResearch;
          if (reuse) reusedSheetResearch++;
          return {
            videoUrl: c.videoUrl,
            videoId: c.videoId,
            email: c.email,
            emailSource: c.email ? "sheet" : null,
            channelName: c.channelName,
            channelUrl: c.channelUrl,
            channelCountry: c.country,
            subscribers: c.subscribers,
            totalViews: c.totalViews,
            videoCount: c.videoCount,
            topVideoTitle: c.videoTitle,
            topVideoViews: c.videoViews,
            performanceSummary:
              `Imported from lead generator · qualifying video "${c.videoTitle}" · ` +
              `${c.videoViews} views · ${c.videoLikes} likes · ${c.videoComments} comments`,
            sourceRow: c.sheetRow,
            sourceBatch: c.batch,
            sourceVideoTitle: c.videoTitle,
            sourceVideoViews: c.videoViews,
            // Reuse mode jumps straight to Gemini. Enrichment mode queues the
            // YouTube API for the latest 20 videos before Gemini.
            status: reuse ? "researched" : "new",
          };
        })
      )
      .onConflictDoNothing()
      .returning({ id: leads.id, videoId: leads.videoId });

    const sourceVideos = inserted.flatMap((r) => {
      const c = r.videoId ? byVideoId.get(r.videoId) : undefined;
      if (!c) return [];
      return [
        {
          leadId: r.id,
          videoId: c.videoId,
          title: c.videoTitle,
          url: c.videoUrl,
          publishedAt: c.publishedAt,
          views: c.videoViews,
          likes: c.videoLikes,
          comments: c.videoComments,
          durationSec: c.durationSec,
          thumbnail: null,
          isShort: c.durationSec > 0 && c.durationSec <= 60,
        },
      ];
    });
    if (sourceVideos.length > 0) await db.insert(leadVideos).values(sourceVideos);
  }

  const withEmail = verifiedFresh.filter((c) => c.email).length;
  return {
    ...emptyResult,
    imported: verifiedFresh.length,
    duplicates: candidates.length - verifiedFresh.length,
    deletedBlocked: blocked.length,
    suppressedSkipped: notDeleted.length - fresh.length,
    hunterRejected,
    withEmail,
    reusedSheetResearch,
    sampleChannels: verifiedFresh.slice(0, 5).map((c) => c.channelName ?? c.videoId),
  };
}

/** Import + log, used by both the manual button and the scheduler. */
export async function importFromSheetAndLog(source: string): Promise<SheetImportResult> {
  const result = await importFromSheet();
  await logActivity(
    `Sheet sync (${source}): ${result.imported} new lead${result.imported === 1 ? "" : "s"} · ` +
      `${result.duplicates} already known · ${result.withEmail} with email · ` +
      `${result.reusedSheetResearch} reused sheet research (0 YouTube units)` +
      (result.deletedBlocked ? ` · ${result.deletedBlocked} previously deleted skipped` : "") +
      (result.suppressedSkipped ? ` · ${result.suppressedSkipped} suppressed skipped` : "") +
      (result.hunterRejected ? ` · ${result.hunterRejected} failed Hunter verification` : ""),
    { level: result.imported > 0 ? "success" : "info", stage: "sheet" }
  );
  return result;
}
