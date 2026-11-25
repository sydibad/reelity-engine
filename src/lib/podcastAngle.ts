type Ep = { title: string; views: number; ageDays: number };

const EP_NUM = /\b(ep(isode)?\.?\s*#?\s*\d+|#\s*\d+|e\d{2,4})\b/gi;
const SPLIT = /\s[|\-–—]\s|:\s/;
const words = (s: string) => s.split(/\s+/).filter(Boolean).length;
const short = (n: number) =>
  n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e4 ? `${Math.round(n / 1e3)}K` : n >= 1e3 ? `${(n / 1e3).toFixed(1)}K` : `${n}`;

// "bare" = after removing the episode number, the title is short and has no subtitle saying what the episode is about
export function isBare(title: string): boolean {
  const t = title.replace(EP_NUM, "").replace(/\b(podcast|full episode|official)\b/gi, "").trim();
  const parts = t.split(SPLIT).map((p) => p.trim()).filter(Boolean);
  if (SPLIT.test(t) && parts.length > 0 && words(parts[parts.length - 1]) >= 4) return false;
  return words(t) <= 6;
}

export function chooseAngle(eps: Ep[], shortsCount: number | null) {
  const mature = eps.filter((e) => e.ageDays >= 60);
  const best = [...mature].sort((a, b) => b.views - a.views)[0];
  const sorted = mature.map((e) => e.views).sort((a, b) => a - b);
  const q3 = sorted.length >= 6 ? sorted[Math.floor(sorted.length * 0.75)] : null;
  const bare = eps.filter((e) => isBare(e.title)).length;
  const recent90 = eps.filter((e) => e.ageDays <= 90).length;
  if (eps.length >= 6 && bare / eps.length >= 0.6)
    return { angle: "PACKAGING", best, evidence: `${bare} of ${eps.length} listed titles are only an episode number or a name, with no stated topic.` };
  if (best && q3 && best.views >= 3 * q3)
    return { angle: "BREAKOUT", best, evidence: `the best mature episode reached ${short(best.views)} views; the 75th percentile of mature episodes is ${short(q3)}.` };
  if (shortsCount !== null && shortsCount <= 2)
    return { angle: "CLIPS", best, evidence: `the channel has ${shortsCount} Shorts.` };
  return { angle: "WORKLOAD", best, evidence: `${recent90} episodes in the last 90 days.` };
}

export function podcastHeader(r: ReturnType<typeof chooseAngle>, label: (t: string) => string): string {
  return (
    `ANGLE (decided by the system): ${r.angle}. Use this angle only; do not use any other.\n` +
    `EVIDENCE (computed by the system): ${r.evidence}\n` +
    `BEST EPISODE LABEL: ${r.best ? `"${label(r.best.title)}"` : "NONE"}\n` +
    `BEST EPISODE VIEWS: ${r.best ? short(r.best.views) : "NONE"}\n\n`
  );
}
