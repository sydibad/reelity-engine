module.exports = [
"[project]/src/instrumentation.ts [instrumentation] (ecmascript)", ((__turbopack_context__) => {
"use strict";

// Bump this with every code release. It prints at server boot so support
// conversations can verify which code a local machine is actually running.
__turbopack_context__.s([
    "BUILD_TAG",
    ()=>BUILD_TAG,
    "register",
    ()=>register
]);
const BUILD_TAG = "2026-08-21.10";
async function register() {
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    // Don't start timers during `next build`.
    if (process.env.NEXT_PHASE === "phase-production-build") return;
    console.log(`[reelity] Outbound OS build ${BUILD_TAG}`);
    // Self-healing schema sync FIRST — applying columns before anything queries them.
    try {
        const { ensureSchema } = await __turbopack_context__.A("[project]/src/lib/schema-check.ts [instrumentation] (ecmascript, async loader)");
        const actions = await ensureSchema();
        if (actions.length > 0) {
            console.log(`[reelity] schema auto-sync applied ${actions.length} change(s):`);
            for (const a of actions)console.log(`[reelity]   - ${a}`);
        } else {
            console.log("[reelity] schema is current");
        }
    } catch (e) {
        console.error("[reelity] schema auto-sync failed (check DATABASE_URL / Postgres):", e instanceof Error ? e.message : e);
    }
    try {
        const { startScheduler } = await __turbopack_context__.A("[project]/src/lib/scheduler.ts [instrumentation] (ecmascript, async loader)");
        startScheduler();
    } catch (e) {
        console.error("[reelity] scheduler failed to start", e);
    }
}
}),
];

//# sourceMappingURL=src_instrumentation_ts_07j_8w1ivtswj._.js.map