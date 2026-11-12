import { fetchVideoSeed } from "@/lib/youtube";
import { testGemini } from "@/lib/gemini";
import { testGmail } from "@/lib/gmail";
import { DEFAULT_GEMINI_MODEL, getSetting, SETTING_KEYS } from "@/lib/settings";
import { getLLMConfig, testLocalLLM } from "@/lib/llm";
import { testReplyScope } from "@/lib/gmail-poll";
import { verifyEmail } from "@/lib/hunter";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const service = String(body?.service ?? "");

    if (service === "youtube") {
      const key = await getSetting(SETTING_KEYS.youtubeApiKey);
      if (!key) throw new Error("No YouTube API key saved yet.");
      const seed = await fetchVideoSeed("jNQXAC9IVRw", key); // "Me at the zoo"
      return Response.json({ ok: true, detail: `Connected — resolved "${seed.title}" (${seed.channelTitle}).` });
    }

    if (service === "gemini") {
      const key = await getSetting(SETTING_KEYS.geminiApiKey);
      if (!key) throw new Error("No Gemini API key saved yet.");
      const model = (await getSetting(SETTING_KEYS.geminiModel)) || DEFAULT_GEMINI_MODEL;
      const detail = await testGemini(key, model);
      return Response.json({ ok: true, detail: `${detail} Model: ${model}` });
    }

    if (service === "local") {
      const cfg = await getLLMConfig();
      if (cfg.provider !== "local") {
        throw new Error("Select the Local model engine and save first.");
      }
      if (!cfg.localBaseUrl) throw new Error("Enter the local server base URL and save first.");
      if (!cfg.localModel) throw new Error("Enter the model name and save first.");
      const detail = await testLocalLLM(cfg);
      return Response.json({ ok: true, detail });
    }

    if (service === "gmail") {
      const detail = await testGmail();
      return Response.json({ ok: true, detail });
    }

    if (service === "replies") {
      const detail = await testReplyScope();
      return Response.json({ ok: true, detail });
    }

    if (service === "hunter") {
      const key = await getSetting(SETTING_KEYS.hunterApiKey);
      if (!key) throw new Error("No Hunter API key saved yet.");
      const v = await verifyEmail("test@hunter.io");
      if (!v) throw new Error("Hunter returned no result.");
      return Response.json({
        ok: v.verdict !== "undeliverable",
        detail: `Hunter reachable — status "${v.status}", score ${v.score}.`,
      });
    }

    return Response.json({ error: `Unknown service "${service}"` }, { status: 400 });
  } catch (e) {
    return Response.json(
      { ok: false, error: e instanceof Error ? e.message : "Test failed" },
      { status: 200 }
    );
  }
}
