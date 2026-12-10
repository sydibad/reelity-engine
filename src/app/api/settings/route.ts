import {
  DEFAULT_GEMINI_BATCH_SIZE,
  DEFAULT_GEMINI_MODEL,
  DEFAULT_GEMINI_RPM,
  DEFAULT_PROMPT_TEMPLATE,
  DEFAULT_SEND_LIMIT,
  DEFAULT_FOLLOWUP_DELAY_DAYS,
  DEFAULT_FOLLOWUP_MAX_COUNT,
  getAllSettings,
  maskSecret,
  setSetting,
  deleteSetting,
  SETTING_KEYS,
} from "@/lib/settings";
import { logActivityForRequest } from "@/lib/activity";
import { getVariants } from "@/lib/variants";
import { hasReplyScope } from "@/lib/gmail";
import { getOfferAttachmentMetadata } from "@/lib/mail-attachments";

export const dynamic = "force-dynamic";

// GET returns these masked — never the raw value.
const SECRET_KEYS = [
  SETTING_KEYS.youtubeApiKey,
  SETTING_KEYS.geminiApiKey,
  SETTING_KEYS.gmailClientId,
  SETTING_KEYS.gmailClientSecret,
  SETTING_KEYS.trackingApiKey,
  SETTING_KEYS.hunterApiKey,
  SETTING_KEYS.sheetServiceAccount,
  SETTING_KEYS.localLlmApiKey,
] as const;

/**
 * Normalizes the tracking domain on save: must have https://, no trailing
 * slash, no path. Users routinely paste "track.example.com/" — that silently
 * breaks every pixel and redirect, so it is fixed here rather than in the UI.
 */
export function normalizeTrackingDomain(raw: string): string {
  let s = (raw ?? "").trim().replace(/\s+/g, "");
  if (!s) return "";
  s = s.replace(/\/+$/, "");
  s = s.replace(/^(https?:\/\/)?/i, (m) => (m ? "https://" : "https://"));
  s = s.replace(/^https?:\/\//i, "https://");
  // Drop any accidental path/query — the Worker lives at the origin.
  try {
    const u = new URL(s);
    return `${u.protocol}//${u.host}`.replace(/\/+$/, "");
  } catch {
    return s;
  }
}

export async function GET() {
  try {
    const all = await getAllSettings();
    const tokensRaw = all[SETTING_KEYS.gmailTokens];
    let gmailEmail: string | null = null;
    if (tokensRaw) {
      try {
        gmailEmail = JSON.parse(tokensRaw)?.email ?? "connected";
      } catch {
        gmailEmail = "connected";
      }
    }

    const variants = await getVariants();

    return Response.json({
      secrets: {
        [SETTING_KEYS.youtubeApiKey]: maskSecret(all[SETTING_KEYS.youtubeApiKey]),
        [SETTING_KEYS.geminiApiKey]: maskSecret(all[SETTING_KEYS.geminiApiKey]),
        [SETTING_KEYS.gmailClientId]: maskSecret(all[SETTING_KEYS.gmailClientId]),
        [SETTING_KEYS.gmailClientSecret]: maskSecret(all[SETTING_KEYS.gmailClientSecret]),
        [SETTING_KEYS.trackingApiKey]: maskSecret(all[SETTING_KEYS.trackingApiKey]),
        [SETTING_KEYS.hunterApiKey]: maskSecret(all[SETTING_KEYS.hunterApiKey]),
        [SETTING_KEYS.localLlmApiKey]: maskSecret(all[SETTING_KEYS.localLlmApiKey]),
      },
      gmailConnected: Boolean(tokensRaw),
      gmailEmail,
      // Reply polling needs the readonly scope; old grants must reconnect.
      gmailReplyScope: tokensRaw ? await hasReplyScope() : false,
      gmailNeedsReconnect: Boolean(tokensRaw) && !(await hasReplyScope()),
      variants,
      offerAttachments: await getOfferAttachmentMetadata(),
      values: {
        [SETTING_KEYS.geminiModel]: all[SETTING_KEYS.geminiModel] || DEFAULT_GEMINI_MODEL,
        [SETTING_KEYS.senderName]: all[SETTING_KEYS.senderName] || "Alex",
        [SETTING_KEYS.sendDailyLimit]: all[SETTING_KEYS.sendDailyLimit] || String(DEFAULT_SEND_LIMIT),
        [SETTING_KEYS.geminiRpm]: all[SETTING_KEYS.geminiRpm] || String(DEFAULT_GEMINI_RPM),
        [SETTING_KEYS.geminiBatchSize]:
          all[SETTING_KEYS.geminiBatchSize] || String(DEFAULT_GEMINI_BATCH_SIZE),
        [SETTING_KEYS.llmProvider]: all[SETTING_KEYS.llmProvider] || "gemini",
        [SETTING_KEYS.localLlmBaseUrl]: all[SETTING_KEYS.localLlmBaseUrl] || "",
        [SETTING_KEYS.localLlmModel]: all[SETTING_KEYS.localLlmModel] || "",
        [SETTING_KEYS.trackingDomain]: all[SETTING_KEYS.trackingDomain] || "",
        [SETTING_KEYS.openTrackingEnabled]: all[SETTING_KEYS.openTrackingEnabled] || "false",
        [SETTING_KEYS.clickTrackingEnabled]: all[SETTING_KEYS.clickTrackingEnabled] || "false",
        [SETTING_KEYS.replyTrackingEnabled]: all[SETTING_KEYS.replyTrackingEnabled] || "false",
        [SETTING_KEYS.publicUrl]: all[SETTING_KEYS.publicUrl] || "",
        [SETTING_KEYS.abTestEnabled]: all[SETTING_KEYS.abTestEnabled] || "true",
        [SETTING_KEYS.senderPool]: all[SETTING_KEYS.senderPool] || "",
        [SETTING_KEYS.senderRotationEnabled]: all[SETTING_KEYS.senderRotationEnabled] || "false",
        [SETTING_KEYS.autoSendEnabled]: all[SETTING_KEYS.autoSendEnabled] || "false",
        [SETTING_KEYS.autoSendIntervalMin]: all[SETTING_KEYS.autoSendIntervalMin] || "5",
        [SETTING_KEYS.autoSendStartHour]: all[SETTING_KEYS.autoSendStartHour] || "9",
        [SETTING_KEYS.autoSendEndHour]: all[SETTING_KEYS.autoSendEndHour] || "17",
        [SETTING_KEYS.autoFollowUpEnabled]: all[SETTING_KEYS.autoFollowUpEnabled] || "false",
        [SETTING_KEYS.followupDelayDays]:
          all[SETTING_KEYS.followupDelayDays] || String(DEFAULT_FOLLOWUP_DELAY_DAYS),
        [SETTING_KEYS.followupMaxCount]:
          all[SETTING_KEYS.followupMaxCount] || String(DEFAULT_FOLLOWUP_MAX_COUNT),
        [SETTING_KEYS.promptTemplate]: all[SETTING_KEYS.promptTemplate] || DEFAULT_PROMPT_TEMPLATE,
        [SETTING_KEYS.sheetId]: all[SETTING_KEYS.sheetId] || "",
      },
    });
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : "Failed to load settings" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const saved: string[] = [];

    for (const key of SECRET_KEYS) {
      const v = body?.[key];
      // Masked placeholder (contains •) means "unchanged" — never overwrite.
      if (typeof v === "string" && v.trim() && !v.includes("••")) {
        await setSetting(key, v.trim());
        saved.push(key);
      }
    }

    const plainKeys = [
      SETTING_KEYS.geminiModel,
      SETTING_KEYS.geminiRpm,
      SETTING_KEYS.geminiBatchSize,
      SETTING_KEYS.llmProvider,
      SETTING_KEYS.localLlmBaseUrl,
      SETTING_KEYS.localLlmModel,
      SETTING_KEYS.openTrackingEnabled,
      SETTING_KEYS.clickTrackingEnabled,
      SETTING_KEYS.replyTrackingEnabled,
      SETTING_KEYS.abTestEnabled,
      SETTING_KEYS.senderRotationEnabled,
      SETTING_KEYS.senderName,
      SETTING_KEYS.sendDailyLimit,
      SETTING_KEYS.promptTemplate,
    ] as const;
    for (const key of plainKeys) {
      const v = body?.[key];
      if (typeof v === "string" && v.trim()) {
        await setSetting(key, v.trim());
        saved.push(key);
      }
    }

    // Free-text multi-line values keep their internal whitespace.
    for (const key of [SETTING_KEYS.senderPool] as const) {
      const v = body?.[key];
      if (typeof v === "string") {
        await setSetting(key, v);
        saved.push(key);
      }
    }

    // Tracking domain: normalize to https:// + no trailing slash.
    if (typeof body?.[SETTING_KEYS.trackingDomain] === "string") {
      const normalized = normalizeTrackingDomain(body[SETTING_KEYS.trackingDomain]);
      if (normalized) {
        await setSetting(SETTING_KEYS.trackingDomain, normalized);
        saved.push(SETTING_KEYS.trackingDomain);
      }
    }

    // Public app URL — same normalization, used for the opt-out footer link.
    if (typeof body?.[SETTING_KEYS.publicUrl] === "string") {
      const normalized = normalizeTrackingDomain(body[SETTING_KEYS.publicUrl]);
      if (normalized) {
        await setSetting(SETTING_KEYS.publicUrl, normalized);
        saved.push(SETTING_KEYS.publicUrl);
      }
    }

    if (body?.disconnectGmail === true) {
      await deleteSetting(SETTING_KEYS.gmailTokens);
      saved.push("disconnectGmail");
      await logActivityForRequest(request, "Gmail disconnected", { level: "warn", stage: "settings" });
    }

    if (saved.length > 0) {
      await logActivityForRequest(request, `Updated ${saved.length} Connections setting${saved.length === 1 ? "" : "s"}`, {
        level: "info",
        stage: "settings",
      });
    }
    return Response.json({ ok: true, saved, trackingDomain: await currentTrackingDomain() });
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : "Failed to save settings" },
      { status: 500 }
    );
  }
}

async function currentTrackingDomain(): Promise<string> {
  const all = await getAllSettings();
  return all[SETTING_KEYS.trackingDomain] ?? "";
}
