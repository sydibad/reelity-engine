export const PITCH_PODCAST = "We're Reelity. We edit, package and optimize podcast episodes for distribution across platforms to increase reach: titles and thumbnails, clips and Shorts, and search-ready descriptions, all delivered ready to post.";

const EP = /\bep(?:isode)?\.?\s*#?\s*\d+|#\s*\d{2,4}\b|\be\d{2,4}\b/i;

export function isPodcast(name: string, titles: string[]): boolean {
  // Description is deliberately ignored: many business channels mention a podcast there.
  if (/podcast/i.test(name)) return true;
  if (titles.length === 0) return false;
  const ep = titles.filter((title) => EP.test(title)).length;
  return ep >= 4 && ep / titles.length >= 0.5;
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
