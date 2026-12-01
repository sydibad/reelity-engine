export const PITCH_PODCAST = "We're Reelity. We edit, package and optimize podcast episodes for distribution across platforms to increase reach: titles and thumbnails, clips and Shorts, and search-ready descriptions, all delivered ready to post.";

const PODCAST_WORD = /\bpod[\s-]?cast(?:ing)?s?\b/i;
const EPISODE_MARKER =
  /\b(?:ep(?:isode)?\.?\s*#?\s*\d{1,4}|s\d{1,2}\s*[:.-]?\s*e\d{1,4})\b/i;
const PODCAST_OWNER_DESCRIPTION =
  /\b(?:we|i|our|my)\s+(?:host|co-host|cohost|produce|run|publish|record)\b[^.!?\n]{0,100}\bpodcasts?\b|\b(?:our|my)\s+podcasts?\b|\b(?:host|co-host|cohost|producer|creator)\s+of\s+(?:the\s+)?(?:[\w'’&-]+\s+){0,5}podcasts?\b/i;

export interface PodcastEvidenceContext {
  /** Query provenance is accepted for compatibility but never treated as identity evidence. */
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
 * Conservative fallback for leads that do not yet have an AI routing decision.
 * Search-query provenance, guest interviews, and generic "episode" wording are
 * not proof that the channel itself produces a podcast. The generation pipeline
 * uses its configured LLM for the primary classification.
 */
export function analyzePodcast(
  name: string,
  titles: string[],
  context: PodcastEvidenceContext = {}
): PodcastAnalysis {
  const reasons: string[] = [];
  if (PODCAST_WORD.test(name)) reasons.push("channel name explicitly identifies a podcast");
  if (context.channelDescription && PODCAST_OWNER_DESCRIPTION.test(context.channelDescription)) {
    reasons.push("channel description says the creator hosts or produces a podcast");
  }
  if (reasons.length) return { isPodcast: true, reasons, evidence: "strong" };

  // Ignore empty titles; incomplete metadata should not dilute the evidence.
  const usableTitles = titles.map((title) => title.trim()).filter(Boolean);
  if (usableTitles.length === 0) return { isPodcast: false, reasons: [], evidence: "none" };

  const episodeCount = usableTitles.filter((title) => EPISODE_MARKER.test(title)).length;
  // Only a substantial, repeated episode-numbering pattern is enough for the
  // fallback. A guest interview or one video titled "episode" is not.
  if (usableTitles.length >= 8 && episodeCount >= 6 && episodeCount / usableTitles.length >= 0.7) {
    return {
      isPodcast: true,
      reasons: [`${episodeCount} of ${usableTitles.length} recent videos use episode numbering`],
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
    return [
      body,
      "",
      "HIGHEST-PRIORITY ROUTING OVERRIDE: This lead is a podcast. This overrides any conflicting generic YouTube-growth instructions above.",
      "Pitch Reelity's podcast production support: editing episodes, packaging them with titles/thumbnails/descriptions, and repurposing episodes into clips/Shorts for distribution.",
      "Write that offer naturally in your own words; do not paste a canned pitch sentence or claim services that are not listed here.",
      "Anchor the note in the supplied podcast/channel evidence. Do not pitch generic YouTube strategy, roadmaps, or unrelated creator-growth services.",
    ].join("\n");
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

const PODCAST_CONTEXT_IN_EMAIL = /\b(?:podcasts?|episodes?|podcast show)\b/i;
const PODCAST_SERVICE_IN_EMAIL =
  /\b(?:edit(?:ing|ed|or)?|clips?|shorts?|titles?|thumbnails?|descriptions?|packag(?:e|ing)|distribut(?:e|ion)|publish(?:ing)?|repurpos(?:e|ing))\b/i;
const PODCAST_OFFER_IN_EMAIL =
  /\bpodcasts?\b[^.!?;\n]{0,70}\b(?:edit(?:ing|ed|or)?|clips?|shorts?|titles?|thumbnails?|descriptions?|packag(?:e|ing)|distribut(?:e|ion)|publish(?:ing)?|repurpos(?:e|ing))\b|\b(?:edit(?:ing|ed|or)?|clips?|shorts?|titles?|thumbnails?|descriptions?|packag(?:e|ing)|distribut(?:e|ion)|publish(?:ing)?|repurpos(?:e|ing))\b[^.!?;\n]{0,70}\bpodcasts?\b/i;

/**
 * Routing validation should check whether the offer matches the route, not
 * demand a verbatim 200-character sentence from the model. That exact-match
 * gate caused good podcast copy to be sent through slow retries and then
 * incorrectly held in needs_review.
 */
export function podcastOk(email: string, podcast: boolean): boolean {
  if (podcast) {
    return PODCAST_CONTEXT_IN_EMAIL.test(email) && PODCAST_SERVICE_IN_EMAIL.test(email);
  }
  return !PODCAST_OFFER_IN_EMAIL.test(email) && !email.toLowerCase().includes(PITCH_PODCAST.toLowerCase());
}
