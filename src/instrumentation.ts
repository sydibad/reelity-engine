// Bump this with every code release. It prints at server boot so support
// conversations can verify which code a local machine is actually running.
export const BUILD_TAG = "2026-08-21.10";

// Runs once when the Next.js server boots — arms the daily scheduler.
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  // Don't start timers during `next build`.
  if (process.env.NEXT_PHASE === "phase-production-build") return;
  console.log(`[reelity] Outbound OS build ${BUILD_TAG}`);
  // Self-healing schema sync FIRST — applying columns before anything queries them.
  try {
    const { ensureSchema } = await import("./lib/schema-check");
    const actions = await ensureSchema();
    if (actions.length > 0) {
      console.log(`[reelity] schema auto-sync applied ${actions.length} change(s):`);
      for (const a of actions) console.log(`[reelity]   - ${a}`);
    } else {
      console.log("[reelity] schema is current");
    }
  } catch (e) {
    console.error(
      "[reelity] schema auto-sync failed (check DATABASE_URL / Postgres):",
      e instanceof Error ? e.message : e
    );
  }

  // Check the saved template at startup, but never prevent the app from
  // booting: users need Settings to repair an unsafe customized prompt. The
  // generation pipeline repeats this assertion and blocks generation until
  // the template is safe.
  try {
    const [{ getSetting, SETTING_KEYS, DEFAULT_PROMPT_TEMPLATE }, { assertNonPodcastTemplateSafe }] =
      await Promise.all([import("./lib/settings"), import("./lib/podcast")]);
    const promptTemplate = (await getSetting(SETTING_KEYS.promptTemplate)) || DEFAULT_PROMPT_TEMPLATE;
    assertNonPodcastTemplateSafe(promptTemplate);
  } catch (e) {
    console.error(
      "[reelity] prompt safety check failed; app startup will continue so the saved prompt can be fixed in Settings. Email generation remains blocked until it passes:",
      e instanceof Error ? e.message : e
    );
  }

  try {
    const { startScheduler } = await import("./lib/scheduler");
    startScheduler();
  } catch (e) {
    console.error("[reelity] scheduler failed to start", e);
  }
}
