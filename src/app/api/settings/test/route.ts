import { fetchVideoSeed } from "@/lib/youtube";
import { testGemini } from "@/lib/gemini";
import { testGmail } from "@/lib/gmail";
import { DEFAULT_GEMINI_MODEL, getSetting, SETTING_KEYS } from "@/lib/settings";
import { getLLMConfig, testLocalLLM } from "@/lib/llm";
import { testReplyScope } from "@/lib/gmail-poll";
import { generateTrackingToken, syncTrackingEvents } from "@/lib/tracking";
import { db } from "@/db";
import { trackingEvents } from "@/db/schema";
import { eq } from "drizzle-orm";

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
        throw new Error("Select the self-hosted model engine and save first.");
      }
      if (!cfg.localBaseUrl) throw new Error("Enter the model server URL and save first.");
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

    if (service === "tracking") {
      const rawDomain = await getSetting(SETTING_KEYS.trackingDomain);
      const apiKey = await getSetting(SETTING_KEYS.trackingApiKey);
      if (!rawDomain || !apiKey) throw new Error("Save both the tracking domain and Worker API key first.");
      const base = rawDomain.trim().replace(/\/+$/, "");

      const health = await fetch(`${base}/health`, { signal: AbortSignal.timeout(10_000) });
      if (!health.ok) throw new Error(`Worker health check returned HTTP ${health.status} at ${base}/health.`);
      const healthJson = await health.json().catch(() => null);
      if (!healthJson?.ok) throw new Error("Worker /health responded, but its D1 database is not healthy.");

      const token = generateTrackingToken();
      const linkId = `test_${Date.now()}`;
      const destination = "https://example.com/reelity-click-test";
      const registration = await fetch(`${base}/api/links`, {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({ token, linkid: linkId, url: destination }),
        signal: AbortSignal.timeout(10_000),
      });
      if (!registration.ok) {
        const detail = await registration.text().catch(() => "");
        throw new Error(`Worker rejected link registration (HTTP ${registration.status}): ${detail.slice(0, 180)}`);
      }

      const redirect = await fetch(`${base}/c/${token}/${linkId}`, {
        redirect: "manual",
        signal: AbortSignal.timeout(10_000),
      });
      const location = redirect.headers.get("location");
      if (redirect.status < 300 || redirect.status >= 400 || !location || new URL(location).toString() !== destination) {
        throw new Error(`Link registration succeeded, but the test link did not redirect to its destination (HTTP ${redirect.status}).`);
      }

      // Worker events are written in waitUntil() after returning the redirect.
      let event: { isProxy: boolean | null } | undefined;
      for (let attempt = 0; attempt < 4 && !event; attempt++) {
        await new Promise((resolve) => setTimeout(resolve, 300));
        await syncTrackingEvents();
        [event] = await db
          .select({ isProxy: trackingEvents.isProxy })
          .from(trackingEvents)
          .where(eq(trackingEvents.token, token))
          .limit(1);
      }
      if (!event) {
        throw new Error("Worker health, link registration, and redirect passed, but no click event reached the app database. Check the Worker's event logging and the app scheduler/database connection.");
      }
      const clickTrackingEnabled = (await getSetting(SETTING_KEYS.clickTrackingEnabled)) === "true";
      return Response.json({
        ok: true,
        detail:
          `Worker health ✓ · link registration ✓ · redirect ✓ · click event synced${event.isProxy ? " (classified as automated by Worker)" : ""}. ` +
          (clickTrackingEnabled
            ? "Click tracking is enabled for new app sends."
            : "Click tracking is currently OFF; enable it in Settings for new app sends."),
      });
    }

    if (service === "hunter") {
      // Deliberately does NOT call Hunter: every Hunter request costs a credit
      // and the user does their lookups manually. This only confirms a key is
      // stored, so the Test button can never spend anything.
      const key = await getSetting(SETTING_KEYS.hunterApiKey);
      if (!key) throw new Error("No Hunter API key saved yet.");
      return Response.json({
        ok: true,
        detail:
          "Hunter key saved. The app never calls Hunter on its own — finding an email is the Find email button on a lead, which you trigger manually.",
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
