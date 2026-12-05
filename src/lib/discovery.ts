import { db } from "@/db";
import { discoveryRuns, leads } from "@/db/schema";
import { desc, eq, inArray, or, sql } from "drizzle-orm";
import {
  fetchChannelsByIds,
  fetchVideosByIds,
  searchVideoIds,
  type ChannelData,
  type RecentVideo,
  type YouTubeSearchOrder,
} from "./youtube";
import { extractPublicEmail } from "./metrics";
import { filterDeletedLeads } from "./deleted-leads";
import { filterSuppressed } from "./suppression";
import { getSetting, setSetting, SETTING_KEYS } from "./settings";
import { a1Range, fetchSheetValues, parseServiceAccount, parseSpreadsheetId } from "./google-sheets";
import { logActivity } from "./activity";
import { ensureSchema } from "./schema-check";
import { scheduleSheetSync } from "./sheet-sync";

export interface DiscoveryConfig {
  queries: string[];
  rotateSheetKeywords: boolean;
  keywordsPerCategory: number;
  maxLeads: number;
  resultsPerQuery: number;
  publishedWithinDays: number;
  order: YouTubeSearchOrder;
  minSubscribers: number;
  maxSubscribers: number;
  minVideoViews: number;
  maxVideoViews: number;
  minViewSubRatio: number;
  excludeShorts: boolean;
  countries: string[];          // include-list (empty = any)
  excludeCountries: string[];   // exclude-list (checked after include)
  regionCode: string;
  relevanceLanguage: string;
  uniqueChannels: boolean;
  scheduleEnabled: boolean;
}

export const DEFAULT_DISCOVERY_CONFIG: DiscoveryConfig = {
  queries: ["saas founder", "financial coach", "business coach"],
  rotateSheetKeywords: false,
  keywordsPerCategory: 2,
  maxLeads: 50,
  resultsPerQuery: 50,
  publishedWithinDays: 45,
  order: "relevance",
  minSubscribers: 10_000,
  maxSubscribers: 750_000,
  minVideoViews: 1_000,
  maxVideoViews: 0,
  minViewSubRatio: 0.005,
  excludeShorts: true,
  countries: [],
  excludeCountries: [],
  regionCode: "",
  relevanceLanguage: "en",
  uniqueChannels: true,
  scheduleEnabled: false,
};

export interface DiscoverySample {
  leadId: number;
  channelName: string;
  channelUrl: string;
  subscribers: number | null;
  videoTitle: string;
  videoUrl: string;
  videoViews: number;
  country: string | null;
  query: string;
  emailFound: boolean;
}

export interface DiscoveryResult {
  runId: number;
  status: "completed" | "failed";
  searchCalls: number;
  videosScanned: number;
  channelsScanned: number;
  qualified: number;
  imported: number;
  duplicates: number;
  /** Candidates rejected because they match a previously deleted lead. */
  deletedBlocked: number;
  /** Candidates rejected because the contact address is suppressed. */
  suppressedSkipped: number;
  shortsRejected: number;
  filtersRejected: number;
  sample: DiscoverySample[];
  error?: string;
}

function int(v: unknown, fallback: number, min: number, max: number): number {
  const n = parseInt(String(v ?? ""), 10);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
}

function num(v: unknown, fallback: number, min: number, max: number): number {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
}

export function normalizeDiscoveryConfig(raw: unknown): DiscoveryConfig {
  const x = (raw && typeof raw === "object" ? raw : {}) as Partial<DiscoveryConfig>;
  const queries = Array.isArray(x.queries)
    ? x.queries.map((q) => String(q).trim()).filter(Boolean).slice(0, 30)
    : DEFAULT_DISCOVERY_CONFIG.queries;
  const validOrder = ["date", "relevance", "viewCount"].includes(String(x.order))
    ? (x.order as YouTubeSearchOrder)
    : DEFAULT_DISCOVERY_CONFIG.order;
  const countries = Array.isArray(x.countries)
    ? x.countries
        .map((c) => String(c).trim().toUpperCase())
        .filter((c) => /^[A-Z]{2}$/.test(c))
        .slice(0, 30)
    : [];
  const excludeCountries = Array.isArray(x.excludeCountries)
    ? x.excludeCountries
        .map((c) => String(c).trim().toUpperCase())
        .filter((c) => /^[A-Z]{2}$/.test(c))
        .slice(0, 30)
    : [];
  return {
    queries,
    rotateSheetKeywords: x.rotateSheetKeywords === true,
    keywordsPerCategory: int(x.keywordsPerCategory, 2, 1, 10),
    maxLeads: int(x.maxLeads, 50, 1, 500),
    // Max 4 pages/query. This prevents an accidental burn of the Search
    // Queries daily bucket while still allowing broad discovery.
    resultsPerQuery: int(x.resultsPerQuery, 50, 10, 200),
    publishedWithinDays: int(x.publishedWithinDays, 45, 1, 3650),
    order: validOrder,
    minSubscribers: int(x.minSubscribers, 10_000, 0, 2_000_000_000),
    maxSubscribers: int(x.maxSubscribers, 750_000, 0, 2_000_000_000),
    minVideoViews: int(x.minVideoViews, 1_000, 0, 2_000_000_000),
    maxVideoViews: int(x.maxVideoViews, 0, 0, 2_000_000_000),
    minViewSubRatio: num(x.minViewSubRatio, 0.005, 0, 100),
    excludeShorts: x.excludeShorts !== false,
    countries,
    excludeCountries,
    regionCode: /^[A-Za-z]{2}$/.test(String(x.regionCode ?? ""))
      ? String(x.regionCode).toUpperCase()
      : "",
    relevanceLanguage: /^[A-Za-z-]{2,10}$/.test(String(x.relevanceLanguage ?? ""))
      ? String(x.relevanceLanguage)
      : "",
    // Keep a single lead per channel across all sources; older saved false values
    // are normalized to true so scraper imports and discovery cannot diverge.
    uniqueChannels: true,
    scheduleEnabled: x.scheduleEnabled === true,
  };
}

export async function getDiscoveryConfig(): Promise<DiscoveryConfig> {
  const raw = await getSetting(SETTING_KEYS.discoveryConfig);
  if (!raw) return DEFAULT_DISCOVERY_CONFIG;
  try {
    return normalizeDiscoveryConfig(JSON.parse(raw));
  } catch {
    return DEFAULT_DISCOVERY_CONFIG;
  }
}

export async function saveDiscoveryConfig(config: DiscoveryConfig): Promise<void> {
  const normalized = normalizeDiscoveryConfig(config);
  await setSetting(SETTING_KEYS.discoveryConfig, JSON.stringify(normalized));
  await setSetting(
    SETTING_KEYS.discoveryScheduleEnabled,
    normalized.scheduleEnabled ? "true" : "false"
  );
}

function splitKeywordCell(raw: string): string[] {
  const seen = new Set<string>();
  return raw
    .split(/[\n,;|]+/)
    .map((word) => word.replace(/^\s*[-*•]\s*/, "").trim())
    .filter((word) => {
      const key = word.toLocaleLowerCase();
      if (!word || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

interface KeywordRotationState {
  standard: number;
  podcast: number;
}

async function rotateSheetKeywords(config: DiscoveryConfig): Promise<DiscoveryConfig> {
  const [serviceAccountRaw, spreadsheetRaw] = await Promise.all([
    getSetting(SETTING_KEYS.sheetServiceAccount),
    getSetting(SETTING_KEYS.sheetId),
  ]);
  if (!serviceAccountRaw || !spreadsheetRaw) {
    throw new Error("Connect Google Sheets on the Source page before enabling keyword rotation.");
  }

  const table = await fetchSheetValues({
    sa: parseServiceAccount(serviceAccountRaw),
    spreadsheetId: parseSpreadsheetId(spreadsheetRaw),
    tab: a1Range("Keywords", "A1:A2"),
  });
  const row2 = table.rowNumbers.indexOf(2);
  const standard = splitKeywordCell(table.headers[0] ?? "");
  const podcast = splitKeywordCell(row2 >= 0 ? table.rows[row2]?.[0] ?? "" : "");
  if (!standard.length || !podcast.length) {
    throw new Error('The "Keywords" tab needs standard keywords in A1 and podcast keywords in A2. Separate terms with commas or new lines.');
  }

  let state: KeywordRotationState = { standard: 0, podcast: 0 };
  try {
    const raw = await getSetting(SETTING_KEYS.discoveryKeywordRotation);
    const parsed = JSON.parse(raw ?? "{}");
    state = {
      standard: Number.isSafeInteger(parsed?.standard) && parsed.standard >= 0 ? parsed.standard : 0,
      podcast: Number.isSafeInteger(parsed?.podcast) && parsed.podcast >= 0 ? parsed.podcast : 0,
    };
  } catch { /* begin at the first keyword in each category */ }

  const takeNext = (words: string[], startAt: number) => {
    const count = Math.min(config.keywordsPerCategory, words.length);
    const selected = Array.from({ length: count }, (_, i) => words[(startAt + i) % words.length]);
    return { selected, next: (startAt + count) % words.length };
  };
  const standardBatch = takeNext(standard, state.standard % standard.length);
  const podcastBatch = takeNext(podcast, state.podcast % podcast.length);
  await setSetting(SETTING_KEYS.discoveryKeywordRotation, JSON.stringify({
    standard: standardBatch.next,
    podcast: podcastBatch.next,
  }));
  return { ...config, queries: [...standardBatch.selected, ...podcastBatch.selected] };
}

function passesVideo(video: RecentVideo, cfg: DiscoveryConfig): boolean {
  if (cfg.excludeShorts && video.isShort) return false;
  if (video.views < cfg.minVideoViews) return false;
  if (cfg.maxVideoViews > 0 && video.views > cfg.maxVideoViews) return false;
  return true;
}

function passesChannel(channel: ChannelData, video: RecentVideo, cfg: DiscoveryConfig): boolean {
  if (channel.subscribers === null) {
    if (cfg.minSubscribers > 0) return false;
  } else {
    if (channel.subscribers < cfg.minSubscribers) return false;
    if (cfg.maxSubscribers > 0 && channel.subscribers > cfg.maxSubscribers) return false;
    if (
      cfg.minViewSubRatio > 0 &&
      channel.subscribers > 0 &&
      video.views / channel.subscribers < cfg.minViewSubRatio
    )
      return false;
  }
  if (
    cfg.countries.length > 0 &&
    (!channel.country || !cfg.countries.includes(channel.country.toUpperCase()))
  )
    return false;
  // Exclude-list: reject channels from explicitly blocked countries.
  if (
    cfg.excludeCountries.length > 0 &&
    channel.country &&
    cfg.excludeCountries.includes(channel.country.toUpperCase())
  )
    return false;
  return true;
}

/** Better source videos rank first within the same channel. */
function candidateScore(video: RecentVideo): number {
  const ageDays = Math.max(
    0,
    (Date.now() - new Date(video.publishedAt).getTime()) / 86_400_000
  );
  return Math.log10(Math.max(1, video.views)) * 100 - ageDays * 0.4;
}

export async function runDiscovery(
  input: DiscoveryConfig,
  trigger = "manual"
): Promise<DiscoveryResult> {
  await ensureSchema();
  const apiKey = await getSetting(SETTING_KEYS.youtubeApiKey);
  if (!apiKey) throw new Error("YOUTUBE_API_KEY is not configured — add it in Connections.");
  const normalizedConfig = normalizeDiscoveryConfig(input);
  const cfg = normalizedConfig.rotateSheetKeywords
    ? await rotateSheetKeywords(normalizedConfig)
    : normalizedConfig;
  if (cfg.queries.length === 0) throw new Error("Add at least one search query, or enable the Google Sheets keyword bank.");

  const runRows = await db
    .insert(discoveryRuns)
    .values({
      trigger,
      status: "running",
      queries: cfg.queries.join("\n"),
      config: JSON.stringify(cfg),
    })
    .returning({ id: discoveryRuns.id });
  const runId = runRows[0].id;

  const result: DiscoveryResult = {
    runId,
    status: "completed",
    searchCalls: 0,
    videosScanned: 0,
    channelsScanned: 0,
    qualified: 0,
    imported: 0,
    duplicates: 0,
    deletedBlocked: 0,
    suppressedSkipped: 0,
    shortsRejected: 0,
    filtersRejected: 0,
    sample: [],
  };

  try {
    await logActivity(
      `YouTube discovery started — ${cfg.queries.length} quer${
        cfg.queries.length === 1 ? "y" : "ies"
      }, target ${cfg.maxLeads} leads`,
      { level: "info", stage: "discover" }
    );

    // Search each query. Record which query found every video for provenance.
    const videoQuery = new Map<string, Set<string>>();
    for (const query of cfg.queries) {
      let pageToken: string | undefined;
      let collected = 0;
      while (collected < cfg.resultsPerQuery) {
        const take = Math.min(50, cfg.resultsPerQuery - collected);
        const publishedAfter = new Date(
          Date.now() - cfg.publishedWithinDays * 86_400_000
        ).toISOString();
        const page = await searchVideoIds(apiKey, {
          query,
          maxResults: take,
          pageToken,
          publishedAfter,
          order: cfg.order,
          regionCode: cfg.regionCode || undefined,
          relevanceLanguage: cfg.relevanceLanguage || undefined,
        });
        result.searchCalls++;
        for (const id of page.videoIds) {
          const queries = videoQuery.get(id) ?? new Set<string>();
          queries.add(query);
          videoQuery.set(id, queries);
        }
        collected += page.videoIds.length;
        if (!page.nextPageToken || page.videoIds.length === 0) break;
        pageToken = page.nextPageToken;
      }
    }

    const videos = await fetchVideosByIds([...videoQuery.keys()], apiKey);
    const queriesByChannel = new Map<string, Set<string>>();
    for (const video of videos) {
      if (!video.channelId) continue;
      const channelQueries = queriesByChannel.get(video.channelId) ?? new Set<string>();
      for (const query of videoQuery.get(video.videoId) ?? []) channelQueries.add(query);
      queriesByChannel.set(video.channelId, channelQueries);
    }
    result.videosScanned = videos.length;
    result.shortsRejected = cfg.excludeShorts
      ? videos.filter((v) => v.isShort).length
      : 0;

    const videoEligible = videos.filter((v) => passesVideo(v, cfg));
    result.filtersRejected += videos.length - videoEligible.length - result.shortsRejected;

    // Choose the strongest searched video per channel before spending the
    // channels.list lookup and before inserting. One channel = one cold lead.
    const bestByChannel = new Map<string, RecentVideo>();
    for (const video of videoEligible) {
      if (!video.channelId) continue;
      const prev = bestByChannel.get(video.channelId);
      if (!prev || candidateScore(video) > candidateScore(prev)) {
        bestByChannel.set(video.channelId, video);
      }
    }

    const channels = await fetchChannelsByIds(
      [...new Set([...bestByChannel.values()].map((v) => v.channelId!).filter(Boolean))],
      apiKey
    );
    result.channelsScanned = channels.length;
    const channelMap = new Map(channels.map((c) => [c.channelId, c]));

    type Candidate = { video: RecentVideo; channel: ChannelData; query: string };
    const candidates: Candidate[] = [];
    for (const video of bestByChannel.values()) {
      const channel = video.channelId ? channelMap.get(video.channelId) : undefined;
      if (!channel || !passesChannel(channel, video, cfg)) {
        result.filtersRejected++;
        continue;
      }
      candidates.push({
        video,
        channel,
        query: [...(queriesByChannel.get(channel.channelId) ?? [])].join(" | "),
      });
    }

    // Strongest source videos first, then cap at target. The qualified count
    // is before dedupe/cap so the run explains how much opportunity existed.
    candidates.sort((a, b) => candidateScore(b.video) - candidateScore(a.video));
    result.qualified = candidates.length;

    const candidateVideoIds = candidates.map((c) => c.video.videoId);
    const candidateChannelIds = candidates.map((c) => c.channel.channelId);
    const candidateChannelUrls = candidates.flatMap((c) => [
      c.channel.channelUrl,
      `https://www.youtube.com/channel/${c.channel.channelId}`,
    ]);
    const [knownVideos, knownChannels, knownUrls] = await Promise.all([
      candidateVideoIds.length
        ? db
            .select({ videoId: leads.videoId })
            .from(leads)
            .where(inArray(leads.videoId, candidateVideoIds))
        : [],
      candidateChannelIds.length
        ? db
            .select({ channelId: leads.channelId })
            .from(leads)
            .where(inArray(leads.channelId, candidateChannelIds))
        : [],
      candidateChannelUrls.length
        ? db
            .select({ channelUrl: leads.channelUrl })
            .from(leads)
            .where(inArray(leads.channelUrl, candidateChannelUrls))
        : [],
    ]);
    const knownVideoSet = new Set(knownVideos.map((r) => r.videoId).filter(Boolean));
    const knownChannelSet = new Set(knownChannels.map((r) => r.channelId).filter(Boolean));
    const knownUrlSet = new Set(knownUrls.map((r) => r.channelUrl).filter(Boolean));

    const notDuplicate = candidates.filter((c) => {
      const duplicate =
        knownVideoSet.has(c.video.videoId) ||
        knownChannelSet.has(c.channel.channelId) ||
        knownUrlSet.has(c.channel.channelUrl);
      if (duplicate) result.duplicates++;
      return !duplicate;
    });

    // Deleted-lead gate: a channel/video/email the user deleted must not be
    // re-imported by a newer discovery batch.
    const { kept: notDeleted, blocked } = await filterDeletedLeads(
      notDuplicate.map((c) => ({
        ...c,
        videoId: c.video.videoId,
        channelId: c.channel.channelId,
        channelUrl: c.channel.channelUrl,
        email: extractPublicEmail(`${c.channel.description}\n${c.video.description}`),
      }))
    );
    const blockedIds = new Set(blocked.map((b) => b.video.videoId));
    result.deletedBlocked = blocked.length;

    // Suppression gate applies as soon as we know the email (pre-queue drop).
    const fresh = notDeleted
      .filter((c) => !blockedIds.has(c.video.videoId))
      .slice(0, cfg.maxLeads);

    const discoveredEmails = await filterSuppressed(
      fresh.map((c) => extractPublicEmail(`${c.channel.description}\n${c.video.description}`))
    );
    const importable = fresh.filter((c) => {
      const email = extractPublicEmail(`${c.channel.description}\n${c.video.description}`);
      return !email || !discoveredEmails.has(email);
    });
    result.suppressedSkipped = fresh.length - importable.length;

    if (importable.length > 0) {
      for (let i = 0; i < importable.length; i += 100) {
        const chunk = importable.slice(i, i + 100);
        const inserted = await db.transaction(async (tx) => {
          // Use the same lock as manual scraper imports so Discovery and imports
          // cannot both pass a stale channel/email duplicate check concurrently.
          await tx.execute(sql`select pg_advisory_xact_lock(48392017)`);
          const emails = chunk
            .map(({ channel, video }) => extractPublicEmail(`${channel.description}\n${video.description}`))
            .filter((email): email is string => Boolean(email))
            .map((email) => email.toLowerCase());
          const existing = await tx
            .select({ channelId: leads.channelId, videoId: leads.videoId, email: leads.email })
            .from(leads)
            .where(or(
              inArray(leads.channelId, chunk.map((c) => c.channel.channelId)),
              inArray(leads.videoId, chunk.map((c) => c.video.videoId)),
              ...(emails.length ? [inArray(sql`lower(${leads.email})`, emails)] : [])
            ));
          const knownChannels = new Set(existing.map((r) => r.channelId).filter(Boolean));
          const knownVideos = new Set(existing.map((r) => r.videoId).filter(Boolean));
          const knownEmails = new Set(existing.map((r) => r.email?.trim().toLowerCase()).filter(Boolean));
          const claimedEmails = new Set(knownEmails);
          const insertable = chunk.filter(({ video, channel }) => {
            const email = extractPublicEmail(`${channel.description}\n${video.description}`)?.toLowerCase();
            const duplicate = knownChannels.has(channel.channelId) ||
              knownVideos.has(video.videoId) ||
              Boolean(email && claimedEmails.has(email));
            if (duplicate) result.duplicates++;
            else if (email) claimedEmails.add(email);
            return !duplicate;
          });
          const rows = insertable.length
            ? await tx.insert(leads).values(
                insertable.map(({ video, channel, query }) => {
                  const email = extractPublicEmail(`${channel.description}\n${video.description}`);
                  return {
                    videoUrl: video.url,
                    videoId: video.videoId,
                    channelId: channel.channelId,
                    channelUrl: channel.channelUrl,
                    channelName: channel.name,
                    channelThumbnail: channel.thumbnail,
                    channelDescription: channel.description.slice(0, 4000),
                    channelPublishedAt: channel.publishedAt,
                    channelCountry: channel.country,
                    subscribers: channel.subscribers,
                    totalViews: channel.totalViews,
                    videoCount: channel.videoCount,
                    email,
                    emailSource: email ? "description" : null,
                    sourceBatch: `youtube-search:${query}`,
                    sourceVideoTitle: video.title,
                    sourceVideoViews: video.views,
                    topVideoTitle: video.title,
                    topVideoViews: video.views,
                    performanceSummary:
                      `Discovered via YouTube search "${query}" · qualifying video ` +
                      `"${video.title}" · ${video.views} views · ${video.likes} likes · ` +
                      `${video.comments} comments`,
                    status: "new",
                  };
                })
              ).onConflictDoNothing().returning({
                id: leads.id,
                videoId: leads.videoId,
                channelName: leads.channelName,
              })
            : [];
          result.duplicates += insertable.length - rows.length;
          return rows;
        });

        if (inserted.length > 0) scheduleSheetSync();

        const byVideo = new Map(chunk.map((c) => [c.video.videoId, c]));
        for (const row of inserted) {
          const c = row.videoId ? byVideo.get(row.videoId) : undefined;
          if (!c) continue;
          const emailFound = Boolean(
            extractPublicEmail(`${c.channel.description}\n${c.video.description}`)
          );
          result.sample.push({
            leadId: row.id,
            channelName: c.channel.name,
            channelUrl: c.channel.channelUrl,
            subscribers: c.channel.subscribers,
            videoTitle: c.video.title,
            videoUrl: c.video.url,
            videoViews: c.video.views,
            country: c.channel.country,
            query: c.query,
            emailFound,
          });
        }
        result.imported += inserted.length;
      }
    }

    result.sample = result.sample.slice(0, 20);
    await db
      .update(discoveryRuns)
      .set({
        status: "completed",
        searchCalls: result.searchCalls,
        videosScanned: result.videosScanned,
        channelsScanned: result.channelsScanned,
        qualified: result.qualified,
        imported: result.imported,
        duplicates: result.duplicates,
        shortsRejected: result.shortsRejected,
        filtersRejected: result.filtersRejected,
        sample: JSON.stringify(result.sample),
        completedAt: new Date(),
      })
      .where(eq(discoveryRuns.id, runId));

    await logActivity(
      `Discovery complete — ${result.imported} new leads from ${result.videosScanned} videos · ` +
        `${result.shortsRejected} Shorts rejected · ${result.duplicates} duplicates` +
        (result.deletedBlocked ? ` · ${result.deletedBlocked} previously deleted` : "") +
        (result.suppressedSkipped ? ` · ${result.suppressedSkipped} suppressed` : ""),
      { level: result.imported > 0 ? "success" : "warn", stage: "discover" }
    );
    return result;
  } catch (e) {
    result.status = "failed";
    result.error = e instanceof Error ? e.message : "Discovery failed";
    await db
      .update(discoveryRuns)
      .set({
        status: "failed",
        searchCalls: result.searchCalls,
        videosScanned: result.videosScanned,
        channelsScanned: result.channelsScanned,
        error: result.error,
        completedAt: new Date(),
      })
      .where(eq(discoveryRuns.id, runId));
    await logActivity(`Discovery failed: ${result.error}`, {
      level: "error",
      stage: "discover",
    });
    return result;
  }
}

export async function getDiscoveryRuns(limit = 20) {
  await ensureSchema();
  return db
    .select()
    .from(discoveryRuns)
    .orderBy(desc(discoveryRuns.id))
    .limit(Math.min(100, Math.max(1, limit)));
}
