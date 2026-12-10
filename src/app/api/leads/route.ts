import { db } from "@/db";
import { leads, leadVideos } from "@/db/schema";
import { desc, eq, ilike, inArray, or, sql } from "drizzle-orm";
import { parseImportText } from "@/lib/pipeline";
import {
  fetchChannelByLocator,
  fetchChannelsByIds,
  fetchVideosByIds,
  parseChannelLocator,
  type ChannelData,
  type ChannelLocator,
} from "@/lib/youtube";
import { getDiscoveryConfig } from "@/lib/discovery";
import { getSetting, SETTING_KEYS } from "@/lib/settings";
import { logActivityForRequest } from "@/lib/activity";
import {
  filterDeletedLeads,
  invalidateDeletedLeadCache,
  rememberDeletedLead,
} from "@/lib/deleted-leads";
import { filterSuppressed } from "@/lib/suppression";
import { analyzePodcast } from "@/lib/podcast";
import { scheduleSheetSync } from "@/lib/sheet-sync";

export const dynamic = "force-dynamic";
export const maxDuration = 600;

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

    const videoRows = rows.length
      ? await db
          .select({ leadId: leadVideos.leadId, title: leadVideos.title })
          .from(leadVideos)
          .where(inArray(leadVideos.leadId, rows.map((lead) => lead.id)))
      : [];
    const titlesByLead = new Map<number, string[]>();
    for (const video of videoRows) {
      if (!video.title) continue;
      const titles = titlesByLead.get(video.leadId) ?? [];
      titles.push(video.title);
      titlesByLead.set(video.leadId, titles);
    }
    const items = rows.map((lead) => ({
      ...lead,
      resolvedPodcastMode: lead.podcastMode ?? lead.podcastDetected ?? analyzePodcast(
        lead.channelName ?? "",
        titlesByLead.get(lead.id) ?? [lead.sourceVideoTitle ?? ""],
        {
          sourceBatch: lead.sourceBatch,
          channelDescription: lead.channelDescription,
          sourceVideoTitle: lead.sourceVideoTitle,
        }
      ).isPodcast,
      resolvedPodcastSource: lead.podcastMode !== null
        ? "manual"
        : lead.podcastDetected !== null
          ? lead.podcastRouteReason?.startsWith("AI routing unavailable") ? "fallback" : "ai"
          : "heuristic",
    }));
    return Response.json({ items, total: totalRows[0]?.c ?? rows.length });
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : "Failed to load leads" },
      { status: 500 }
    );
  }
}

interface ResolvedImportCandidate {
  videoUrl: string;
  videoId: string | null;
  email: string | null;
  channel: ChannelData;
}

function canonicalChannelKey(raw: string | null | undefined): string {
  if (!raw) return "";
  const locator = parseChannelLocator(raw);
  if (locator) return `${locator.kind}:${locator.kind === "handle" || locator.kind === "username" ? locator.value.toLowerCase() : locator.value}`;
  return raw.trim().replace(/^https?:\/\/(?:www\.|m\.)?/i, "").replace(/\/+$/, "").toLowerCase();
}

function emailOnLine(line: string): string | null {
  return line.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/)?.[0].toLowerCase() ?? null;
}

function parseChannelImport(text: string): { locators: Array<{ locator: ChannelLocator; email: string | null }>; invalid: number; duplicates: number } {
  const locators: Array<{ locator: ChannelLocator; email: string | null }> = [];
  const seen = new Set<string>();
  let invalid = 0;
  let duplicates = 0;
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    const urlOrId = trimmed.match(/https?:\/\/[^\s,;]+|UC[\w-]{22}|@[\w.-]+/i)?.[0];
    const locator = urlOrId ? parseChannelLocator(urlOrId) : null;
    if (!locator) {
      if (!/^channel[\s_]?url/i.test(trimmed)) invalid++;
      continue;
    }
    const key = `${locator.kind}:${locator.kind === "handle" || locator.kind === "username" ? locator.value.toLowerCase() : locator.value}`;
    if (seen.has(key)) {
      duplicates++;
      continue;
    }
    seen.add(key);
    locators.push({ locator, email: emailOnLine(trimmed) });
  }
  return { locators, invalid, duplicates };
}

async function completeImport(candidates: ResolvedImportCandidate[], invalid: number, countryExcluded: number, request: Request, inputDuplicates = 0) {
  // Keep one row per channel/video within the incoming file, regardless of URL form.
  const seenChannels = new Set<string>();
  const seenVideos = new Set<string>();
  const seenEmails = new Set<string>();
  const distinct: ResolvedImportCandidate[] = [];
  let duplicates = inputDuplicates;
  for (const candidate of candidates) {
    const channelKey = candidate.channel.channelId;
    const videoKey = candidate.videoId ?? "";
    const emailKey = candidate.email?.trim().toLowerCase() ?? "";
    if (seenChannels.has(channelKey) || (videoKey && seenVideos.has(videoKey)) || (emailKey && seenEmails.has(emailKey))) {
      duplicates++;
      continue;
    }
    seenChannels.add(channelKey);
    if (videoKey) seenVideos.add(videoKey);
    if (emailKey) seenEmails.add(emailKey);
    distinct.push(candidate);
  }

  const { kept, blocked } = await filterDeletedLeads(
    distinct.map((c) => ({
      videoId: c.videoId,
      channelId: c.channel.channelId,
      channelUrl: c.channel.channelUrl,
      email: c.email,
    }))
  );
  const allowedByDeleted = new Set(kept.map((c) => `${c.channelId}:${c.videoId ?? ""}`));
  const notDeleted = distinct.filter((c) =>
    allowedByDeleted.has(`${c.channel.channelId}:${c.videoId ?? ""}`)
  );
  const suppressed = await filterSuppressed(notDeleted.map((c) => c.email));
  const toInsert = notDeleted.filter((c) => !c.email || !suppressed.has(c.email.trim().toLowerCase()));

  // Serialize import dedupe + insert so two scraper batches arriving together
  // cannot both pass the same identity check. DB uniqueness still protects video IDs.
  const result = await db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(48392017)`);
    const channelIds = toInsert.map((c) => c.channel.channelId);
    const videoIds = toInsert.flatMap((c) => c.videoId ? [c.videoId] : []);
    const emails = toInsert.flatMap((c) => c.email ? [c.email.trim().toLowerCase()] : []);
    const channelUrls = [...new Set(toInsert.flatMap((c) => {
      const paths = [
        `/channel/${c.channel.channelId}`,
        c.channel.customUrl ? `/${c.channel.customUrl.replace(/^\//, "")}` : "",
      ].filter(Boolean);
      return paths.flatMap((path) => [
        `https://www.youtube.com${path}`,
        `https://youtube.com${path}`,
        `https://m.youtube.com${path}`,
        `http://www.youtube.com${path}`,
      ]);
    }))];
    const existing = channelIds.length || videoIds.length || channelUrls.length || emails.length
      ? await tx.select({ channelId: leads.channelId, channelUrl: leads.channelUrl, videoId: leads.videoId, email: leads.email })
          .from(leads)
          .where(or(
            ...(channelIds.length ? [inArray(leads.channelId, channelIds)] : []),
            ...(videoIds.length ? [inArray(leads.videoId, videoIds)] : []),
            ...(channelUrls.length ? [inArray(sql`lower(${leads.channelUrl})`, channelUrls.map((url) => url.toLowerCase()))] : []),
            ...(emails.length ? [inArray(sql`lower(${leads.email})`, emails)] : [])
          ))
      : [];
    const existingChannelIds = new Set(existing.map((r) => r.channelId).filter(Boolean));
    const existingVideoIds = new Set(existing.map((r) => r.videoId).filter(Boolean));
    const existingEmails = new Set(existing.map((r) => r.email?.trim().toLowerCase()).filter(Boolean));
    const existingChannelKeys = new Set(existing.map((r) => canonicalChannelKey(r.channelUrl)).filter(Boolean));
    const insertable = toInsert.filter((c) => {
      const duplicate = existingChannelIds.has(c.channel.channelId) ||
        existingVideoIds.has(c.videoId ?? "") ||
        existingEmails.has(c.email?.trim().toLowerCase() ?? "") ||
        existingChannelKeys.has(canonicalChannelKey(c.channel.channelUrl));
      if (duplicate) duplicates++;
      return !duplicate;
    });
    const rows = insertable.length
      ? await tx.insert(leads).values(insertable.map((c) => ({
          videoUrl: c.videoUrl,
          videoId: c.videoId,
          channelId: c.channel.channelId,
          channelUrl: c.channel.channelUrl,
          channelName: c.channel.name,
          channelThumbnail: c.channel.thumbnail,
          channelDescription: c.channel.description.slice(0, 4000),
          channelPublishedAt: c.channel.publishedAt,
          channelCountry: c.channel.country,
          subscribers: c.channel.subscribers,
          totalViews: c.channel.totalViews,
          videoCount: c.channel.videoCount,
          email: c.email,
          emailSource: c.email ? "imported" : null,
          status: "new",
        }))).onConflictDoNothing().returning({ id: leads.id })
      : [];
    return { imported: rows.length, raceDuplicates: insertable.length - rows.length };
  });
  duplicates += result.raceDuplicates;
  const suppressedCount = notDeleted.length - toInsert.length;
  const deletedBlocked = blocked.length;

  await logActivityForRequest(
    request,
    `Imported ${result.imported} new lead${result.imported === 1 ? "" : "s"}` +
      (duplicates ? ` · ${duplicates} duplicates skipped` : "") +
      (deletedBlocked ? ` · ${deletedBlocked} previously deleted skipped` : "") +
      (suppressedCount ? ` · ${suppressedCount} suppressed skipped` : "") +
      (countryExcluded ? ` · ${countryExcluded} excluded-country skipped` : "") +
      (invalid ? ` · ${invalid} invalid line${invalid === 1 ? "" : "s"}` : ""),
    { level: "success", stage: "import" }
  );
  if (result.imported > 0) scheduleSheetSync();
  return { imported: result.imported, duplicates, deletedBlocked, suppressed: suppressedCount, countryExcluded, invalid };
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const text = String(body?.text ?? "");
    const kind = body?.kind === "channel" ? "channel" : "video";
    if (!text.trim()) return Response.json({ error: `Paste at least one YouTube ${kind} URL.` }, { status: 400 });
    const apiKey = await getSetting(SETTING_KEYS.youtubeApiKey);
    if (!apiKey) {
      return Response.json({ error: "Add a YouTube Data API key in Connections before importing. The importer checks channel identity and country exclusions to prevent cross-scraper duplicates." }, { status: 400 });
    }
    const config = await getDiscoveryConfig();
    const excludedCountries = new Set(config.excludeCountries.map((c) => c.toUpperCase()));
    let candidates: ResolvedImportCandidate[] = [];
    let invalid = 0;
    let countryExcluded = 0;
    let inputDuplicates = 0;
    const importErrors: string[] = [];

    if (kind === "channel") {
      const parsed = parseChannelImport(text);
      invalid = parsed.invalid;
      inputDuplicates = parsed.duplicates;
      if (parsed.locators.length === 0) {
        return Response.json({ error: "No valid YouTube channel URLs found. Use /channel/UC…, /@handle, or /user/name URLs.", invalid }, { status: 400 });
      }
      const resolved: Array<{ channel: ChannelData; email: string | null }> = [];
      // Keep channel lookups bounded rather than fanning out hundreds of API calls.
      for (let i = 0; i < parsed.locators.length; i += 8) {
        const batch = parsed.locators.slice(i, i + 8);
        const results = await Promise.allSettled(batch.map(async ({ locator, email }) => ({
          channel: await fetchChannelByLocator(locator, apiKey), email,
        })));
        results.forEach((result, index) => {
          if (result.status === "fulfilled") {
            resolved.push(result.value);
          } else {
            invalid++;
            const reason = result.reason instanceof Error ? result.reason.message : "Channel lookup failed";
            importErrors.push(`${batch[index].locator.value}: ${reason}`);
          }
        });
      }
      candidates = resolved.flatMap(({ channel, email }) => {
        if (channel.country && excludedCountries.has(channel.country.toUpperCase())) {
          countryExcluded++;
          return [];
        }
        return [{ videoUrl: channel.channelUrl, videoId: null, email, channel }];
      });
    } else {
      const parsed = parseImportText(text);
      invalid = parsed.invalid;
      inputDuplicates = parsed.duplicates;
      if (parsed.candidates.length === 0) {
        return Response.json({ error: "No valid YouTube video URLs found in the input.", invalid }, { status: 400 });
      }
      const videos = await fetchVideosByIds(parsed.candidates.map((c) => c.videoId), apiKey);
      const videosById = new Map(videos.map((v) => [v.videoId, v]));
      const channelIds = [...new Set(videos.map((v) => v.channelId).filter((id): id is string => Boolean(id)))];
      const channels = await fetchChannelsByIds(channelIds, apiKey);
      const channelsById = new Map(channels.map((c) => [c.channelId, c]));
      for (const candidate of parsed.candidates) {
        const video = videosById.get(candidate.videoId);
        const channel = video?.channelId ? channelsById.get(video.channelId) : undefined;
        if (!video || !channel) { invalid++; continue; }
        if (channel.country && excludedCountries.has(channel.country.toUpperCase())) { countryExcluded++; continue; }
        candidates.push({ videoUrl: video.url, videoId: video.videoId, email: candidate.email, channel });
      }
    }

    if (candidates.length === 0) {
      return Response.json({ imported: 0, duplicates: 0, deletedBlocked: 0, suppressed: 0, countryExcluded, invalid, importErrors });
    }
    const imported = await completeImport(candidates, invalid, countryExcluded, request, inputDuplicates);
    return Response.json({ ...imported, importErrors });
  } catch (e) {
    return Response.json({ error: e instanceof Error ? e.message : "Import failed" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const body = await request.json();
    const ids: number[] = Array.isArray(body?.ids) ? body.ids : [];
    if (ids.length === 0) return Response.json({ error: "No ids provided" }, { status: 400 });

    const rows = await db.select().from(leads).where(inArray(leads.id, ids));
    const found = rows.map((r) => r.id);
    const archiveIds: number[] = [];
    if (found.length > 0) {
      const videos = await db.select().from(leadVideos).where(inArray(leadVideos.leadId, found));
      const videosByLead = new Map<number, typeof videos>();
      for (const video of videos) {
        const grouped = videosByLead.get(video.leadId) ?? [];
        grouped.push(video);
        videosByLead.set(video.leadId, grouped);
      }
      // Archive every full row + researched videos before removing any lead.
      for (const lead of rows) {
        const archiveId = await rememberDeletedLead({
          leadId: lead.id,
          videoId: lead.videoId,
          channelId: lead.channelId,
          channelUrl: lead.channelUrl,
          email: lead.email,
          channelName: lead.channelName,
          reason: "bulk delete",
          snapshot: { lead, videos: videosByLead.get(lead.id) ?? [] },
        });
        if (archiveId) archiveIds.push(archiveId);
      }
      invalidateDeletedLeadCache();
      await db.delete(leadVideos).where(inArray(leadVideos.leadId, found));
      await db.delete(leads).where(inArray(leads.id, found));
      scheduleSheetSync();
    }
    await logActivityForRequest(request, `Deleted ${found.length} lead${found.length === 1 ? "" : "s"}`, {
      level: "warn",
      stage: "leads",
    });
    return Response.json({ deleted: found.length, archiveIds });
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : "Delete failed" },
      { status: 500 }
    );
  }
}
