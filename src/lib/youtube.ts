// YouTube Data API v3 client — pure REST, no SDK.
// Quota cost per lead ≈ 4 units (videos.list 1, channels.list 1,
// playlistItems.list 1, videos.list batch 1) ⇒ ~2,500 leads/day on the
// default 10,000-unit quota.

const YT_BASE = "https://www.googleapis.com/youtube/v3";

export function parseVideoId(url: string): string | null {
  if (!url) return null;
  const u = url.trim();
  // Bare 11-char id
  if (/^[\w-]{11}$/.test(u)) return u;
  const patterns = [
    /[?&]v=([\w-]{11})/, // watch?v=
    /youtu\.be\/([\w-]{11})/,
    /youtube\.com\/shorts\/([\w-]{11})/,
    /youtube\.com\/embed\/([\w-]{11})/,
    /youtube\.com\/live\/([\w-]{11})/,
  ];
  for (const p of patterns) {
    const m = u.match(p);
    if (m) return m[1];
  }
  return null;
}

export function parseDurationSec(iso: string | undefined): number {
  if (!iso) return 0;
  const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!m) return 0;
  return (
    parseInt(m[1] ?? "0", 10) * 3600 +
    parseInt(m[2] ?? "0", 10) * 60 +
    parseInt(m[3] ?? "0", 10)
  );
}

async function ytGet<T>(path: string, params: Record<string, string>, apiKey: string): Promise<T> {
  const qs = new URLSearchParams({ ...params, key: apiKey });
  const res = await fetch(`${YT_BASE}/${path}?${qs.toString()}`, {
    cache: "no-store",
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const reason =
      body?.error?.errors?.[0]?.reason ?? body?.error?.message ?? `HTTP ${res.status}`;
    if (String(reason).toLowerCase().includes("quota")) {
      throw new Error("YouTube API daily quota exceeded — try again tomorrow or raise the quota.");
    }
    if (res.status === 400 || res.status === 403) {
      throw new Error(`YouTube API rejected the request (${reason}). Check your API key and that "YouTube Data API v3" is enabled.`);
    }
    throw new Error(`YouTube API error: ${reason}`);
  }
  return body as T;
}

interface YtVideoListResponse {
  items?: Array<{
    id: string;
    snippet?: {
      title?: string;
      channelId?: string;
      channelTitle?: string;
      publishedAt?: string;
      description?: string;
      thumbnails?: Record<string, { url?: string }>;
    };
    statistics?: { viewCount?: string; likeCount?: string; commentCount?: string };
    contentDetails?: { duration?: string };
  }>;
}

export interface VideoSeed {
  videoId: string;
  title: string;
  channelId: string;
  channelTitle: string;
}

export async function fetchVideoSeed(videoId: string, apiKey: string): Promise<VideoSeed> {
  const data = await ytGet<YtVideoListResponse>(
    "videos",
    { part: "snippet", id: videoId },
    apiKey
  );
  const v = data.items?.[0];
  if (!v) throw new Error("Video not found — it may be private or deleted.");
  return {
    videoId: v.id,
    title: v.snippet?.title ?? "",
    channelId: v.snippet?.channelId ?? "",
    channelTitle: v.snippet?.channelTitle ?? "",
  };
}

export interface ChannelData {
  channelId: string;
  name: string;
  customUrl: string | null;
  channelUrl: string;
  description: string;
  thumbnail: string | null;
  publishedAt: string | null;
  country: string | null;
  subscribers: number | null;
  totalViews: number;
  videoCount: number;
  uploadsPlaylistId: string | null;
}

interface YtChannelListResponse {
  items?: Array<{
    id: string;
    snippet?: {
      title?: string;
      description?: string;
      customUrl?: string;
      publishedAt?: string;
      country?: string;
      thumbnails?: Record<string, { url?: string }>;
    };
    statistics?: { subscriberCount?: string; viewCount?: string; videoCount?: string };
    contentDetails?: { relatedPlaylists?: { uploads?: string } };
  }>;
}

function mapChannel(c: NonNullable<YtChannelListResponse["items"]>[number]): ChannelData {
  const customUrl = c.snippet?.customUrl ?? null;
  return {
    channelId: c.id,
    name: c.snippet?.title ?? "Unknown channel",
    customUrl,
    // The ID URL is stable even when scrapers use different custom/handle URLs.
    channelUrl: `https://www.youtube.com/channel/${c.id}`,
    description: c.snippet?.description ?? "",
    thumbnail:
      c.snippet?.thumbnails?.medium?.url ?? c.snippet?.thumbnails?.default?.url ?? null,
    publishedAt: c.snippet?.publishedAt ?? null,
    country: c.snippet?.country ?? null,
    subscribers: c.statistics?.subscriberCount
      ? parseInt(c.statistics.subscriberCount, 10)
      : null,
    totalViews: parseInt(c.statistics?.viewCount ?? "0", 10),
    videoCount: parseInt(c.statistics?.videoCount ?? "0", 10),
    uploadsPlaylistId: c.contentDetails?.relatedPlaylists?.uploads ?? null,
  };
}

export async function fetchChannel(channelId: string, apiKey: string): Promise<ChannelData> {
  const data = await ytGet<YtChannelListResponse>(
    "channels",
    { part: "snippet,statistics,contentDetails", id: channelId },
    apiKey
  );
  const c = data.items?.[0];
  if (!c) throw new Error("Channel not found.");
  return mapChannel(c);
}

export type ChannelLocator =
  | { kind: "id" | "handle" | "username"; value: string };

/** Accept stable channel IDs, @handles, and legacy /user/ names. */
export function parseChannelLocator(raw: string): ChannelLocator | null {
  const value = raw.trim().replace(/[),.;]+$/, "");
  if (/^UC[\w-]{22}$/.test(value)) return { kind: "id", value };
  if (/^@[\w.-]+$/.test(value)) return { kind: "handle", value: value.slice(1) };
  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
  } catch {
    return null;
  }
  if (!["youtube.com", "www.youtube.com", "m.youtube.com"].includes(url.hostname.toLowerCase())) return null;
  const parts = url.pathname.split("/").filter(Boolean);
  // YouTube commonly shares channel-tab URLs such as /@name/videos or
  // /channel/UC…/about. The tab suffix does not change the channel identity.
  if (parts[0]?.startsWith("@") && parts[0].length > 1) {
    return { kind: "handle", value: parts[0].slice(1) };
  }
  if (parts[0]?.toLowerCase() === "channel" && /^UC[\w-]{22}$/.test(parts[1] ?? "")) {
    return { kind: "id", value: parts[1] };
  }
  if (parts[0]?.toLowerCase() === "user" && parts[1]) return { kind: "username", value: parts[1] };
  return null;
}

export async function fetchChannelByLocator(locator: ChannelLocator, apiKey: string): Promise<ChannelData> {
  const key = locator.kind === "id" ? "id" : locator.kind === "handle" ? "forHandle" : "forUsername";
  const data = await ytGet<YtChannelListResponse>(
    "channels",
    { part: "snippet,statistics,contentDetails", [key]: locator.value },
    apiKey
  );
  const c = data.items?.[0];
  if (!c) throw new Error(`No YouTube channel found for ${locator.value}.`);
  return mapChannel(c);
}

export interface RecentVideo {
  videoId: string;
  channelId?: string;
  channelTitle?: string;
  title: string;
  url: string;
  description: string;
  publishedAt: string;
  thumbnail: string | null;
  views: number;
  likes: number;
  comments: number;
  durationSec: number;
  isShort: boolean;
}

// YouTube allows Shorts up to 3 minutes, so duration alone is ambiguous
// between 61s and 180s. Anything <= 60s is a Short; anything > 180s is
// long-form; the middle band gets verified against the /shorts/ endpoint.
export const SHORT_CERTAIN_SEC = 60;
export const SHORT_MAX_SEC = 180;

/**
 * Verifies a Short by hitting youtube.com/shorts/<id>. Real Shorts serve 200;
 * regular videos redirect to /watch. Costs no API quota. Falls back to
 * "not a Short" if the network call is inconclusive.
 */
async function verifyIsShort(videoId: string): Promise<boolean> {
  try {
    const res = await fetch(`https://www.youtube.com/shorts/${videoId}`, {
      method: "HEAD",
      redirect: "manual",
      cache: "no-store",
      headers: {
        // A desktop UA keeps YouTube from serving the mobile consent wall.
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
      },
    });
    if (res.status >= 300 && res.status < 400) return false; // redirected to /watch
    return res.status === 200;
  } catch {
    return false;
  }
}

/** Classifies a batch of videos, verifying only the ambiguous middle band. */
export async function classifyShorts(videos: RecentVideo[]): Promise<RecentVideo[]> {
  const out = videos.map((v) => ({
    ...v,
    isShort: v.durationSec > 0 && v.durationSec <= SHORT_CERTAIN_SEC,
  }));

  const ambiguous = out.filter(
    (v) => v.durationSec > SHORT_CERTAIN_SEC && v.durationSec <= SHORT_MAX_SEC
  );
  // Verify sequentially in small waves to stay polite.
  for (let i = 0; i < ambiguous.length; i += 4) {
    const wave = ambiguous.slice(i, i + 4);
    const results = await Promise.all(wave.map((v) => verifyIsShort(v.videoId)));
    wave.forEach((v, j) => {
      v.isShort = results[j];
    });
  }
  return out;
}

export async function fetchRecentVideos(
  uploadsPlaylistId: string,
  apiKey: string,
  max = 20
): Promise<RecentVideo[]> {
  const playlist = await ytGet<{
    items?: Array<{
      snippet?: {
        resourceId?: { videoId?: string };
        title?: string;
        description?: string;
        publishedAt?: string;
        thumbnails?: Record<string, { url?: string }>;
      };
    }>;
  }>(
    "playlistItems",
    { part: "snippet", playlistId: uploadsPlaylistId, maxResults: String(max) },
    apiKey
  );
  const items = playlist.items ?? [];
  const ids = items
    .map((i) => i.snippet?.resourceId?.videoId)
    .filter((x): x is string => Boolean(x));
  if (ids.length === 0) return [];

  const stats = await ytGet<YtVideoListResponse>(
    "videos",
    { part: "statistics,contentDetails,snippet", id: ids.join(",") },
    apiKey
  );
  const statMap = new Map((stats.items ?? []).map((v) => [v.id, v]));

  const mapped: RecentVideo[] = ids.map((id) => {
    const snippet = items.find((i) => i.snippet?.resourceId?.videoId === id)?.snippet;
    const s = statMap.get(id);
    return {
      videoId: id,
      channelId: s?.snippet?.channelId,
      channelTitle: s?.snippet?.channelTitle,
      title: s?.snippet?.title ?? snippet?.title ?? "",
      url: `https://www.youtube.com/watch?v=${id}`,
      description: snippet?.description ?? "",
      publishedAt: snippet?.publishedAt ?? "",
      thumbnail:
        snippet?.thumbnails?.medium?.url ?? snippet?.thumbnails?.default?.url ?? null,
      views: parseInt(s?.statistics?.viewCount ?? "0", 10),
      likes: parseInt(s?.statistics?.likeCount ?? "0", 10),
      comments: parseInt(s?.statistics?.commentCount ?? "0", 10),
      durationSec: parseDurationSec(s?.contentDetails?.duration),
      isShort: false, // set by classifyShorts()
    };
  });

  return classifyShorts(mapped);
}

// ---------------------------------------------------------------------------
// Lead discovery primitives
// ---------------------------------------------------------------------------

export type YouTubeSearchOrder = "date" | "relevance" | "viewCount";

export interface SearchPage {
  videoIds: string[];
  nextPageToken: string | null;
  totalResults: number;
}

/**
 * Search is the scarce discovery operation. Current YouTube docs allow 50
 * results/page and meter it in the Search Queries bucket (100 calls/day by
 * default). All filtering after this call is done with cheap batch reads.
 */
export async function searchVideoIds(
  apiKey: string,
  params: {
    query: string;
    maxResults?: number;
    pageToken?: string;
    publishedAfter?: string;
    publishedBefore?: string;
    order?: YouTubeSearchOrder;
    regionCode?: string;
    relevanceLanguage?: string;
  }
): Promise<SearchPage> {
  const q: Record<string, string> = {
    part: "snippet",
    type: "video",
    q: params.query,
    maxResults: String(Math.min(50, Math.max(1, params.maxResults ?? 50))),
    order: params.order ?? "relevance",
    safeSearch: "moderate",
  };
  if (params.pageToken) q.pageToken = params.pageToken;
  if (params.publishedAfter) q.publishedAfter = params.publishedAfter;
  if (params.publishedBefore) q.publishedBefore = params.publishedBefore;
  if (params.regionCode) q.regionCode = params.regionCode.toUpperCase();
  if (params.relevanceLanguage) q.relevanceLanguage = params.relevanceLanguage;

  const data = await ytGet<{
    nextPageToken?: string;
    pageInfo?: { totalResults?: number };
    items?: Array<{ id?: { videoId?: string } }>;
  }>("search", q, apiKey);

  return {
    videoIds: (data.items ?? [])
      .map((x) => x.id?.videoId)
      .filter((x): x is string => Boolean(x)),
    nextPageToken: data.nextPageToken ?? null,
    totalResults: data.pageInfo?.totalResults ?? 0,
  };
}

/** Fetch full public details for up to any number of video IDs, 50/call. */
export async function fetchVideosByIds(
  videoIds: string[],
  apiKey: string
): Promise<RecentVideo[]> {
  const out: RecentVideo[] = [];
  for (let i = 0; i < videoIds.length; i += 50) {
    const ids = videoIds.slice(i, i + 50);
    if (ids.length === 0) continue;
    const data = await ytGet<YtVideoListResponse>(
      "videos",
      { part: "snippet,statistics,contentDetails", id: ids.join(",") },
      apiKey
    );
    for (const v of data.items ?? []) {
      out.push({
        videoId: v.id,
        channelId: v.snippet?.channelId,
        channelTitle: v.snippet?.channelTitle,
        title: v.snippet?.title ?? "",
        url: `https://www.youtube.com/watch?v=${v.id}`,
        description: v.snippet?.description ?? "",
        publishedAt: v.snippet?.publishedAt ?? "",
        thumbnail:
          v.snippet?.thumbnails?.high?.url ??
          v.snippet?.thumbnails?.medium?.url ??
          v.snippet?.thumbnails?.default?.url ??
          null,
        views: parseInt(v.statistics?.viewCount ?? "0", 10),
        likes: parseInt(v.statistics?.likeCount ?? "0", 10),
        comments: parseInt(v.statistics?.commentCount ?? "0", 10),
        durationSec: parseDurationSec(v.contentDetails?.duration),
        isShort: false,
      });
    }
  }
  return classifyShorts(out);
}

/** Resolve channel IDs to public channel data, 50/call. */
export async function fetchChannelsByIds(
  channelIds: string[],
  apiKey: string
): Promise<ChannelData[]> {
  const unique = [...new Set(channelIds.filter(Boolean))];
  const out: ChannelData[] = [];
  for (let i = 0; i < unique.length; i += 50) {
    const ids = unique.slice(i, i + 50);
    const data = await ytGet<YtChannelListResponse>(
      "channels",
      { part: "snippet,statistics,contentDetails", id: ids.join(",") },
      apiKey
    );
    for (const c of data.items ?? []) out.push(mapChannel(c));
  }
  return out;
}
