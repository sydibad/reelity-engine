import {
  DEFAULT_GEMINI_BATCH_SIZE,
  DEFAULT_GEMINI_MODEL,
  DEFAULT_GEMINI_RPM,
  DEFAULT_PROMPT_TEMPLATE,
  DEFAULT_SEND_LIMIT,
  getAllSettings,
  maskSecret,
  setSetting,
  deleteSetting,
  SETTING_KEYS,
} from "@/lib/settings";
import { logActivity } from "@/lib/activity";

export const dynamic = "force-dynamic";

const SECRET_KEYS = [
  SETTING_KEYS.youtubeApiKey,
  SETTING_KEYS.geminiApiKey,
  SETTING_KEYS.gmailClientId,
  SETTING_KEYS.gmailClientSecret,
] as const;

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

    return Response.json({
      secrets: {
        [SETTING_KEYS.youtubeApiKey]: maskSecret(all[SETTING_KEYS.youtubeApiKey]),
        [SETTING_KEYS.geminiApiKey]: maskSecret(all[SETTING_KEYS.geminiApiKey]),
        [SETTING_KEYS.gmailClientId]: maskSecret(all[SETTING_KEYS.gmailClientId]),
        [SETTING_KEYS.gmailClientSecret]: maskSecret(all[SETTING_KEYS.gmailClientSecret]),
      },
      gmailConnected: Boolean(tokensRaw),
      gmailEmail,
      values: {
        [SETTING_KEYS.geminiModel]:
          all[SETTING_KEYS.geminiModel] || DEFAULT_GEMINI_MODEL,
        [SETTING_KEYS.senderName]: all[SETTING_KEYS.senderName] || "Alex",
        [SETTING_KEYS.sendDailyLimit]:
          all[SETTING_KEYS.sendDailyLimit] || String(DEFAULT_SEND_LIMIT),
        [SETTING_KEYS.geminiRpm]:
          all[SETTING_KEYS.geminiRpm] || String(DEFAULT_GEMINI_RPM),
        [SETTING_KEYS.geminiBatchSize]:
          all[SETTING_KEYS.geminiBatchSize] || String(DEFAULT_GEMINI_BATCH_SIZE),
        [SETTING_KEYS.llmProvider]: all[SETTING_KEYS.llmProvider] || "gemini",
        [SETTING_KEYS.localLlmBaseUrl]: all[SETTING_KEYS.localLlmBaseUrl] || "",
        [SETTING_KEYS.localLlmModel]: all[SETTING_KEYS.localLlmModel] || "",
        [SETTING_KEYS.localLlmApiKey]: all[SETTING_KEYS.localLlmApiKey] || "",
        [SETTING_KEYS.trackingDomain]: all[SETTING_KEYS.trackingDomain] || "",
        [SETTING_KEYS.trackingApiKey]: all[SETTING_KEYS.trackingApiKey] || "",
        [SETTING_KEYS.openTrackingEnabled]: all[SETTING_KEYS.openTrackingEnabled] || "false",
        [SETTING_KEYS.clickTrackingEnabled]: all[SETTING_KEYS.clickTrackingEnabled] || "false",
        [SETTING_KEYS.hunterApiKey]: all[SETTING_KEYS.hunterApiKey] || "",
        [SETTING_KEYS.promptTemplate]:
          all[SETTING_KEYS.promptTemplate] || DEFAULT_PROMPT_TEMPLATE,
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
      SETTING_KEYS.localLlmApiKey,
      SETTING_KEYS.trackingDomain,
      SETTING_KEYS.trackingApiKey,
      SETTING_KEYS.openTrackingEnabled,
      SETTING_KEYS.clickTrackingEnabled,
      SETTING_KEYS.hunterApiKey,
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

    if (body?.disconnectGmail === true) {
      await deleteSetting(SETTING_KEYS.gmailTokens);
      saved.push("disconnectGmail");
      await logActivity("Gmail disconnected", { level: "warn", stage: "settings" });
    }

    return Response.json({ ok: true, saved });
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : "Failed to save settings" },
      { status: 500 }
    );
  }
}
