export const PITCH_PODCAST = "We're Reelity. We edit, package and optimize podcast episodes for distribution across platforms to increase reach: titles and thumbnails, clips and Shorts, and search-ready descriptions, all delivered ready to post.";

const PODCAST_WORD = /\bpod[\s-]?cast(?:ing)?s?\b/i;
const EPISODE_MARKER =
  /\b(?:ep(?:isode)?\.?\s*#?\s*\d{1,4}|s\d{1,2}\s*[:.-]?\s*e\d{1,4}|e\d{2,4})\b|#\s*\d{2,4}\b/i;
const PODCAST_FORMAT =
  /\b(?:full\s+(?:length\s+)?episode|episode|interview|conversation|roundtable|fireside\s+chat|guest|podcast)\b/i;
const NAMED_GUEST_TITLE =
  /\b(?:[Ww]ith|[Ff]eaturing|[Ff]eat\.?|[Ff]t\.?|[Jj]oined by)\s+\p{Lu}[\p{L}\p{M}'’.-]*(?:\s+\p{Lu}[\p{L}\p{M}'’.-]*)?/u;

export function isPodcast(name: string, titles: string[]): boolean {
  // An explicit channel-name or video-title mention is high-confidence evidence.
  if (PODCAST_WORD.test(name) || titles.some((title) => PODCAST_WORD.test(title))) return true;

  // Ignore empty titles; incomplete metadata should not dilute the evidence.
  const usableTitles = titles.map((title) => title.trim()).filter(Boolean);
  if (usableTitles.length === 0) return false;

  const episodeCount = usableTitles.filter((title) => EPISODE_MARKER.test(title)).length;
  // Three numbered episodes is strong evidence even when clips/Shorts dilute
  // the title ratio. Two is enough when episodes make up a substantial share
  // of a small recent sample (common on newer or low-volume shows).
  if (episodeCount >= 3 || (episodeCount >= 2 && episodeCount / usableTitles.length >= 0.4)) {
    return true;
  }

  // Many shows use guest/interview titles without numbering every episode.
  // Recognize repeated guest names and guest-oriented formats; one isolated
  // interview or an incidental "with" title is not enough on its own.
  const formatCount = usableTitles.filter(
    (title) => PODCAST_FORMAT.test(title) || NAMED_GUEST_TITLE.test(title)
  ).length;
  return formatCount >= 3 && formatCount / usableTitles.length >= 0.3;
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
