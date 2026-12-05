import { db } from "@/db";
import { settings } from "@/db/schema";
import { eq } from "drizzle-orm";

// Settings live in Postgres; process.env is the fallback so power users can
// use a .env file instead of the Settings UI. Secrets never leave the server.

export const SETTING_KEYS = {
  youtubeApiKey: "YOUTUBE_API_KEY",
  geminiApiKey: "GEMINI_API_KEY",
  geminiModel: "GEMINI_MODEL",
  geminiRpm: "GEMINI_RPM",
  geminiBatchSize: "GEMINI_BATCH_SIZE",
  // Personalization engine selection: "gemini" (cloud) or "local"
  llmProvider: "LLM_PROVIDER",
  // Local OpenAI-compatible server (LM Studio / Ollama / koboldcpp)
  localLlmBaseUrl: "LOCAL_LLM_BASE_URL",
  localLlmModel: "LOCAL_LLM_MODEL",
  localLlmApiKey: "LOCAL_LLM_API_KEY",
  gmailClientId: "GMAIL_CLIENT_ID",
  gmailClientSecret: "GMAIL_CLIENT_SECRET",
  gmailTokens: "GMAIL_TOKENS", // JSON blob, set by the OAuth flow only
  senderName: "SENDER_NAME",
  sendDailyLimit: "SEND_DAILY_LIMIT",
  promptTemplate: "PROMPT_TEMPLATE",
  // Google Sheets lead source
  sheetServiceAccount: "GOOGLE_SERVICE_ACCOUNT_JSON",
  sheetId: "SHEET_ID",
  // Daily automation
  scheduleEnabled: "SCHEDULE_ENABLED",
  scheduleTime: "SCHEDULE_TIME",
  // Auto-send: drip-sends approved emails in the background
  autoSendEnabled: "AUTO_SEND_ENABLED",
  autoSendIntervalMin: "AUTO_SEND_INTERVAL_MIN", // minutes between each send
  autoSendStartHour: "AUTO_SEND_START_HOUR",     // 24h, only send within this window
  autoSendEndHour: "AUTO_SEND_END_HOUR",
  scheduleLastRun: "SCHEDULE_LAST_RUN",
  scheduleLastResult: "SCHEDULE_LAST_RESULT",
  // Native YouTube lead discovery
  discoveryConfig: "DISCOVERY_CONFIG",
  discoveryScheduleEnabled: "DISCOVERY_SCHEDULE_ENABLED",
  discoveryKeywordRotation: "DISCOVERY_KEYWORD_ROTATION",
  // Outcome Tracking (Cloudflare Worker)
  trackingDomain: "TRACKING_DOMAIN",
  trackingApiKey: "TRACKING_API_KEY",
  trackingSyncCursor: "TRACKING_SYNC_CURSOR",
  openTrackingEnabled: "OPEN_TRACKING_ENABLED",
  clickTrackingEnabled: "CLICK_TRACKING_ENABLED",
  podcastOfferPdf: "PODCAST_OFFER_PDF",
  standardOfferPdf: "STANDARD_OFFER_PDF",
  // Public origin of this app — used to build the opt-out link in the footer.
  publicUrl: "PUBLIC_APP_URL",
  // Reply / bounce polling through the existing Gmail OAuth
  replyTrackingEnabled: "REPLY_TRACKING_ENABLED",
  replySyncCursor: "REPLY_SYNC_CURSOR",        // epoch ms of last polled message
  replySyncLastAt: "REPLY_SYNC_LAST_AT",
  replySyncLastResult: "REPLY_SYNC_LAST_RESULT",
  // A/B testing definitions (JSON: { A: {…}, B: {…} })
  abVariants: "AB_VARIANTS",
  abTestEnabled: "AB_TEST_ENABLED",
  // Custom tags created by the user (JSON array of strings)
  customTags: "CUSTOM_TAGS",
  // Per-tag colour overrides (JSON object: { "VIP": "#f59e0b", ... })
  tagColors: "TAG_COLORS",
  // Multi-sender rotation (JSON array of "Name <email>" entries)
  senderPool: "SENDER_POOL",
  senderRotationEnabled: "SENDER_ROTATION_ENABLED",
  // Follow-ups
  autoFollowUpEnabled: "AUTO_FOLLOW_UP_ENABLED",
  followupDelayDays: "FOLLOWUP_DELAY_DAYS",
  followupMaxCount: "FOLLOWUP_MAX_COUNT",
  // Sheet sync (v1.2) — the spreadsheet is now an OUTPUT mirror of Postgres.
  // The old `sheetTab` / `sheetEnrichYoutube` keys belonged to the removed
  // import direction; they are intentionally left in place so existing users'
  // stored values survive, but nothing reads them any more.
  sheetSyncEnabled: "SHEET_SYNC_ENABLED",
  sheetSyncLastAt: "SHEET_SYNC_LAST_AT",
  sheetSyncLastResult: "SHEET_SYNC_LAST_RESULT",
  sheetSyncActivityCursor: "SHEET_SYNC_ACTIVITY_CURSOR",
  warmupEnabled: "WARMUP_ENABLED",
  hunterApiKey: "HUNTER_API_KEY",
} as const;

export const DEFAULT_SCHEDULE_TIME = "07:00";
export const DEFAULT_AUTO_SEND_INTERVAL = 5;  // minutes between emails
export const DEFAULT_AUTO_SEND_START = 9;     // 9 AM
export const DEFAULT_AUTO_SEND_END = 17;      // 5 PM

export const DEFAULT_FOLLOWUP_DELAY_DAYS = 4;
export const DEFAULT_FOLLOWUP_MAX_COUNT = 2;
export const BOUNCE_ALERT_THRESHOLD = 0.03; // 3% of sends
export const AB_SAMPLE_MIN_SENDS = 100;      // "100+ sends per variant" note

export const DEFAULT_GEMINI_MODEL = "gemini-2.5-flash";
export const DEFAULT_SEND_LIMIT = 40;
// Free tier is ~10 requests/min for flash models. 8 leaves headroom so the
// pipeline never trips the limiter in the first place.
export const DEFAULT_GEMINI_RPM = 8;
// Prospects analyzed per single Gemini request. This is the rate-limit fix:
// 100 leads at 8/request = ~13 requests instead of 100.
export const DEFAULT_GEMINI_BATCH_SIZE = 8;

export const DEFAULT_PROMPT_TEMPLATE = `You are Reelity's outbound personalization engine.

Analyze this YouTube prospect and identify ONE specific growth opportunity that Reelity (a YouTube growth partner: strategy, packaging, editing, retention) could help with. Then write a concise cold email.

Hard rules:
- Do not compliment the creator generically.
- Do not invent facts. Only use the data below.
- Never say "I came across your channel".
- Do not pitch generic video editing.
- Reference at least one specific video title or metric from the data.

IMPORTANT CONTEXT:
- These leads were pre-qualified by our own lead scraper. Your job is to find the angle and write the email. ALWAYS write the email.
- "(empty)", "(not recorded)", or absent sections mean the data was UNAVAILABLE, not that the channel lacks it. Never penalize a channel for missing data.
- Decide only from what IS present. If only the qualifying video is known, infer the niche and angle from its title, metrics, channel name, subscriber count, and country.

SHORTS RULES (critical — getting this wrong makes the email obviously wrong):
- All headline metrics below (median views, averages, trend, upload frequency) are computed from LONG-FORM videos only.
- YouTube Shorts routinely pull 10-100x the views of long-form. That is normal platform behaviour, NOT proof that long-form is failing.
- Never compare a Short's view count to a long-form video's view count.
- Never call a channel "inconsistent" or "declining" because Shorts outperformed long-form.
- If you mention Shorts, name them explicitly as Shorts.
- If the channel posts Shorts but no long-form (or vice versa), treat that mix itself as the strategic observation.
- Focus on: content strategy, packaging, titles/thumbnails, retention, consistency, converting YouTube attention into business.
- Email body: max 110 words, plain text, no links, no emojis, 3 short paragraphs max.
- Write like a sharp human operator, not an AI. No buzzwords.
- Sign off as "{{senderName}} — Reelity".

Qualification:
- qualified = true. ALWAYS. These leads are pre-qualified by our scraper. Your job is to find the angle and write the email, not to second-guess whether they are a fit.
- The ONLY exception: set qualified = false if the data proves the channel is pure kids content, a music upload bot, or a compilation channel with zero original content. This should be extremely rare (<5% of leads).

CHANNEL
Name: {{name}}
Subscribers: {{subs}}
Total views: {{totalViews}}
Videos on channel: {{videoCount}}
Description: {{description}}

QUALIFYING VIDEO (why this lead was picked)
{{sourceVideo}}

RECENT VIDEOS (title | views | likes | comments | published)
{{videos}}

CALCULATED METRICS (long-form only)
{{metrics}}

SHORTS CONTEXT
{{shorts}}`;

export async function getSetting(key: string): Promise<string | null> {
  try {
    const rows = await db
      .select()
      .from(settings)
      .where(eq(settings.key, key))
      .limit(1);
    const v = rows[0]?.value;
    if (v && v.length > 0) return v;
  } catch {
    // table may not exist yet during first boot — fall through to env
  }
  return process.env[key] ?? null;
}

export async function setSetting(key: string, value: string): Promise<void> {
  await db
    .insert(settings)
    .values({ key, value })
    .onConflictDoUpdate({ target: settings.key, set: { value } });
}

export async function deleteSetting(key: string): Promise<void> {
  await db.delete(settings).where(eq(settings.key, key));
}

export async function getAllSettings(): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  try {
    const rows = await db.select().from(settings);
    for (const r of rows) if (r.value) out[r.key] = r.value;
  } catch {
    // ignore — table might not exist yet
  }
  for (const k of Object.values(SETTING_KEYS)) {
    if (!out[k] && process.env[k]) out[k] = process.env[k] as string;
  }
  return out;
}

export function maskSecret(v: string | null | undefined): string | null {
  if (!v) return null;
  if (v.length <= 8) return "••••••••";
  return v.slice(0, 4) + "••••••••" + v.slice(-4);
}

export async function getSenderName(): Promise<string> {
  return (await getSetting(SETTING_KEYS.senderName)) || "Alex";
}

export async function getSendDailyLimit(): Promise<number> {
  const v = await getSetting(SETTING_KEYS.sendDailyLimit);
  const n = parseInt(v ?? "", 10);
  return Number.isFinite(n) && n > 0 ? n : DEFAULT_SEND_LIMIT;
}
