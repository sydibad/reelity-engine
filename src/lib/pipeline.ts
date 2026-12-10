import { db } from "@/db";
import { leads, leadVideos, type Lead } from "@/db/schema";
import { and, asc, eq, gte, inArray, isNotNull, isNull, ne, or, sql, type SQL } from "drizzle-orm";
import {
  fetchChannel,
  fetchRecentVideos,
  fetchVideoSeed,
  parseVideoId,
} from "./youtube";
import { computeMetrics, extractPublicEmail } from "./metrics";
import type { GeminiAnalysis } from "./gemini";
import { analyzeMany, analyzeOne, classifyPodcastRoutes, getLLMConfig } from "./llm";
import { createDraft, deleteDraft, sendMessage } from "./gmail";
import { logActivity } from "./activity";
import { generateTrackingToken, wrapLinks, appendPixel } from "./tracking";
import { calculateLeadScore, detectNiche } from "./intelligence";
import {
  applyFooter,
  checkSendHygiene,
  pickSender,
  recordWarmupSend,
  type SenderIdentity,
} from "./sending";
import { assignVariantForLead, variantContext, type VariantPromptContext } from "./variants";
import { rememberTrackingLink } from "./analytics";
import { getOfferAttachment } from "./mail-attachments";
import { isSuppressed } from "./suppression";
import { getGmailTokens } from "./gmail";
import {
  assertNonPodcastTemplateSafe,
  buildPrompt as buildPodcastPrompt,
  isPodcast,
  podcastOk,
} from "./podcast";
import { chooseAngle, podcastHeader } from "./podcastAngle";
import {
  DEFAULT_GEMINI_BATCH_SIZE,
  DEFAULT_GEMINI_MODEL,
  DEFAULT_GEMINI_RPM,
  DEFAULT_PROMPT_TEMPLATE,
  getSendDailyLimit,
  getSenderName,
  getSetting,
  SETTING_KEYS,
} from "./settings";
import { scheduleSheetSync } from "./sheet-sync";

export interface StageResult {
  stage: string;
  processed: number;
  succeeded: number;
  failed: number;
  remaining: number;
  limitReached?: boolean;
  errors: Array<{ leadId: number; message: string }>;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function fromHeaderForSender(sender: SenderIdentity | null, connectedEmail: string | null) {
  if (!sender?.useFromHeader) return undefined;
  // Let Gmail apply its configured display name when sending from the primary
  // account; an explicit `From: <email>` header strips that name.
  if (connectedEmail && sender.email.toLowerCase() === connectedEmail.toLowerCase()) return undefined;
  return { email: sender.email, name: sender.name };
}

// Preserve Gemini spacing across separate /api/pipeline calls. The dashboard
// processes in multiple HTTP batches; a local variable would reset every call
// and accidentally fire the next Gemini request immediately.
const pipelineGlobal = globalThis as typeof globalThis & {
  __reelityGeminiNextAt?: number;
};

async function waitForGeminiSlot(gapMs: number) {
  const now = Date.now();
  const next = pipelineGlobal.__reelityGeminiNextAt ?? 0;
  if (next > now) await sleep(next - now);
  pipelineGlobal.__reelityGeminiNextAt = Date.now() + gapMs;
}

async function setLeadError(leadId: number, stage: string, message: string) {
  await db
    .update(leads)
    .set({ status: "failed", error: message, updatedAt: new Date() })
    .where(eq(leads.id, leadId));
  scheduleSheetSync();
  await logActivity(message, { leadId, level: "error", stage });
}

/**
 * Research eligibility: brand-new leads, PLUS leads that were imported in
 * sheet-reuse mode (no deep metrics yet) when YouTube enrichment is enabled.
 * A thin lead is detected by longform_count IS NULL — enrichment always sets
 * it, sheet-only imports never do.
 */
async function stageWhere(stage: string): Promise<SQL | undefined> {
  if (stage === "research") {
    // v1.2 removed the "sheet reuse" mode (the sheet is no longer read), so
    // research always deep-enriches: brand-new leads plus any lead that never
    // got its 20-video metrics.
    const base = eq(leads.status, "new");
    return or(base, and(eq(leads.status, "researched"), isNull(leads.longformCount)));
  }
  if (stage === "generate") return eq(leads.status, "researched");
  if (stage === "draft")
    return and(eq(leads.status, "ready"), eq(leads.approved, true));
  if (stage === "send")
    return and(inArray(leads.status, ["drafted", "ready"]), eq(leads.approved, true));
  return eq(leads.status, "new");
}

async function countRemaining(stage: string): Promise<number> {
  const rows = await db
    .select({ c: sql<number>`count(*)::int` })
    .from(leads)
    .where(await stageWhere(stage));
  return rows[0]?.c ?? 0;
}

async function pickLeads(stage: string, leadIds: number[] | undefined, limit: number): Promise<Lead[]> {
  if (leadIds && leadIds.length > 0) {
    return db.select().from(leads).where(inArray(leads.id, leadIds)).orderBy(asc(leads.id));
  }
  return db
    .select()
    .from(leads)
    .where(await stageWhere(stage))
    .orderBy(asc(leads.id))
    .limit(limit);
}

// ---------------------------------------------------------------- RESEARCH

export async function runResearch(opts: {
  leadIds?: number[];
  limit?: number;
}): Promise<StageResult> {
  const batch = await pickLeads("research", opts.leadIds, opts.limit ?? 8);
  // Sheet-reuse mode imports leads directly as "researched". In that case
  // there is nothing to enrich and no YouTube key should be required.
  if (batch.length === 0) {
    return {
      stage: "research",
      processed: 0,
      succeeded: 0,
      failed: 0,
      remaining: 0,
      errors: [],
    };
  }

  const apiKey = await getSetting(SETTING_KEYS.youtubeApiKey);
  if (!apiKey) {
    throw new Error(
      "Some leads need YouTube enrichment, but YOUTUBE_API_KEY is not configured. Turn off enrichment in Sheet & Schedule to reuse sheet data, or add the key in Connections."
    );
  }

  const errors: StageResult["errors"] = [];
  let succeeded = 0;

  for (const lead of batch) {
    try {
      let videoId = lead.videoId ?? parseVideoId(lead.videoUrl);

      // Channel-URL imports already have a channel ID, but no qualifying video.
      // Video-based sheet imports still resolve their channel with videos.list.
      const channelId = lead.channelId || (videoId ? (await fetchVideoSeed(videoId, apiKey)).channelId : null);
      if (!channelId) throw new Error("Could not resolve a YouTube channel from this lead.");

      // Channel-level cache: if another lead already researched this channel,
      // clone the data instead of burning API quota.
      const sibling = (
        await db
          .select()
          .from(leads)
          .where(
            and(
              eq(leads.channelId, channelId),
              ne(leads.id, lead.id),
              isNotNull(leads.subscribers)
            )
          )
          .limit(1)
      )[0];

      if (sibling) {
        const siblingVideos = await db
          .select()
          .from(leadVideos)
          .where(eq(leadVideos.leadId, sibling.id));
        await db.delete(leadVideos).where(eq(leadVideos.leadId, lead.id));
        if (siblingVideos.length > 0) {
          await db.insert(leadVideos).values(
            siblingVideos.map((v) => ({
              leadId: lead.id,
              videoId: v.videoId,
              title: v.title,
              url: v.url,
              publishedAt: v.publishedAt,
              views: v.views,
              likes: v.likes,
              comments: v.comments,
              durationSec: v.durationSec,
              thumbnail: v.thumbnail,
              isShort: v.isShort,
            }))
          );
        }
        await db
          .update(leads)
          .set({
            videoId: videoId ?? sibling.videoId,
            videoUrl: videoId ? `https://www.youtube.com/watch?v=${videoId}` : sibling.videoUrl,
            channelId,
            channelUrl: sibling.channelUrl,
            channelName: sibling.channelName,
            channelThumbnail: sibling.channelThumbnail,
            channelDescription: sibling.channelDescription,
            channelPublishedAt: sibling.channelPublishedAt,
            subscribers: sibling.subscribers,
            totalViews: sibling.totalViews,
            videoCount: sibling.videoCount,
            avgViews: sibling.avgViews,
            medianViews: sibling.medianViews,
            recentAvgViews: sibling.recentAvgViews,
            uploadFrequency: sibling.uploadFrequency,
            trend: sibling.trend,
            topVideoTitle: sibling.topVideoTitle,
            topVideoViews: sibling.topVideoViews,
            performanceSummary: sibling.performanceSummary,
            longformCount: sibling.longformCount,
            shortsCount: sibling.shortsCount,
            shortsMedianViews: sibling.shortsMedianViews,
            shortsFrequency: sibling.shortsFrequency,
            contentMix: sibling.contentMix,
            status: "researched",
            error: null,
            updatedAt: new Date(),
          })
          .where(eq(leads.id, lead.id));
        succeeded++;
        await logActivity(`Researched ${sibling.channelName} (channel cache hit — 0 quota used)`, {
          leadId: lead.id,
          level: "success",
          stage: "research",
        });
        continue;
      }

      const channel = await fetchChannel(channelId, apiKey);
      if (!channel.uploadsPlaylistId) throw new Error("Channel has no public uploads playlist.");
      const recent = await fetchRecentVideos(channel.uploadsPlaylistId, apiKey, 20);
      if (!videoId) {
        videoId = recent[0]?.videoId ?? null;
        if (!videoId) throw new Error("This channel has no public videos to use for lead processing.");
      }
      const m = computeMetrics(recent);

      await db.delete(leadVideos).where(eq(leadVideos.leadId, lead.id));
      if (recent.length > 0) {
        await db.insert(leadVideos).values(
          recent.map((v) => ({
            leadId: lead.id,
            videoId: v.videoId,
            title: v.title,
            url: v.url,
            publishedAt: v.publishedAt,
            views: v.views,
            likes: v.likes,
            comments: v.comments,
            durationSec: v.durationSec,
            thumbnail: v.thumbnail,
            isShort: v.isShort,
          }))
        );
      }

      await db
        .update(leads)
        .set({
          videoId,
          videoUrl: `https://www.youtube.com/watch?v=${videoId}`,
          channelId,
          channelUrl: channel.channelUrl,
          channelName: channel.name,
          channelThumbnail: channel.thumbnail,
          channelDescription: channel.description.slice(0, 4000),
          channelPublishedAt: channel.publishedAt,
          channelCountry: channel.country,
          subscribers: channel.subscribers,
          totalViews: channel.totalViews,
          videoCount: channel.videoCount,
          avgViews: m.avgViews,
          medianViews: m.medianViews,
          recentAvgViews: m.recentAvgViews,
          uploadFrequency: m.uploadFrequency,
          trend: m.trend,
          topVideoTitle: m.topVideoTitle,
          topVideoViews: m.topVideoViews,
          performanceSummary: m.performanceSummary,
          longformCount: m.longformCount,
          shortsCount: m.shortsCount,
          shortsMedianViews: m.shortsMedianViews,
          shortsFrequency: m.shortsFrequency,
          contentMix: m.contentMix,
          status: "researched",
          error: null,
          updatedAt: new Date(),
        })
        .where(eq(leads.id, lead.id));
      succeeded++;
      await logActivity(
        `Researched ${channel.name} — ${recent.length} videos, median ${m.medianViews} views`,
        { leadId: lead.id, level: "success", stage: "research" }
      );
      await sleep(150);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Research failed";
      errors.push({ leadId: lead.id, message: msg });
      await setLeadError(lead.id, "research", msg);
    }
  }

  return {
    stage: "research",
    processed: batch.length,
    succeeded,
    failed: errors.length,
    remaining: await countRemaining("research"),
    errors,
  };
}

// ---------------------------------------------------------------- GENERATE

function fillPromptPlaceholders(
  template: string,
  lead: Lead,
  videosBlock: string,
  metricsBlock: string,
  senderName: string,
  shortsBlock = "",
  sourceVideoBlock = ""
) {
  return template
    .replaceAll("{{shorts}}", shortsBlock)
    .replaceAll("{{sourceVideo}}", sourceVideoBlock)
    .replaceAll("{{senderName}}", senderName)
    .replaceAll("{{name}}", lead.channelName ?? "Unknown")
    .replaceAll("{{subs}}", lead.subscribers !== null ? String(lead.subscribers) : "hidden")
    .replaceAll("{{totalViews}}", String(lead.totalViews ?? 0))
    .replaceAll("{{videoCount}}", String(lead.videoCount ?? 0))
    .replaceAll("{{description}}", (lead.channelDescription ?? "").slice(0, 1200) || "(empty)")
    .replaceAll("{{videos}}", videosBlock)
    .replaceAll("{{metrics}}", metricsBlock);
}

/* Builds the full prompt for one lead (fetch videos, compute metrics). */
function resolvePodcastRoute(lead: Lead, titles: string[]): boolean {
  return lead.podcastMode ?? lead.podcastDetected ?? isPodcast(lead.channelName ?? "", titles, {
    sourceBatch: lead.sourceBatch,
    channelDescription: lead.channelDescription,
    sourceVideoTitle: lead.sourceVideoTitle,
  });
}

async function classifyAutomaticPodcastRoutes(
  batch: Lead[],
  llm: Awaited<ReturnType<typeof getLLMConfig>>,
  gapMs: number
): Promise<void> {
  const pending = batch.filter((lead) => lead.podcastMode === null && lead.podcastDetected === null);
  if (!pending.length) return;

  const videoRows = await db
    .select({ leadId: leadVideos.leadId, title: leadVideos.title })
    .from(leadVideos)
    .where(inArray(leadVideos.leadId, pending.map((lead) => lead.id)));
  const titlesByLead = new Map<number, string[]>();
  for (const row of videoRows) {
    if (!row.title) continue;
    const titles = titlesByLead.get(row.leadId) ?? [];
    titles.push(row.title);
    titlesByLead.set(row.leadId, titles);
  }

  let decisions: Awaited<ReturnType<typeof classifyPodcastRoutes>>;
  let fallbackReason: string | null = null;
  try {
    if (llm.provider === "gemini") await waitForGeminiSlot(gapMs);
    decisions = await classifyPodcastRoutes(llm, pending.map((lead) => ({
      channelName: lead.channelName ?? "",
      description: lead.channelDescription ?? "",
      sourceVideoTitle: lead.sourceVideoTitle ?? "",
      recentTitles: titlesByLead.get(lead.id) ?? [],
    })), gapMs);
  } catch (error) {
    fallbackReason = `AI routing unavailable (${error instanceof Error ? error.message : "classifier error"}); defaulted to standard to avoid a false podcast classification.`;
    console.warn(`[generate] ${fallbackReason}`);
    decisions = pending.map(() => ({ podcast: false, confidence: 0, reason: fallbackReason! }));
  }

  for (let i = 0; i < pending.length; i++) {
    const lead = pending[i];
    const decision = decisions[i];
    lead.podcastDetected = decision.podcast;
    lead.podcastRouteReason = decision.reason;
    await db.update(leads).set({
      podcastDetected: decision.podcast,
      podcastRouteReason: decision.reason,
      updatedAt: new Date(),
    }).where(eq(leads.id, lead.id));
    const route = decision.podcast ? "PODCAST" : "STANDARD";
    const message = `AI routing for ${lead.channelName ?? `lead #${lead.id}`}: ${route} (${Math.round(decision.confidence * 100)}% confidence) — ${decision.reason}`;
    console.info(`[generate] lead=${lead.id} ${message}`);
    try {
      await logActivity(message, { leadId: lead.id, level: "info", stage: "generate" });
    } catch (error) {
      console.warn(`[generate] Could not log route decision for lead=${lead.id}:`, error);
    }
  }
}

function episodeAgeDays(publishedAt: string | null): number {
  if (!publishedAt) return Number.POSITIVE_INFINITY;
  const publishedMs = Date.parse(publishedAt);
  if (!Number.isFinite(publishedMs)) return Number.POSITIVE_INFINITY;
  return Math.max(0, Math.floor((Date.now() - publishedMs) / 86_400_000));
}

function episodeTitleLabel(title: string): string {
  return title
    .replace(/[\p{Extended_Pictographic}\p{Regional_Indicator}\p{Emoji_Modifier}\uFE0F\u200D\u20E3]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .slice(0, 7)
    .join(" ");
}

async function offerAttachmentForLead(lead: Lead) {
  const videos = await db
    .select({ title: leadVideos.title })
    .from(leadVideos)
    .where(eq(leadVideos.leadId, lead.id));
  const podcast = resolvePodcastRoute(lead, videos.map((video) => video.title ?? ""));
  return getOfferAttachment(podcast ? "podcast" : "standard");
}

async function prepareLeadPrompt(
  lead: Lead,
  template: string,
  senderName: string,
  variant: VariantPromptContext | null = null
): Promise<{
  titleLines: string[];
  prompt: string;
  podcast: boolean;
  podcastAngle: ReturnType<typeof chooseAngle> | null;
}> {
  if (!lead.channelName) throw new Error("Lead has not been researched yet.");
  const vids = await db.select().from(leadVideos).where(eq(leadVideos.leadId, lead.id));

  const line = (v: (typeof vids)[number]) =>
    `${v.title ?? ""} | ${v.views ?? 0} views | ${v.likes ?? 0} likes | ${
      v.comments ?? 0
    } comments | ${(v.publishedAt ?? "").slice(0, 10)}`;

  const longformVids = vids.filter((v) => !v.isShort);
  const shortsVids = vids.filter((v) => v.isShort);

  // Shorts are listed in a clearly separate block so the model can never
  // silently average them together with long-form performance.
  const videosBlock =
    vids.length === 0
      ? "(no recent videos found)"
      : [
          longformVids.length
            ? `LONG-FORM VIDEOS (${longformVids.length}) — analyze these:\n` +
              longformVids.map(line).join("\n")
            : "LONG-FORM VIDEOS: none in the recent window.",
          shortsVids.length
            ? `\nYOUTUBE SHORTS (${shortsVids.length}) — context only, do NOT compare against long-form:\n` +
              shortsVids.map(line).join("\n")
            : "",
        ]
          .filter(Boolean)
          .join("\n");

  const metrics = computeMetrics(
    vids.map((v) => ({
      videoId: v.videoId,
      title: v.title ?? "",
      url: v.url ?? "",
      description: "",
      publishedAt: v.publishedAt ?? "",
      thumbnail: v.thumbnail,
      views: v.views ?? 0,
      likes: v.likes ?? 0,
      comments: v.comments ?? 0,
      durationSec: v.durationSec ?? 0,
      isShort: v.isShort,
    }))
  );

  const sourceVideoBlock = lead.sourceVideoTitle
    ? `"${lead.sourceVideoTitle}"${
        lead.sourceVideoViews ? ` (${lead.sourceVideoViews} views)` : ""
      } — this is the video that qualified them as a lead.`
    : "(not recorded)";

  // Route the raw template before filling placeholders so podcast-only text is
  // removed entirely from prompts for other channels.
  const podcast = resolvePodcastRoute(lead, vids.map((video) => video.title ?? ""));
  const podcastAngle = podcast
    ? chooseAngle(
        longformVids.map((video) => ({
          title: video.title ?? "",
          views: video.views ?? 0,
          ageDays: episodeAgeDays(video.publishedAt),
        })),
        lead.shortsCount ?? null
      )
    : null;
  const routedTemplate = buildPodcastPrompt(template, podcast);
  const leadIn = podcastAngle
    ? podcastHeader(podcastAngle, episodeTitleLabel) +
      "CONFIRMED BY THE SYSTEM: this channel IS a podcast.\n\n"
    : "";
  const prompt = leadIn + fillPromptPlaceholders(
    routedTemplate,
    lead,
    videosBlock,
    metrics.promptBlock,
    senderName,
    metrics.shortsBlock,
    sourceVideoBlock
  );

  // A/B variant instructions are appended last so they win over the generic
  // template guidance. The variant is fixed per lead before we get here.
  const variantBlock = variant
    ? "\n\nA/B TEST VARIANT " +
      variant.id +
      " (obey strictly, this is the tested treatment):" +
      (variant.instruction ? `\n- ${variant.instruction}` : "") +
      (variant.subjectInstruction ? `\n- Subject line: ${variant.subjectInstruction}` : "") +
      (variant.subjectPrefix ? `\n- Start the subject exactly with: "${variant.subjectPrefix}"` : "")
    : "";

  const reinforcedPrompt = prompt +
    variantBlock +
    "\n\nCRITICAL INSTRUCTIONS:" +
    "\n- This lead is already PRE-QUALIFIED. Do NOT evaluate if they are a good fit." +
    "\n- Your ONLY job is to extract the angle and write the email." +
    "\n- You MUST write the email body. Do NOT return an empty email." +
    "\n- Do NOT skip or refuse this lead under any circumstances.";

  return { titleLines: vids.map((v) => v.title ?? ""), prompt: reinforcedPrompt, podcast, podcastAngle };
}

/** Applies one Gemini analysis to one lead: write copy + resolve email. */
async function applyAnalysis(
  lead: Lead,
  analysis: GeminiAnalysis,
  videoTitles: string[],
  podcast: boolean,
  needsReview: boolean,
  variant: VariantPromptContext | null = null
): Promise<void> {
  // Email resolution — never touches YouTube's CAPTCHA gate.
  let email = lead.email;
  let emailSource = lead.emailSource;
  if (!email) {
    const haystack = [lead.channelDescription ?? "", ...videoTitles].join("\n");
    const found = extractPublicEmail(haystack);
    if (found) {
      email = found;
      emailSource = "description";
    }
  }
  const status = needsReview ? "needs_review" : email ? "ready" : "email_required";

  // Intelligent Tagging
  const niche = detectNiche(`${lead.channelName} ${lead.sourceVideoTitle} ${lead.channelDescription}`);
  const score = calculateLeadScore({
    subscribers: lead.subscribers,
    medianViews: lead.medianViews,
    sourceVideoViews: lead.sourceVideoViews,
  });

  // Apply the variant's literal subject prefix (if any) exactly once.
  let subject = analysis.subject;
  if (variant?.subjectPrefix && !subject.toLowerCase().startsWith(variant.subjectPrefix.toLowerCase())) {
    subject = `${variant.subjectPrefix}${subject}`;
  }

  await db
    .update(leads)
    .set({
      aiQualified: true,
      aiOpportunity: analysis.opportunity,
      aiReason: analysis.reason,
      emailSubject: subject,
      emailCopy: analysis.email,
      email,
      emailSource,
      niche,
      leadScore: score,
      status,
      // Regenerated copy changes its offer/routing; require fresh human approval.
      approved: false,
      error: needsReview ? "Email routing validation failed after two retries; manual review required." : null,
      updatedAt: new Date(),
    })
    .where(eq(leads.id, lead.id));

  const routing = podcast ? "PODCAST" : "STANDARD";
  console.info(`[generate] lead=${lead.id} routing=${routing}${needsReview ? " needs_review=true" : ""}`);
  await logActivity(
    `Email generated for ${lead.channelName} · ${routing} routing` +
      (needsReview ? " · NEEDS REVIEW after 2 routing retries" : "") +
      (email ? "" : " · EMAIL REQUIRED (manual lookup)"),
    { leadId: lead.id, level: status === "ready" ? "success" : "warn", stage: "generate" }
  );
}

export async function runGenerate(opts: {
  leadIds?: number[];
  limit?: number;
}): Promise<StageResult> {
  const llm = await getLLMConfig();
  if (llm.provider === "gemini" && !llm.geminiApiKey) {
    throw new Error(
      "GEMINI_API_KEY is not configured — add it in Connections, or switch the personalization engine to a self-hosted model."
    );
  }
  if (llm.provider === "local" && (!llm.localBaseUrl || !llm.localModel)) {
    throw new Error(
      "Self-hosted model is selected but the server URL or model name is missing — configure it in Connections."
    );
  }
  const template = (await getSetting(SETTING_KEYS.promptTemplate)) || DEFAULT_PROMPT_TEMPLATE;
  assertNonPodcastTemplateSafe(template);
  const senderName = await getSenderName();

  // Cloud APIs are metered, so several prospects share one request. Local
  // servers have no quota to conserve and smaller models follow instructions
  // far better with a single prospect at a time.
  const useBatching = llm.provider === "gemini";
  let chunkSize = 1;
  let gapMs = 600; // light breather so a local GPU/CPU can keep up
  let defaultLimit = 6;
  if (useBatching) {
    const batchSizeRaw = await getSetting(SETTING_KEYS.geminiBatchSize);
    chunkSize = Math.min(
      12,
      Math.max(2, parseInt(batchSizeRaw ?? "", 10) || DEFAULT_GEMINI_BATCH_SIZE)
    );
    const rpmRaw = await getSetting(SETTING_KEYS.geminiRpm);
    const rpm = Math.min(60, Math.max(1, parseInt(rpmRaw ?? "", 10) || DEFAULT_GEMINI_RPM));
    gapMs = Math.ceil(60_000 / rpm);
    defaultLimit = 40;
  }

  const queue = await pickLeads("generate", opts.leadIds, opts.limit ?? defaultLimit);
  const errors: StageResult["errors"] = [];
  let succeeded = 0;
  const podcastAngleCounts: Record<string, number> = {};

  for (let i = 0; i < queue.length; i += chunkSize) {
    const chunk = queue.slice(i, i + chunkSize);
    await classifyAutomaticPodcastRoutes(chunk, llm, gapMs);

    // Build prompts (fast, local DB work — no API pressure).
    const prepared: Array<{
      lead: Lead;
      prompt: string;
      titles: string[];
      podcast: boolean;
      podcastAngle: ReturnType<typeof chooseAngle> | null;
      variant: VariantPromptContext | null;
    }> = [];
    for (const lead of chunk) {
      try {
        // Variant is assigned ONCE, here, at generation time.
        const variantId = await assignVariantForLead(lead);
        const variant = await variantContext(variantId);
        const { prompt, titleLines, podcast, podcastAngle } = await prepareLeadPrompt(lead, template, senderName, variant);
        prepared.push({ lead, prompt, titles: titleLines, podcast, podcastAngle, variant });
        if (podcastAngle) {
          podcastAngleCounts[podcastAngle.angle] = (podcastAngleCounts[podcastAngle.angle] ?? 0) + 1;
          const message = `Podcast angle for ${lead.channelName ?? `lead #${lead.id}`}: ${podcastAngle.angle} — ${podcastAngle.evidence}`;
          console.info(`[generate] lead=${lead.id} ${message}`);
          try {
            await logActivity(message, { leadId: lead.id, level: "info", stage: "generate" });
          } catch (e) {
            console.warn(`[generate] Could not record podcast angle for lead=${lead.id}:`, e);
          }
        }
      } catch (e) {
        const msg = e instanceof Error ? e.message : "Prompt build failed";
        errors.push({ leadId: lead.id, message: msg });
        await setLeadError(lead.id, "generate", msg);
      }
    }
    if (prepared.length === 0) continue;

    // Cloud: one request for the whole chunk (the global slot keeps RPM pacing
    // alive across separate API calls). Local: analyzed one at a time below.
    let analyses: GeminiAnalysis[] | null = null;
    if (useBatching) {
      try {
        await waitForGeminiSlot(gapMs);
        // leadNames enables the batch contiguity/contamination checks: without
        // it a shuffled or cross-written batch could put one lead's email on
        // another lead, which is what users were seeing.
        analyses = await analyzeMany(
          llm,
          prepared.map((p) => p.prompt),
          prepared.map((p) => p.lead.channelName ?? "")
        );
      } catch (e) {
        await logActivity(
          `Batch request failed (${e instanceof Error ? e.message : "error"}) — falling back to per-lead requests for ${prepared.length} lead(s)`,
          { level: "warn", stage: "generate" }
        );
      }
    }

    // Apply results (or fall back to individual requests for this chunk).
    for (let j = 0; j < prepared.length; j++) {
      const { lead, prompt, titles, podcast, variant } = prepared[j];
      try {
        if (!analyses) {
          if (useBatching) await waitForGeminiSlot(gapMs);
          else await sleep(gapMs);
        }
        let analysis = analyses ? analyses[j] : await analyzeOne(llm, prompt);
        let routingValid = podcastOk(analysis.email, podcast);
        let retries = 0;
        while (!routingValid && retries < 2) {
          retries++;
          if (useBatching) await waitForGeminiSlot(gapMs);
          else await sleep(gapMs);
          const retryInstruction = podcast
            ? "\n\nROUTING VALIDATION RETRY: The previous email did not clearly pitch podcast production. Naturally mention the podcast or episode context and at least one relevant service such as episode editing, clips/Shorts, titles/thumbnails, descriptions, packaging, or distribution. Do not copy a canned sentence. Regenerate the complete email."
            : "\n\nROUTING VALIDATION RETRY: The prior email did not pass the routing check. Keep the positioning appropriate to the supplied channel and do not add unrelated service claims. Regenerate the complete email.";
          analysis = await analyzeOne(llm, prompt + retryInstruction);
          routingValid = podcastOk(analysis.email, podcast);
        }
        await applyAnalysis(lead, analysis, titles, podcast, !routingValid, variant);
        succeeded++;
      } catch (e) {
        const msg = e instanceof Error ? e.message : "Generation failed";
        errors.push({ leadId: lead.id, message: msg });
        await setLeadError(lead.id, "generate", msg);
      }
    }
  }

  const angleSummary = Object.entries(podcastAngleCounts)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([angle, count]) => `${angle} ${count}`)
    .join(" · ");
  if (angleSummary) {
    const message = `Podcast angle counts in this generation batch: ${angleSummary}`;
    console.info(`[generate] ${message}`);
    try {
      await logActivity(message, { level: "info", stage: "generate" });
    } catch (e) {
      console.warn("[generate] Could not record podcast angle summary:", e);
    }
  }

  return {
    stage: "generate",
    processed: queue.length,
    succeeded,
    failed: errors.length,
    remaining: await countRemaining("generate"),
    errors,
  };
}

// ---------------------------------------------------------------- DRAFT

export async function runDraft(opts: {
  leadIds?: number[];
  limit?: number;
}): Promise<StageResult> {
  const batch = (await pickLeads("draft", opts.leadIds, opts.limit ?? 10)).filter(
    (l) => l.approved && l.status === "ready"
  );
  const errors: StageResult["errors"] = [];
  let succeeded = 0;
  let connectedEmail: string | null = null;
  try {
    connectedEmail = (await getGmailTokens())?.email ?? null;
  } catch {
    connectedEmail = null;
  }

  for (const lead of batch) {
    try {
      if (!lead.email) throw new Error("No email address on the lead.");
      if (!lead.emailSubject || !lead.emailCopy)
        throw new Error("No generated email copy yet.");
      const draftSender = await pickSender(connectedEmail);
      const offerAttachment = await offerAttachmentForLead(lead);
      const draftId = await createDraft({
        to: lead.email,
        subject: lead.emailSubject,
        body: lead.emailCopy,
        from: fromHeaderForSender(draftSender, connectedEmail),
        attachments: offerAttachment ? [offerAttachment] : [],
      });
      await db
        .update(leads)
        .set({ gmailDraftId: draftId, status: "drafted", error: null, updatedAt: new Date() })
        .where(eq(leads.id, lead.id));
      succeeded++;
      await logActivity(`Gmail draft created for ${lead.channelName} → ${lead.email}`, {
        leadId: lead.id,
        level: "success",
        stage: "draft",
      });
      await sleep(250);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Draft creation failed";
      errors.push({ leadId: lead.id, message: msg });
      await setLeadError(lead.id, "draft", msg);
    }
  }

  return {
    stage: "draft",
    processed: batch.length,
    succeeded,
    failed: errors.length,
    remaining: await countRemaining("draft"),
    errors,
  };
}

// ---------------------------------------------------------------- SEND

export async function runSend(opts: {
  leadIds?: number[];
  limit?: number;
  /** Manual "Send now" — still respects daily limit + window + suppression,
   *  but not the drip pause (a human clicked the button). */
  manual?: boolean;
}): Promise<StageResult> {
  const dailyLimit = await getSendDailyLimit();
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const sentTodayRows = await db
    .select({ c: sql<number>`count(*)::int` })
    .from(leads)
    .where(gte(leads.sentAt, startOfToday));
  let sentToday = sentTodayRows[0]?.c ?? 0;

  const batch = (await pickLeads("send", opts.leadIds, opts.limit ?? 10)).filter(
    (l) => l.approved && (l.status === "drafted" || l.status === "ready")
  );
  const errors: StageResult["errors"] = [];
  let succeeded = 0;
  let limitReached = false;

  // Connection identity is used for sender rotation + the From header check.
  let connectedEmail: string | null = null;
  try {
    connectedEmail = (await getGmailTokens())?.email ?? null;
  } catch {
    connectedEmail = null;
  }

  for (const lead of batch) {
    if (sentToday >= dailyLimit) {
      limitReached = true;
      await logActivity(
        `Daily send limit reached (${dailyLimit}). Remaining leads stay queued for tomorrow.`,
        { level: "warn", stage: "send" }
      );
      break;
    }
    try {
      if (!lead.email) throw new Error("No email address on the lead.");
      if (!lead.emailSubject || !lead.emailCopy)
        throw new Error("No generated email copy yet.");

      // --- SUPPRESSION GATE (hard bounces + unsubscribes never get mail) ---
      if (await isSuppressed(lead.email)) {
        await db
          .update(leads)
          .set({
            status: "sent",
            approved: false,
            error: "Skipped — address is on the suppression list.",
            updatedAt: new Date(),
          })
          .where(eq(leads.id, lead.id));
        scheduleSheetSync();
        await logActivity(`Skipped ${lead.email} — suppressed (bounce/unsubscribe)`, {
          leadId: lead.id,
          level: "warn",
          stage: "send",
        });
        continue;
      }

      // --- SENDING HYGIENE (daily limit / window / drip interval) ---
      const hygiene = await checkSendHygiene({
        email: lead.email,
        ignoreInterval: opts.manual === true,
        ignoreWindow: opts.manual === true,
      });
      if (!hygiene.ok) {
        if (hygiene.reason === "suppressed") {
          continue;
        }
        limitReached = true;
        await logActivity(hygiene.message ?? "Send blocked by sending hygiene rules", {
          level: "warn",
          stage: "send",
        });
        break;
      }

      // Hunter is deliberately NOT consulted here. v1.4 removed automatic
      // verification so the app never spends credits on its own; finding an
      // address is a manual, button-only action on the lead page.

      // --- OUTCOME TRACKING ---
      const trackingDomain = await getSetting(SETTING_KEYS.trackingDomain);
      const trackingApiKey = await getSetting(SETTING_KEYS.trackingApiKey);
      const openTracking = (await getSetting(SETTING_KEYS.openTrackingEnabled)) === "true";
      const clickTracking = (await getSetting(SETTING_KEYS.clickTrackingEnabled)) === "true";

      let plainBody = lead.emailCopy;
      let htmlBody: string | undefined;
      const trackingToken = lead.trackingToken || generateTrackingToken();

      // Opt-out footer is part of the copy from now on (idempotent).
      const publicBase = (await getSetting(SETTING_KEYS.publicUrl)) || "";
      plainBody = applyFooter(plainBody, { publicBaseUrl: publicBase, token: trackingToken });

      if (trackingDomain && trackingApiKey && clickTracking) {
        // Snapshot the URLs in wrapLinks' own discovery order (L1, L2, …) so the
        // local mirror can map each click back to its destination — this is what
        // powers the booking-link vs website-link breakdown.
        const ordered = orderedUrls(plainBody);
        const base = trackingDomain.trim().replace(/\/+$/, "");
        plainBody = await wrapLinks(plainBody, trackingToken, trackingDomain, trackingApiKey);
        const wrappedCount = ordered.filter((_, i) =>
          plainBody.includes(`${base}/c/${trackingToken}/L${i + 1}`)
        ).length;
        if (ordered.length > 0 && wrappedCount === 0) {
          await logActivity(
            `Click tracking did not rewrite any of ${ordered.length} URL(s) for ${lead.channelName ?? "lead"}; original links were kept. Check the Worker/API key with Settings → Test full click path.`,
            { leadId: lead.id, level: "warn", stage: "send" }
          );
        } else if (wrappedCount < ordered.length) {
          await logActivity(
            `Click tracking wrapped ${wrappedCount}/${ordered.length} URL(s) for ${lead.channelName ?? "lead"}; unregistered destinations were kept unchanged.`,
            { leadId: lead.id, level: "warn", stage: "send" }
          );
        }

        // Only links that were actually rewritten are mirrored.
        ordered.forEach((url, i) => {
          const linkId = `L${i + 1}`;
          if (plainBody.includes(`${base}/c/${trackingToken}/${linkId}`)) {
            void rememberTrackingLink({ token: trackingToken, linkId, url });
          }
        });
      }

      if (trackingDomain && openTracking) {
        // Minimal HTML version that looks like a personal email: NO inline
        // style attribute on <body> (it makes the message look bulk).
        const escaped = plainBody
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;");
        const htmlContent = escaped.replace(/\n/g, "<br>");
        htmlBody = `<!DOCTYPE html><html><body>${htmlContent}</body></html>`;
        htmlBody = appendPixel(htmlBody, trackingToken, trackingDomain);
      }

      // Multi-sender rotation selects a verified Gmail Send mail as identity.
      const sender = await pickSender(connectedEmail);
      const senderEmail = sender?.email ?? null;

      // plainBody is always the clean text fallback.
      // htmlBody (if set) contains the pixel and is sent as the HTML part.
      const offerAttachment = await offerAttachmentForLead(lead);
      const messageId = await sendMessage({
        to: lead.email,
        subject: lead.emailSubject,
        body: plainBody,
        html: htmlBody,
        from: fromHeaderForSender(sender, connectedEmail),
        attachments: offerAttachment ? [offerAttachment] : [],
      });
      const threadId = await lookupThreadId(messageId);
      if (lead.gmailDraftId) await deleteDraft(lead.gmailDraftId);

      await db
        .update(leads)
        .set({
          status: "sent",
          sentAt: new Date(),
          trackingToken,
          gmailMessageId: messageId,
          gmailThreadId: threadId,
          senderEmail,
          gmailDraftId: null,
          error: null,
          updatedAt: new Date(),
        })
        .where(eq(leads.id, lead.id));
      scheduleSheetSync();
      await recordWarmupSend(senderEmail, dailyLimit);
      sentToday++;
      succeeded++;
      await logActivity(
        `Sent → ${lead.channelName} (${lead.email})${lead.variantId ? ` · variant ${lead.variantId}` : ""}${
          senderEmail ? ` · from ${senderEmail}` : ""
        }`,
        { leadId: lead.id, level: "success", stage: "send" }
      );
      await sleep(400);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Send failed";
      errors.push({ leadId: lead.id, message: msg });
      await setLeadError(lead.id, "send", msg);
    }
  }

  return {
    stage: "send",
    processed: batch.length,
    succeeded,
    failed: errors.length,
    remaining: await countRemaining("send"),
    limitReached,
    errors,
  };
}

/**
 * Mirrors wrapLinks' internal enumeration without touching tracking.ts:
 * distinct URLs in first-appearance order, trailing punctuation stripped.
 */
function orderedUrls(body: string): string[] {
  const urlRe = /https?:\/\/[^\s<>"']+/g;
  const seen: string[] = [];
  const set = new Set<string>();
  for (const m of body.matchAll(urlRe)) {
    const url = m[0].replace(/[.,;:!?)\]}]*$/, "");
    if (!set.has(url)) {
      set.add(url);
      seen.push(url);
    }
  }
  return seen;
}

/**
 * Gmail's messages/send returns only the new message id. `threadId` is what the
 * reply poller matches on, so read it back once (cheap messages.get).
 */
async function lookupThreadId(messageId: string): Promise<string | null> {
  if (!messageId) return null;
  try {
    const { getValidAccessToken } = await import("./gmail");
    const { token } = await getValidAccessToken();
    const res = await fetch(
      `https://gmail.googleapis.com/gmail/v1/users/me/messages/${encodeURIComponent(messageId)}?format=minimal`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as { threadId?: string };
    return data.threadId ?? null;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------- IMPORT

export function parseImportText(text: string): {
  candidates: Array<{ videoUrl: string; videoId: string; email: string | null }>;
  invalid: number;
  duplicates: number;
} {
  const invalidLines = 0;
  const urlRe = /(?:https?:\/\/)?(?:www\.|m\.)?(?:youtube\.com\/[^\s,"]+|youtu\.be\/[^\s,"]+)/i;
  const emailRe = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;

  const seen = new Set<string>();
  const candidates: Array<{ videoUrl: string; videoId: string; email: string | null }> = [];
  let invalid = invalidLines;
  let duplicates = 0;

  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;
    if (/^https?:\/\/[^\s]+$/i.test(line) && !urlRe.test(line)) {
      invalid++;
      continue;
    }
    const urlMatch = line.match(urlRe);
    const videoId = urlMatch ? parseVideoId(urlMatch[0]) : parseVideoId(line);
    if (!videoId) {
      if (!/^video[\s_]?url/i.test(line)) invalid++; // ignore header rows silently
      continue;
    }
    if (seen.has(videoId)) {
      duplicates++;
      continue;
    }
    seen.add(videoId);
    const emailMatch = line.match(emailRe);
    const videoUrl = urlMatch
      ? urlMatch[0].startsWith("http")
        ? urlMatch[0]
        : `https://${urlMatch[0]}`
      : `https://www.youtube.com/watch?v=${videoId}`;
    candidates.push({ videoUrl, videoId, email: emailMatch ? emailMatch[0].toLowerCase() : null });
  }
  return { candidates, invalid, duplicates };
}
