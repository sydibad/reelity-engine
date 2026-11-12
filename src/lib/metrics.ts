// Long-form vs Shorts metric computation for research + prompting.
// Kept separate from ./analytics.ts (outcome analytics) after the dashboard
// rewrite so prompt-building never imports DB code.

import type { RecentVideo } from "./youtube";
import { formatNumber } from "./constants";

export interface ChannelMetrics {
  // Headline metrics — LONG-FORM ONLY.
  avgViews: number;
  medianViews: number;
  recentAvgViews: number;
  uploadFrequency: number; // long-form uploads per week
  trend: "rising" | "stable" | "falling";
  topVideoTitle: string | null;
  topVideoViews: number;
  // Shorts, tracked separately so they never distort the above.
  longformCount: number;
  shortsCount: number;
  shortsMedianViews: number;
  shortsFrequency: number;
  contentMix: string;
  performanceSummary: string;
  promptBlock: string;
  shortsBlock: string;
}

function median(sorted: number[]): number {
  const n = sorted.length;
  if (n === 0) return 0;
  return n % 2 === 1
    ? sorted[(n - 1) / 2]
    : Math.round((sorted[n / 2 - 1] + sorted[n / 2]) / 2);
}

/** Uploads per week across a set of videos (expects newest-first). */
function frequency(videos: RecentVideo[]): number {
  const dated = videos.filter((v) => v.publishedAt);
  if (dated.length < 2) return 0;
  const newest = new Date(dated[0].publishedAt).getTime();
  const oldest = new Date(dated[dated.length - 1].publishedAt).getTime();
  if (!Number.isFinite(newest) || !Number.isFinite(oldest)) return 0;
  const weeks = Math.max((newest - oldest) / (7 * 24 * 3600 * 1000), 0.5);
  return Math.round(((dated.length - 1) / weeks) * 10) / 10;
}

/**
 * Splits Shorts from long-form and computes all headline metrics on long-form
 * only. A single viral Short can be 50x a channel's normal views — folding
 * that into the median produces false "your videos are underperforming"
 * claims, which is exactly the kind of wrong statement that kills a cold email.
 */
export function computeMetrics(videos: RecentVideo[]): ChannelMetrics {
  const longform = videos.filter((v) => !v.isShort);
  const shorts = videos.filter((v) => v.isShort);

  const lfViews = longform.map((v) => v.views).sort((a, b) => a - b);
  const n = lfViews.length;

  const avg = n ? Math.round(lfViews.reduce((a, b) => a + b, 0) / n) : 0;
  const med = median(lfViews);

  const recent = longform.slice(0, 5);
  const recentAvg = recent.length
    ? Math.round(recent.reduce((a, v) => a + v.views, 0) / recent.length)
    : 0;

  const freq = frequency(longform);
  const shortsFreq = frequency(shorts);

  let trend: ChannelMetrics["trend"] = "stable";
  if (n >= 6) {
    if (recentAvg >= med * 1.3) trend = "rising";
    else if (recentAvg <= med * 0.6) trend = "falling";
  }

  const top = longform.reduce<RecentVideo | null>(
    (acc, v) => (acc && acc.views >= v.views ? acc : v),
    null
  );

  const sample = longform.slice(0, 8);
  const underperformers = sample.filter((v) => v.views < med * 0.5).length;
  const shortsMed = median(shorts.map((v) => v.views).sort((a, b) => a - b));

  const contentMix =
    shorts.length === 0
      ? "Long-form only"
      : longform.length === 0
        ? "Shorts only"
        : `${longform.length} long-form / ${shorts.length} Shorts in last ${videos.length}`;

  const performanceSummary =
    videos.length === 0
      ? "No recent videos found."
      : n === 0
        ? `Shorts-only channel — ${shorts.length} Shorts, median ${formatNumber(shortsMed)} views. No long-form to analyze.`
        : `Long-form: median ${formatNumber(med)} views across ${n} uploads · recent 5 avg ${formatNumber(
            recentAvg
          )} · trend ${trend} · ~${freq}/week` +
          (shorts.length
            ? ` | Shorts (excluded from analysis): ${shorts.length}, median ${formatNumber(shortsMed)}`
            : "") +
          (underperformers >= 3
            ? ` · ${underperformers} of last ${sample.length} long-form came in 50%+ below median`
            : "");

  const promptBlock = [
    `Long-form videos analyzed: ${n}`,
    `Median views (long-form): ${med}`,
    `Average views (long-form): ${avg}`,
    `Recent 5 long-form average: ${recentAvg}`,
    `Trend: ${trend}`,
    `Long-form upload frequency: ~${freq} per week`,
    top ? `Best recent long-form: "${top.title}" with ${top.views} views` : null,
    underperformers >= 3
      ? `${underperformers} of the last ${sample.length} long-form videos pulled under half the median`
      : null,
    `Last upload: ${videos[0]?.publishedAt ?? "unknown"}`,
  ]
    .filter(Boolean)
    .join("\n");

  const shortsBlock = shorts.length
    ? [
        `Shorts published in the same window: ${shorts.length} (~${shortsFreq}/week)`,
        `Shorts median views: ${shortsMed}`,
        shortsMed > med * 2 && med > 0
          ? "Shorts substantially outperform long-form on raw views — typical of Shorts reach, NOT evidence that long-form is failing."
          : null,
        "NOTE: Shorts metrics are listed for context only. Never compare Shorts view counts against long-form view counts as if they were the same format.",
      ]
        .filter(Boolean)
        .join("\n")
    : "This channel published no Shorts in the analyzed window.";

  return {
    avgViews: avg,
    medianViews: med,
    recentAvgViews: recentAvg,
    uploadFrequency: freq,
    trend,
    topVideoTitle: top?.title ?? null,
    topVideoViews: top?.views ?? 0,
    longformCount: n,
    shortsCount: shorts.length,
    shortsMedianViews: shortsMed,
    shortsFrequency: shortsFreq,
    contentMix,
    performanceSummary,
    promptBlock,
    shortsBlock,
  };
}

/** Extract a publicly listed email from channel/video descriptions. Never touches YouTube's CAPTCHA gate. */
const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const EMAIL_BLOCKLIST = [
  "example.com",
  "sentry",
  "wixpress",
  "youtube.com",
  "google.com",
  "gstatic",
  ".png",
  ".jpg",
  "u003",
];

export function extractPublicEmail(text: string): string | null {
  const matches = text.match(EMAIL_RE);
  if (!matches) return null;
  for (const m of matches) {
    const clean = m.toLowerCase().replace(/^[.\-_]+/, "");
    if (EMAIL_BLOCKLIST.some((b) => clean.includes(b))) continue;
    if (clean.length > 60) continue;
    return clean;
  }
  return null;
}
