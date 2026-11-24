export const PITCH_PODCAST = "We're Reelity. We edit, package and optimize podcast episodes for distribution across platforms to increase reach: titles and thumbnails, clips and Shorts, and search-ready descriptions, all delivered ready to post.";

const PODCAST_WORD = /\bpod[\s-]?cast(?:ing)?s?\b/i;
const EPISODE_MARKER =
  /\b(?:ep(?:isode)?\.?\s*#?\s*\d{1,4}|s\d{1,2}\s*[:.-]?\s*e\d{1,4}|e\d{2,4})\b|#\s*\d{2,4}\b/i;
const PODCAST_FORMAT =
  /\b(?:full\s+(?:length\s+)?episode|episode|interview|conversation|roundtable|fireside\s+chat|guest|podcast)\b/i;
const NAMED_GUEST_TITLE =
  /\b(?:with|featuring|feat\.?|ft\.?|joined by)\s+\p{Lu}[\p{L}\p{M}'’.-]*(?:\s+\p{Lu}[\p{L}\p{M}'’.-]*)?/u;
const PODCAST_OWNER_DESCRIPTION =
  /\b(?:my|our|the|this|new|weekly|daily)?\s*podcasts?\b|\b(?:host|co-host|cohost|producer|creator)\s+of\s+(?:the\s+)?(?:[\w'’&-]+\s+){0,5}podcasts?\b|\bepisodes?\s+(?:of|from)\s+(?:the\s+)?podcasts?\b|\b(?:listen|watch|subscribe)\s+to\s+(?:the\s+)?podcasts?\b/i;

export interface PodcastEvidenceContext {
  /** Discovery stores the exact YouTube query as `youtube-search:<query>`. */
  sourceBatch?: string | null;
  channelDescription?: string | null;
  sourceVideoTitle?: string | null;
}

export interface PodcastAnalysis {
  isPodcast: boolean;
  reasons: string[];
  evidence: "strong" | "pattern" | "none";
}

/**
 * Classify podcast channels from independent signals, not only their brand name.
 * Discovery query provenance is a strong signal: a lead surfaced by a podcast-
 * specific search should route to the podcast offer even when its channel name
 * and episode titles omit the word "podcast".
 */
export function analyzePodcast(
  name: string,
  titles: string[],
  context: PodcastEvidenceContext = {}
): PodcastAnalysis {
  const reasons: string[] = [];
  if (PODCAST_WORD.test(name)) reasons.push("channel name identifies a podcast");

  const query = (context.sourceBatch ?? "").replace(/^youtube-search\s*:\s*/i, "");
  if (query && PODCAST_WORD.test(query)) {
    reasons.push(`discovered from podcast-specific search: “${query.slice(0, 100)}”`);
  }
  if (titles.some((title) => PODCAST_WORD.test(title))) {
    reasons.push("recent video title explicitly mentions a podcast");
  }
  if (context.sourceVideoTitle && PODCAST_WORD.test(context.sourceVideoTitle)) {
    reasons.push("qualifying video title explicitly mentions a podcast");
  }
  if (context.channelDescription && PODCAST_OWNER_DESCRIPTION.test(context.channelDescription)) {
    reasons.push("channel description presents an owned podcast or episode series");
  }
  if (reasons.length) return { isPodcast: true, reasons: reasons.slice(0, 3), evidence: "strong" };

  // Ignore empty titles; incomplete metadata should not dilute the evidence.
  const usableTitles = titles.map((title) => title.trim()).filter(Boolean);
  if (usableTitles.length === 0) return { isPodcast: false, reasons: [], evidence: "none" };

  const episodeCount = usableTitles.filter((title) => EPISODE_MARKER.test(title)).length;
  // Repeated episode numbering is a strong format signal, even when Shorts or
  // clips dilute a small sample of recent titles.
  if (episodeCount >= 3 || (episodeCount >= 2 && episodeCount / usableTitles.length >= 0.4)) {
    return {
      isPodcast: true,
      reasons: [`${episodeCount} recent titles use recurring episode numbering`],
      evidence: "pattern",
    };
  }

  // Many shows title episodes as interviews/conversations without episode numbers.
  const formatCount = usableTitles.filter(
    (title) => PODCAST_FORMAT.test(title) || NAMED_GUEST_TITLE.test(title)
  ).length;
  if (formatCount >= 3 && formatCount / usableTitles.length >= 0.3) {
    return {
      isPodcast: true,
      reasons: [`${formatCount} recent titles repeatedly use interview/guest episode formats`],
      evidence: "pattern",
    };
  }

  return { isPodcast: false, reasons: [], evidence: "none" };
}

export function isPodcast(name: string, titles: string[], context: PodcastEvidenceContext = {}): boolean {
  return analyzePodcast(name, titles, context).isPodcast;
}

export function buildPrompt(template: string, podcast: boolean): string {
  if (podcast) {
    const body = template.replace(/^\[\[\/?PODCAST_ONLY\]\]\r?\n?/gm, "");
    return "CONFIRMED BY THE SYSTEM: this channel IS a podcast. Do not re-check. Apply PODCAST MODE.\n\n" + body;
  }
  return template.replace(/\[\[PODCAST_ONLY\]\][\s\S]*?\[\[\/PODCAST_ONLY\]\]\r?\n?/g, "");
}

export function assertNonPodcastTemplateSafe(template: string): void {
  if (/\bpodcast\b/i.test(buildPrompt(template, false))) {
    throw new Error(
      "Prompt safety check failed: the non-podcast template still contains the word 'podcast'. Put podcast-only wording inside [[PODCAST_ONLY]] ... [[/PODCAST_ONLY]] blocks."
    );
  }
}

export function podcastOk(email: string, podcast: boolean): boolean {
  const low = email.toLowerCase().replace(/\u2019/g, "'");
  const wordCheckText = textForWordChecks(email, podcast).toLowerCase().replace(/\u2019/g, "'");
  const pitch = PITCH_PODCAST.toLowerCase();
  if (podcast) {
    return low.includes(pitch) &&
      !["strategy", "strategic", "roadmap", "end to end", "connected plan"].some((word) => wordCheckText.includes(word));
  }
  return !low.includes(pitch);
}

export function textForWordChecks(email: string, podcast: boolean): string {
  // The podcast pitch sentence contains "optimize" and "reach"; exclude it from banned-word checks.
  return podcast ? email.replace(PITCH_PODCAST, "") : email;
}
