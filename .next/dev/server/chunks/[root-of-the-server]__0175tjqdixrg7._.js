module.exports = [
"[externals]/node:crypto [external] (node:crypto, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:crypto", () => require("node:crypto"));

module.exports = mod;
}),
"[project]/src/db/index.ts [instrumentation] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
__turbopack_context__.s([
    "db",
    ()=>db,
    "pool",
    ()=>pool
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$node$2d$postgres$2f$driver$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/drizzle-orm/node-postgres/driver.js [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$pg__$5b$external$5d$__$28$pg$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f$pg$29$__ = __turbopack_context__.i("[externals]/pg [external] (pg, esm_import, [project]/node_modules/pg)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$node$2d$postgres$2f$driver$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$externals$5d2f$pg__$5b$external$5d$__$28$pg$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f$pg$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$node$2d$postgres$2f$driver$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$externals$5d2f$pg__$5b$external$5d$__$28$pg$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f$pg$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
    throw new Error("DATABASE_URL is required");
}
const globalForDb = globalThis;
const pool = globalForDb.__arenaNextJsPostgresqlPool ?? new __TURBOPACK__imported__module__$5b$externals$5d2f$pg__$5b$external$5d$__$28$pg$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f$pg$29$__["Pool"]({
    connectionString: databaseUrl
});
if ("TURBOPACK compile-time truthy", 1) {
    globalForDb.__arenaNextJsPostgresqlPool = pool;
}
const db = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$node$2d$postgres$2f$driver$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["drizzle"])(pool);
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/src/db/schema.ts [instrumentation] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "activityLog",
    ()=>activityLog,
    "discoveryRuns",
    ()=>discoveryRuns,
    "leadVideos",
    ()=>leadVideos,
    "leads",
    ()=>leads,
    "settings",
    ()=>settings,
    "suppressions",
    ()=>suppressions,
    "trackingEvents",
    ()=>trackingEvents,
    "warmupStats",
    ()=>warmupStats
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$table$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/drizzle-orm/pg-core/table.js [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$serial$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/drizzle-orm/pg-core/columns/serial.js [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/drizzle-orm/pg-core/columns/text.js [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/drizzle-orm/pg-core/columns/integer.js [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$bigint$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/drizzle-orm/pg-core/columns/bigint.js [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$real$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/drizzle-orm/pg-core/columns/real.js [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$boolean$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/drizzle-orm/pg-core/columns/boolean.js [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$timestamp$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/drizzle-orm/pg-core/columns/timestamp.js [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$indexes$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/drizzle-orm/pg-core/indexes.js [instrumentation] (ecmascript)");
;
const leads = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$table$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["pgTable"])("leads", {
    id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$serial$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["serial"])("id").primaryKey(),
    videoUrl: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("video_url").notNull(),
    videoId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("video_id"),
    channelId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("channel_id"),
    // Channel research
    channelUrl: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("channel_url"),
    channelName: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("channel_name"),
    channelThumbnail: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("channel_thumbnail"),
    channelDescription: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("channel_description"),
    channelPublishedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("channel_published_at"),
    channelCountry: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("channel_country"),
    subscribers: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["integer"])("subscribers"),
    totalViews: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$bigint$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["bigint"])("total_views", {
        mode: "number"
    }),
    videoCount: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["integer"])("video_count"),
    // Contact
    email: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("email"),
    emailSource: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("email_source"),
    // Provenance
    sourceRow: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["integer"])("source_row"),
    sourceBatch: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("source_batch"),
    sourceVideoTitle: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("source_video_title"),
    sourceVideoViews: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["integer"])("source_video_views"),
    // Computed analytics (LONG-FORM ONLY)
    avgViews: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["integer"])("avg_views"),
    medianViews: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["integer"])("median_views"),
    recentAvgViews: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["integer"])("recent_avg_views"),
    uploadFrequency: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$real$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["real"])("upload_frequency"),
    trend: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("trend"),
    topVideoTitle: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("top_video_title"),
    topVideoViews: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["integer"])("top_video_views"),
    performanceSummary: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("performance_summary"),
    // Shorts vs long-form split
    longformCount: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["integer"])("longform_count"),
    shortsCount: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["integer"])("shorts_count"),
    shortsMedianViews: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["integer"])("shorts_median_views"),
    shortsFrequency: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$real$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["real"])("shorts_frequency"),
    contentMix: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("content_mix"),
    // Lead Scoring & Niche
    niche: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("niche"),
    leadScore: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["integer"])("lead_score"),
    variantId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("variant_id"),
    // Gemini / AI
    aiQualified: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$boolean$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["boolean"])("ai_qualified"),
    aiOpportunity: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("ai_opportunity"),
    aiReason: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("ai_reason"),
    emailSubject: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("email_subject"),
    emailCopy: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("email_copy"),
    // Tracking (Outcome)
    trackingToken: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("tracking_token"),
    openedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$timestamp$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["timestamp"])("opened_at", {
        withTimezone: true
    }),
    clickedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$timestamp$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["timestamp"])("clicked_at", {
        withTimezone: true
    }),
    repliedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$timestamp$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["timestamp"])("replied_at", {
        withTimezone: true
    }),
    bouncedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$timestamp$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["timestamp"])("bounced_at", {
        withTimezone: true
    }),
    unsubscribedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$timestamp$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["timestamp"])("unsubscribed_at", {
        withTimezone: true
    }),
    // Follow-ups
    parentLeadId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["integer"])("parent_lead_id"),
    sequenceStep: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["integer"])("sequence_step").default(0),
    nextStepAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$timestamp$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["timestamp"])("next_step_at", {
        withTimezone: true
    }),
    // Workflow
    status: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("status").notNull().default("new"),
    approved: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$boolean$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["boolean"])("approved").notNull().default(false),
    error: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("error"),
    senderEmail: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("sender_email"),
    gmailMessageId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("gmail_message_id"),
    gmailThreadId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("gmail_thread_id"),
    gmailDraftId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("gmail_draft_id"),
    sentAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$timestamp$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["timestamp"])("sent_at", {
        withTimezone: true
    }),
    createdAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$timestamp$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["timestamp"])("created_at", {
        withTimezone: true
    }).notNull().defaultNow(),
    updatedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$timestamp$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["timestamp"])("updated_at", {
        withTimezone: true
    }).notNull().defaultNow()
}, (t)=>[
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$indexes$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["index"])("leads_status_idx").on(t.status),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$indexes$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["index"])("leads_channel_idx").on(t.channelId),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$indexes$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["index"])("leads_parent_idx").on(t.parentLeadId),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$indexes$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["uniqueIndex"])("leads_video_id_unique").on(t.videoId),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$indexes$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["uniqueIndex"])("leads_tracking_token_unique").on(t.trackingToken)
    ]);
const leadVideos = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$table$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["pgTable"])("lead_videos", {
    id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$serial$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["serial"])("id").primaryKey(),
    leadId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["integer"])("lead_id").notNull().references(()=>leads.id, {
        onDelete: "cascade"
    }),
    videoId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("video_id").notNull(),
    title: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("title"),
    url: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("url"),
    publishedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("published_at"),
    views: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["integer"])("views"),
    likes: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["integer"])("likes"),
    comments: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["integer"])("comments"),
    durationSec: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["integer"])("duration_sec"),
    thumbnail: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("thumbnail"),
    isShort: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$boolean$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["boolean"])("is_short").notNull().default(false)
}, (t)=>[
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$indexes$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["index"])("lead_videos_lead_idx").on(t.leadId)
    ]);
const trackingEvents = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$table$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["pgTable"])("tracking_events", {
    id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$serial$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["serial"])("id").primaryKey(),
    token: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("token").notNull(),
    type: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("type").notNull(),
    linkId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("link_id"),
    ts: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$timestamp$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["timestamp"])("ts", {
        withTimezone: true
    }).notNull(),
    ua: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("ua"),
    ipHash: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("ip_hash"),
    isProxy: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$boolean$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["boolean"])("is_proxy").default(false),
    syncedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$timestamp$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["timestamp"])("synced_at", {
        withTimezone: true
    }).defaultNow()
});
const suppressions = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$table$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["pgTable"])("suppressions", {
    email: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("email").primaryKey(),
    reason: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("reason").notNull(),
    ts: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$timestamp$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["timestamp"])("ts", {
        withTimezone: true
    }).notNull().defaultNow()
});
const settings = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$table$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["pgTable"])("settings", {
    key: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("key").primaryKey(),
    value: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("value")
});
const discoveryRuns = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$table$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["pgTable"])("discovery_runs", {
    id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$serial$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["serial"])("id").primaryKey(),
    trigger: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("trigger").notNull().default("manual"),
    status: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("status").notNull().default("running"),
    queries: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("queries").notNull(),
    config: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("config"),
    searchCalls: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["integer"])("search_calls").notNull().default(0),
    videosScanned: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["integer"])("videos_scanned").notNull().default(0),
    channelsScanned: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["integer"])("channels_scanned").notNull().default(0),
    qualified: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["integer"])("qualified").notNull().default(0),
    imported: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["integer"])("imported").notNull().default(0),
    duplicates: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["integer"])("duplicates").notNull().default(0),
    shortsRejected: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["integer"])("shorts_rejected").notNull().default(0),
    filtersRejected: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["integer"])("filters_rejected").notNull().default(0),
    error: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("error"),
    sample: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("sample"),
    createdAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$timestamp$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["timestamp"])("created_at", {
        withTimezone: true
    }).notNull().defaultNow(),
    completedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$timestamp$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["timestamp"])("completed_at", {
        withTimezone: true
    })
}, (t)=>[
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$indexes$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["index"])("discovery_runs_created_idx").on(t.createdAt)
    ]);
const warmupStats = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$table$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["pgTable"])("warmup_stats", {
    id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$serial$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["serial"])("id").primaryKey(),
    senderEmail: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("sender_email").notNull(),
    date: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("date").notNull(),
    sentCount: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["integer"])("sent_count").default(0),
    limit: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["integer"])("limit").notNull()
});
const activityLog = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$table$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["pgTable"])("activity_log", {
    id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$serial$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["serial"])("id").primaryKey(),
    leadId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["integer"])("lead_id"),
    level: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("level").notNull().default("info"),
    stage: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("stage"),
    message: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("message").notNull(),
    createdAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$timestamp$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["timestamp"])("created_at", {
        withTimezone: true
    }).notNull().defaultNow()
}, (t)=>[
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$indexes$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["index"])("activity_created_idx").on(t.createdAt)
    ]);
}),
"[project]/src/lib/activity.ts [instrumentation] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
__turbopack_context__.s([
    "logActivity",
    ()=>logActivity,
    "pruneActivity",
    ()=>pruneActivity
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/db/index.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/db/schema.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$select$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/drizzle-orm/sql/expressions/select.js [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/drizzle-orm/sql/expressions/conditions.js [instrumentation] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
async function logActivity(message, opts = {}) {
    try {
        await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].insert(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["activityLog"]).values({
            message,
            leadId: opts.leadId ?? null,
            level: opts.level ?? "info",
            stage: opts.stage ?? null
        });
    } catch (e) {
        console.error("activity log failed", e);
    }
}
async function pruneActivity(keep = 1000) {
    try {
        const rows = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select({
            id: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["activityLog"].id
        }).from(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["activityLog"]).orderBy((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$select$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["desc"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["activityLog"].id)).limit(keep + 1);
        if (rows.length > keep) {
            await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].delete(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["activityLog"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["lt"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["activityLog"].id, rows[keep].id));
        }
    } catch  {
    // non-fatal
    }
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/src/lib/analytics.ts [instrumentation] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "computeMetrics",
    ()=>computeMetrics,
    "extractPublicEmail",
    ()=>extractPublicEmail
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$constants$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/constants.ts [instrumentation] (ecmascript)");
;
function median(sorted) {
    const n = sorted.length;
    if (n === 0) return 0;
    return n % 2 === 1 ? sorted[(n - 1) / 2] : Math.round((sorted[n / 2 - 1] + sorted[n / 2]) / 2);
}
/** Uploads per week across a set of videos (expects newest-first). */ function frequency(videos) {
    const dated = videos.filter((v)=>v.publishedAt);
    if (dated.length < 2) return 0;
    const newest = new Date(dated[0].publishedAt).getTime();
    const oldest = new Date(dated[dated.length - 1].publishedAt).getTime();
    if (!Number.isFinite(newest) || !Number.isFinite(oldest)) return 0;
    const weeks = Math.max((newest - oldest) / (7 * 24 * 3600 * 1000), 0.5);
    return Math.round((dated.length - 1) / weeks * 10) / 10;
}
function computeMetrics(videos) {
    const longform = videos.filter((v)=>!v.isShort);
    const shorts = videos.filter((v)=>v.isShort);
    const lfViews = longform.map((v)=>v.views).sort((a, b)=>a - b);
    const n = lfViews.length;
    const avg = n ? Math.round(lfViews.reduce((a, b)=>a + b, 0) / n) : 0;
    const med = median(lfViews);
    const recent = longform.slice(0, 5);
    const recentAvg = recent.length ? Math.round(recent.reduce((a, v)=>a + v.views, 0) / recent.length) : 0;
    const freq = frequency(longform);
    const shortsFreq = frequency(shorts);
    let trend = "stable";
    if (n >= 6) {
        if (recentAvg >= med * 1.3) trend = "rising";
        else if (recentAvg <= med * 0.6) trend = "falling";
    }
    const top = longform.reduce((acc, v)=>acc && acc.views >= v.views ? acc : v, null);
    const sample = longform.slice(0, 8);
    const underperformers = sample.filter((v)=>v.views < med * 0.5).length;
    const shortsMed = median(shorts.map((v)=>v.views).sort((a, b)=>a - b));
    const contentMix = shorts.length === 0 ? "Long-form only" : longform.length === 0 ? "Shorts only" : `${longform.length} long-form / ${shorts.length} Shorts in last ${videos.length}`;
    const performanceSummary = videos.length === 0 ? "No recent videos found." : n === 0 ? `Shorts-only channel — ${shorts.length} Shorts, median ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$constants$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["formatNumber"])(shortsMed)} views. No long-form to analyze.` : `Long-form: median ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$constants$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["formatNumber"])(med)} views across ${n} uploads · recent 5 avg ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$constants$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["formatNumber"])(recentAvg)} · trend ${trend} · ~${freq}/week` + (shorts.length ? ` | Shorts (excluded from analysis): ${shorts.length}, median ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$constants$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["formatNumber"])(shortsMed)}` : "") + (underperformers >= 3 ? ` · ${underperformers} of last ${sample.length} long-form came in 50%+ below median` : "");
    const promptBlock = [
        `Long-form videos analyzed: ${n}`,
        `Median views (long-form): ${med}`,
        `Average views (long-form): ${avg}`,
        `Recent 5 long-form average: ${recentAvg}`,
        `Trend: ${trend}`,
        `Long-form upload frequency: ~${freq} per week`,
        top ? `Best recent long-form: "${top.title}" with ${top.views} views` : null,
        underperformers >= 3 ? `${underperformers} of the last ${sample.length} long-form videos pulled under half the median` : null,
        `Last upload: ${videos[0]?.publishedAt ?? "unknown"}`
    ].filter(Boolean).join("\n");
    const shortsBlock = shorts.length ? [
        `Shorts published in the same window: ${shorts.length} (~${shortsFreq}/week)`,
        `Shorts median views: ${shortsMed}`,
        shortsMed > med * 2 && med > 0 ? "Shorts substantially outperform long-form on raw views — typical of Shorts reach, NOT evidence that long-form is failing." : null,
        "NOTE: Shorts metrics are listed for context only. Never compare Shorts view counts against long-form view counts as if they were the same format."
    ].filter(Boolean).join("\n") : "This channel published no Shorts in the analyzed window.";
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
        shortsBlock
    };
}
/** Extract a publicly listed email from channel/video descriptions. Never touches YouTube's CAPTCHA gate. */ const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const EMAIL_BLOCKLIST = [
    "example.com",
    "sentry",
    "wixpress",
    "youtube.com",
    "google.com",
    "gstatic",
    ".png",
    ".jpg",
    "u003"
];
function extractPublicEmail(text) {
    const matches = text.match(EMAIL_RE);
    if (!matches) return null;
    for (const m of matches){
        const clean = m.toLowerCase().replace(/^[.\-_]+/, "");
        if (EMAIL_BLOCKLIST.some((b)=>clean.includes(b))) continue;
        if (clean.length > 60) continue;
        return clean;
    }
    return null;
}
}),
"[project]/src/lib/constants.ts [instrumentation] (ecmascript)", ((__turbopack_context__) => {
"use strict";

// Client + server safe constants. No server imports allowed here.
__turbopack_context__.s([
    "LEAD_STATUSES",
    ()=>LEAD_STATUSES,
    "PIPELINE_STAGES",
    ()=>PIPELINE_STAGES,
    "POLL_MS",
    ()=>POLL_MS,
    "STATUS_META",
    ()=>STATUS_META,
    "formatDuration",
    ()=>formatDuration,
    "formatNumber",
    ()=>formatNumber,
    "timeAgo",
    ()=>timeAgo
]);
const LEAD_STATUSES = [
    "new",
    "researched",
    "ready",
    "email_required",
    "drafted",
    "sent",
    "disqualified",
    "failed"
];
const STATUS_META = {
    new: {
        label: "New",
        color: "text-zinc-300",
        bg: "bg-zinc-500/10",
        border: "border-zinc-500/30",
        dot: "#a1a1aa"
    },
    researched: {
        label: "Researched",
        color: "text-sky-300",
        bg: "bg-sky-500/10",
        border: "border-sky-500/30",
        dot: "#38bdf8"
    },
    ready: {
        label: "Ready",
        color: "text-lime-300",
        bg: "bg-lime-500/10",
        border: "border-lime-500/30",
        dot: "#a3e635"
    },
    email_required: {
        label: "Email required",
        color: "text-amber-300",
        bg: "bg-amber-500/10",
        border: "border-amber-500/30",
        dot: "#fbbf24"
    },
    drafted: {
        label: "Drafted",
        color: "text-orange-300",
        bg: "bg-orange-500/10",
        border: "border-orange-500/30",
        dot: "#ff7a1a"
    },
    sent: {
        label: "Sent",
        color: "text-emerald-300",
        bg: "bg-emerald-500/10",
        border: "border-emerald-500/30",
        dot: "#34d399"
    },
    disqualified: {
        label: "Disqualified",
        color: "text-zinc-500",
        bg: "bg-zinc-600/10",
        border: "border-zinc-600/30",
        dot: "#52525b"
    },
    failed: {
        label: "Failed",
        color: "text-red-300",
        bg: "bg-red-500/10",
        border: "border-red-500/30",
        dot: "#f87171"
    }
};
const PIPELINE_STAGES = [
    {
        id: "research",
        label: "Research",
        desc: "Video URL → channel + last 20 videos + metrics via YouTube API",
        from: "new",
        to: "researched"
    },
    {
        id: "generate",
        label: "Analyze + Write",
        desc: "Gemini qualifies the prospect and writes the personalized email",
        from: "researched",
        to: "ready"
    },
    {
        id: "draft",
        label: "Create drafts",
        desc: "Approved leads → Gmail drafts in reelity.io@gmail.com",
        from: "ready",
        to: "drafted"
    },
    {
        id: "send",
        label: "Send",
        desc: "Approved drafts are sent (respecting the daily limit)",
        from: "drafted",
        to: "sent"
    }
];
function formatNumber(n) {
    if (n === null || n === undefined || Number.isNaN(n)) return "—";
    if (n >= 1_000_000_000) return (n / 1_000_000_000).toFixed(1).replace(/\.0$/, "") + "B";
    if (n >= 1_000_000) return (n / 1_000_000).toFixed(1).replace(/\.0$/, "") + "M";
    if (n >= 1_000) return (n / 1_000).toFixed(1).replace(/\.0$/, "") + "K";
    return String(n);
}
function timeAgo(iso) {
    if (!iso) return "—";
    const d = new Date(iso);
    const s = Math.floor((Date.now() - d.getTime()) / 1000);
    if (s < 60) return `${s}s ago`;
    const m = Math.floor(s / 60);
    if (m < 60) return `${m}m ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h ago`;
    const days = Math.floor(h / 24);
    if (days < 30) return `${days}d ago`;
    return d.toLocaleDateString();
}
function formatDuration(sec) {
    if (!sec && sec !== 0) return "—";
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, "0")}`;
}
const POLL_MS = 1600;
}),
"[project]/src/lib/discovery.ts [instrumentation] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
__turbopack_context__.s([
    "DEFAULT_DISCOVERY_CONFIG",
    ()=>DEFAULT_DISCOVERY_CONFIG,
    "getDiscoveryConfig",
    ()=>getDiscoveryConfig,
    "getDiscoveryRuns",
    ()=>getDiscoveryRuns,
    "normalizeDiscoveryConfig",
    ()=>normalizeDiscoveryConfig,
    "runDiscovery",
    ()=>runDiscovery,
    "saveDiscoveryConfig",
    ()=>saveDiscoveryConfig
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/db/index.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/db/schema.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$select$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/drizzle-orm/sql/expressions/select.js [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/drizzle-orm/sql/expressions/conditions.js [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$youtube$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/youtube.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$analytics$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/analytics.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/settings.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$activity$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/activity.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$schema$2d$check$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/schema-check.ts [instrumentation] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$activity$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$schema$2d$check$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$activity$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$schema$2d$check$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
;
;
;
;
;
const DEFAULT_DISCOVERY_CONFIG = {
    queries: [
        "saas founder",
        "financial coach",
        "business coach"
    ],
    maxLeads: 50,
    resultsPerQuery: 50,
    publishedWithinDays: 45,
    order: "relevance",
    minSubscribers: 10_000,
    maxSubscribers: 750_000,
    minVideoViews: 1_000,
    maxVideoViews: 0,
    minViewSubRatio: 0.005,
    excludeShorts: true,
    countries: [],
    excludeCountries: [],
    regionCode: "",
    relevanceLanguage: "en",
    uniqueChannels: true,
    scheduleEnabled: false
};
function int(v, fallback, min, max) {
    const n = parseInt(String(v ?? ""), 10);
    return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
}
function num(v, fallback, min, max) {
    const n = Number(v);
    return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
}
function normalizeDiscoveryConfig(raw) {
    const x = raw && typeof raw === "object" ? raw : {};
    const queries = Array.isArray(x.queries) ? x.queries.map((q)=>String(q).trim()).filter(Boolean).slice(0, 30) : DEFAULT_DISCOVERY_CONFIG.queries;
    const validOrder = [
        "date",
        "relevance",
        "viewCount"
    ].includes(String(x.order)) ? x.order : DEFAULT_DISCOVERY_CONFIG.order;
    const countries = Array.isArray(x.countries) ? x.countries.map((c)=>String(c).trim().toUpperCase()).filter((c)=>/^[A-Z]{2}$/.test(c)).slice(0, 30) : [];
    const excludeCountries = Array.isArray(x.excludeCountries) ? x.excludeCountries.map((c)=>String(c).trim().toUpperCase()).filter((c)=>/^[A-Z]{2}$/.test(c)).slice(0, 30) : [];
    return {
        queries,
        maxLeads: int(x.maxLeads, 50, 1, 500),
        // Max 4 pages/query. This prevents an accidental burn of the Search
        // Queries daily bucket while still allowing broad discovery.
        resultsPerQuery: int(x.resultsPerQuery, 50, 10, 200),
        publishedWithinDays: int(x.publishedWithinDays, 45, 1, 3650),
        order: validOrder,
        minSubscribers: int(x.minSubscribers, 10_000, 0, 2_000_000_000),
        maxSubscribers: int(x.maxSubscribers, 750_000, 0, 2_000_000_000),
        minVideoViews: int(x.minVideoViews, 1_000, 0, 2_000_000_000),
        maxVideoViews: int(x.maxVideoViews, 0, 0, 2_000_000_000),
        minViewSubRatio: num(x.minViewSubRatio, 0.005, 0, 100),
        excludeShorts: x.excludeShorts !== false,
        countries,
        excludeCountries,
        regionCode: /^[A-Za-z]{2}$/.test(String(x.regionCode ?? "")) ? String(x.regionCode).toUpperCase() : "",
        relevanceLanguage: /^[A-Za-z-]{2,10}$/.test(String(x.relevanceLanguage ?? "")) ? String(x.relevanceLanguage) : "",
        uniqueChannels: x.uniqueChannels !== false,
        scheduleEnabled: x.scheduleEnabled === true
    };
}
async function getDiscoveryConfig() {
    const raw = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].discoveryConfig);
    if (!raw) return DEFAULT_DISCOVERY_CONFIG;
    try {
        return normalizeDiscoveryConfig(JSON.parse(raw));
    } catch  {
        return DEFAULT_DISCOVERY_CONFIG;
    }
}
async function saveDiscoveryConfig(config) {
    const normalized = normalizeDiscoveryConfig(config);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["setSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].discoveryConfig, JSON.stringify(normalized));
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["setSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].discoveryScheduleEnabled, normalized.scheduleEnabled ? "true" : "false");
}
function passesVideo(video, cfg) {
    if (cfg.excludeShorts && video.isShort) return false;
    if (video.views < cfg.minVideoViews) return false;
    if (cfg.maxVideoViews > 0 && video.views > cfg.maxVideoViews) return false;
    return true;
}
function passesChannel(channel, video, cfg) {
    if (channel.subscribers === null) {
        if (cfg.minSubscribers > 0) return false;
    } else {
        if (channel.subscribers < cfg.minSubscribers) return false;
        if (cfg.maxSubscribers > 0 && channel.subscribers > cfg.maxSubscribers) return false;
        if (cfg.minViewSubRatio > 0 && channel.subscribers > 0 && video.views / channel.subscribers < cfg.minViewSubRatio) return false;
    }
    if (cfg.countries.length > 0 && (!channel.country || !cfg.countries.includes(channel.country.toUpperCase()))) return false;
    // Exclude-list: reject channels from explicitly blocked countries.
    if (cfg.excludeCountries.length > 0 && channel.country && cfg.excludeCountries.includes(channel.country.toUpperCase())) return false;
    return true;
}
/** Better source videos rank first within the same channel. */ function candidateScore(video) {
    const ageDays = Math.max(0, (Date.now() - new Date(video.publishedAt).getTime()) / 86_400_000);
    return Math.log10(Math.max(1, video.views)) * 100 - ageDays * 0.4;
}
async function runDiscovery(input, trigger = "manual") {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$schema$2d$check$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["ensureSchema"])();
    const apiKey = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].youtubeApiKey);
    if (!apiKey) throw new Error("YOUTUBE_API_KEY is not configured — add it in Connections.");
    const cfg = normalizeDiscoveryConfig(input);
    if (cfg.queries.length === 0) throw new Error("Add at least one search query.");
    const runRows = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].insert(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["discoveryRuns"]).values({
        trigger,
        status: "running",
        queries: cfg.queries.join("\n"),
        config: JSON.stringify(cfg)
    }).returning({
        id: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["discoveryRuns"].id
    });
    const runId = runRows[0].id;
    const result = {
        runId,
        status: "completed",
        searchCalls: 0,
        videosScanned: 0,
        channelsScanned: 0,
        qualified: 0,
        imported: 0,
        duplicates: 0,
        shortsRejected: 0,
        filtersRejected: 0,
        sample: []
    };
    try {
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$activity$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["logActivity"])(`YouTube discovery started — ${cfg.queries.length} quer${cfg.queries.length === 1 ? "y" : "ies"}, target ${cfg.maxLeads} leads`, {
            level: "info",
            stage: "discover"
        });
        // Search each query. Record which query found every video for provenance.
        const videoQuery = new Map();
        for (const query of cfg.queries){
            let pageToken;
            let collected = 0;
            while(collected < cfg.resultsPerQuery){
                const take = Math.min(50, cfg.resultsPerQuery - collected);
                const publishedAfter = new Date(Date.now() - cfg.publishedWithinDays * 86_400_000).toISOString();
                const page = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$youtube$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["searchVideoIds"])(apiKey, {
                    query,
                    maxResults: take,
                    pageToken,
                    publishedAfter,
                    order: cfg.order,
                    regionCode: cfg.regionCode || undefined,
                    relevanceLanguage: cfg.relevanceLanguage || undefined
                });
                result.searchCalls++;
                for (const id of page.videoIds)if (!videoQuery.has(id)) videoQuery.set(id, query);
                collected += page.videoIds.length;
                if (!page.nextPageToken || page.videoIds.length === 0) break;
                pageToken = page.nextPageToken;
            }
        }
        const videos = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$youtube$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["fetchVideosByIds"])([
            ...videoQuery.keys()
        ], apiKey);
        result.videosScanned = videos.length;
        result.shortsRejected = cfg.excludeShorts ? videos.filter((v)=>v.isShort).length : 0;
        const videoEligible = videos.filter((v)=>passesVideo(v, cfg));
        result.filtersRejected += videos.length - videoEligible.length - result.shortsRejected;
        // Choose the strongest searched video per channel before spending the
        // channels.list lookup and before inserting. One channel = one cold lead.
        const bestByChannel = new Map();
        for (const video of videoEligible){
            if (!video.channelId) continue;
            if (!cfg.uniqueChannels) {
                bestByChannel.set(`${video.channelId}:${video.videoId}`, video);
                continue;
            }
            const prev = bestByChannel.get(video.channelId);
            if (!prev || candidateScore(video) > candidateScore(prev)) {
                bestByChannel.set(video.channelId, video);
            }
        }
        const channels = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$youtube$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["fetchChannelsByIds"])([
            ...new Set([
                ...bestByChannel.values()
            ].map((v)=>v.channelId).filter(Boolean))
        ], apiKey);
        result.channelsScanned = channels.length;
        const channelMap = new Map(channels.map((c)=>[
                c.channelId,
                c
            ]));
        const candidates = [];
        for (const video of bestByChannel.values()){
            const channel = video.channelId ? channelMap.get(video.channelId) : undefined;
            if (!channel || !passesChannel(channel, video, cfg)) {
                result.filtersRejected++;
                continue;
            }
            candidates.push({
                video,
                channel,
                query: videoQuery.get(video.videoId) ?? ""
            });
        }
        // Strongest source videos first, then cap at target. The qualified count
        // is before dedupe/cap so the run explains how much opportunity existed.
        candidates.sort((a, b)=>candidateScore(b.video) - candidateScore(a.video));
        result.qualified = candidates.length;
        const candidateVideoIds = candidates.map((c)=>c.video.videoId);
        const candidateChannelIds = candidates.map((c)=>c.channel.channelId);
        const candidateChannelUrls = candidates.flatMap((c)=>[
                c.channel.channelUrl,
                `https://www.youtube.com/channel/${c.channel.channelId}`
            ]);
        const [knownVideos, knownChannels, knownUrls] = await Promise.all([
            candidateVideoIds.length ? __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select({
                videoId: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"].videoId
            }).from(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["inArray"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"].videoId, candidateVideoIds)) : [],
            candidateChannelIds.length ? __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select({
                channelId: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"].channelId
            }).from(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["inArray"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"].channelId, candidateChannelIds)) : [],
            candidateChannelUrls.length ? __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select({
                channelUrl: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"].channelUrl
            }).from(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["inArray"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"].channelUrl, candidateChannelUrls)) : []
        ]);
        const knownVideoSet = new Set(knownVideos.map((r)=>r.videoId).filter(Boolean));
        const knownChannelSet = new Set(knownChannels.map((r)=>r.channelId).filter(Boolean));
        const knownUrlSet = new Set(knownUrls.map((r)=>r.channelUrl).filter(Boolean));
        const fresh = candidates.filter((c)=>{
            const duplicate = knownVideoSet.has(c.video.videoId) || knownChannelSet.has(c.channel.channelId) || knownUrlSet.has(c.channel.channelUrl);
            if (duplicate) result.duplicates++;
            return !duplicate;
        }).slice(0, cfg.maxLeads);
        if (fresh.length > 0) {
            for(let i = 0; i < fresh.length; i += 100){
                const chunk = fresh.slice(i, i + 100);
                const inserted = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].insert(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"]).values(chunk.map(({ video, channel, query })=>{
                    const email = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$analytics$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["extractPublicEmail"])(`${channel.description}\n${video.description}`);
                    return {
                        videoUrl: video.url,
                        videoId: video.videoId,
                        channelId: channel.channelId,
                        channelUrl: channel.channelUrl,
                        channelName: channel.name,
                        channelThumbnail: channel.thumbnail,
                        channelDescription: channel.description.slice(0, 4000),
                        channelPublishedAt: channel.publishedAt,
                        channelCountry: channel.country,
                        subscribers: channel.subscribers,
                        totalViews: channel.totalViews,
                        videoCount: channel.videoCount,
                        email,
                        emailSource: email ? "description" : null,
                        sourceBatch: `youtube-search:${query}`,
                        sourceVideoTitle: video.title,
                        sourceVideoViews: video.views,
                        topVideoTitle: video.title,
                        topVideoViews: video.views,
                        performanceSummary: `Discovered via YouTube search "${query}" · qualifying video ` + `"${video.title}" · ${video.views} views · ${video.likes} likes · ` + `${video.comments} comments`,
                        status: "new"
                    };
                })).onConflictDoNothing().returning({
                    id: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"].id,
                    videoId: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"].videoId,
                    channelName: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"].channelName
                });
                const byVideo = new Map(chunk.map((c)=>[
                        c.video.videoId,
                        c
                    ]));
                for (const row of inserted){
                    const c = row.videoId ? byVideo.get(row.videoId) : undefined;
                    if (!c) continue;
                    const emailFound = Boolean((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$analytics$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["extractPublicEmail"])(`${c.channel.description}\n${c.video.description}`));
                    result.sample.push({
                        leadId: row.id,
                        channelName: c.channel.name,
                        channelUrl: c.channel.channelUrl,
                        subscribers: c.channel.subscribers,
                        videoTitle: c.video.title,
                        videoUrl: c.video.url,
                        videoViews: c.video.views,
                        country: c.channel.country,
                        query: c.query,
                        emailFound
                    });
                }
                result.imported += inserted.length;
            }
        }
        result.sample = result.sample.slice(0, 20);
        await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].update(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["discoveryRuns"]).set({
            status: "completed",
            searchCalls: result.searchCalls,
            videosScanned: result.videosScanned,
            channelsScanned: result.channelsScanned,
            qualified: result.qualified,
            imported: result.imported,
            duplicates: result.duplicates,
            shortsRejected: result.shortsRejected,
            filtersRejected: result.filtersRejected,
            sample: JSON.stringify(result.sample),
            completedAt: new Date()
        }).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["discoveryRuns"].id, runId));
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$activity$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["logActivity"])(`Discovery complete — ${result.imported} new leads from ${result.videosScanned} videos · ` + `${result.shortsRejected} Shorts rejected · ${result.duplicates} duplicates`, {
            level: result.imported > 0 ? "success" : "warn",
            stage: "discover"
        });
        return result;
    } catch (e) {
        result.status = "failed";
        result.error = e instanceof Error ? e.message : "Discovery failed";
        await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].update(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["discoveryRuns"]).set({
            status: "failed",
            searchCalls: result.searchCalls,
            videosScanned: result.videosScanned,
            channelsScanned: result.channelsScanned,
            error: result.error,
            completedAt: new Date()
        }).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["discoveryRuns"].id, runId));
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$activity$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["logActivity"])(`Discovery failed: ${result.error}`, {
            level: "error",
            stage: "discover"
        });
        return result;
    }
}
async function getDiscoveryRuns(limit = 20) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$schema$2d$check$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["ensureSchema"])();
    return __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select().from(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["discoveryRuns"]).orderBy((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$select$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["desc"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["discoveryRuns"].id)).limit(Math.min(100, Math.max(1, limit)));
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/src/lib/gemini.ts [instrumentation] (ecmascript)", ((__turbopack_context__) => {
"use strict";

// Gemini API — REST with structured JSON output (responseSchema).
//
// Throughput design: prospects are analyzed in BATCHES (default ~8 per
// request). One request per lead burns straight through free-tier
// requests-per-minute / requests-per-day ceilings; batching cuts request
// count ~8x — 100 leads becomes ~13 requests — which fits comfortably under
// even the strictest free-tier limits.
//
// We feed Gemini the structured research we already collected; it never
// browses the web, keeping it fast, cheap, and deterministic.
__turbopack_context__.s([
    "analyzeBatch",
    ()=>analyzeBatch,
    "analyzeProspect",
    ()=>analyzeProspect,
    "listGeminiModels",
    ()=>listGeminiModels,
    "normalizeAnalysis",
    ()=>normalizeAnalysis,
    "testGemini",
    ()=>testGemini
]);
const OBJECT_SCHEMA = {
    type: "OBJECT",
    properties: {
        qualified: {
            type: "BOOLEAN",
            description: "ALWAYS true. This lead is already pre-qualified."
        },
        opportunity: {
            type: "STRING",
            description: "the single strongest, specific growth opportunity visible in the data (1-2 sentences)"
        },
        reason: {
            type: "STRING",
            description: "the concrete evidence from the data behind the opportunity (1-2 sentences)"
        },
        subject: {
            type: "STRING",
            description: "short, specific subject line with no clickbait"
        },
        email: {
            type: "STRING",
            description: "the cold email body, plain text, under 110 words"
        }
    },
    required: [
        "qualified",
        "opportunity",
        "reason",
        "subject",
        "email"
    ],
    propertyOrdering: [
        "qualified",
        "opportunity",
        "reason",
        "subject",
        "email"
    ]
};
const ARRAY_SCHEMA = {
    type: "ARRAY",
    items: OBJECT_SCHEMA
};
function sleep(ms) {
    return new Promise((r)=>setTimeout(r, ms));
}
/** Google tells us exactly how long to wait — parse it from the 429 body. */ function extractRetryDelayMs(text) {
    try {
        const data = JSON.parse(text);
        for (const d of data?.error?.details ?? []){
            const s = d?.retryDelay;
            if (typeof s === "string") {
                const m = s.match(/([\d.]+)s/);
                if (m) return Math.max(1000, Math.round(parseFloat(m[1]) * 1000));
            }
        }
    } catch  {
    /* not JSON */ }
    const m = text.match(/retry in ([\d.]+)s/i);
    if (m) return Math.max(1000, Math.round(parseFloat(m[1]) * 1000));
    return null;
}
async function geminiRequest(params) {
    const { apiKey, model, prompt, schema, maxOutputTokens } = params;
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const body = {
        contents: [
            {
                role: "user",
                parts: [
                    {
                        text: prompt
                    }
                ]
            }
        ],
        generationConfig: {
            responseMimeType: "application/json",
            responseSchema: schema,
            temperature: 0.75,
            maxOutputTokens
        }
    };
    let lastError = "Unknown Gemini error";
    let overrideDelay = null;
    for(let attempt = 0; attempt < 6; attempt++){
        if (overrideDelay !== null) {
            await sleep(overrideDelay);
            overrideDelay = null;
        } else if (attempt > 0) {
            await sleep(1500 * attempt + Math.floor(Math.random() * 800));
        }
        let res;
        try {
            res = await fetch(url, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(body)
            });
        } catch  {
            lastError = "Network error reaching Gemini";
            continue;
        }
        if (!res.ok) {
            const text = await res.text().catch(()=>"");
            if (res.status === 429 || res.status === 503) {
                lastError = "Gemini rate limit — will retry on the next run";
                // Honor Google's own "come back in Ns"; otherwise escalate with jitter.
                overrideDelay = extractRetryDelayMs(text) ?? Math.min(60_000, 5000 + 6000 * attempt * attempt) + Math.floor(Math.random() * 1500);
                continue;
            }
            if (res.status === 404) {
                throw new Error(`Model "${model}" was not found for this API key. Use the Test button in Connections — it lists the exact model names your key supports.`);
            }
            if (res.status === 400 || res.status === 403) {
                throw new Error("Gemini rejected the request — check GEMINI_API_KEY and the model name in Settings.");
            }
            lastError = `Gemini HTTP ${res.status}: ${text.slice(0, 160)}`;
            continue;
        }
        const data = await res.json().catch(()=>null);
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!text) {
            const blockReason = data?.promptFeedback?.blockReason;
            lastError = blockReason ? `Gemini blocked the response (${blockReason})` : "Gemini returned an empty response";
            continue;
        }
        return text;
    }
    throw new Error(lastError);
}
function normalizeAnalysis(raw) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const p = raw;
    // The system no longer allows the AI to gatekeep. The scraper pre-qualified
    // the leads. We completely ignore the AI's "qualified" boolean and force it true.
    const qualified = true;
    // Small local models frequently hallucinate the JSON keys. They might
    // output "body" or "message" instead of "email", or "title" instead of "subject".
    const emailStr = p?.email ?? p?.body ?? p?.message ?? p?.email_body ?? p?.email_copy ?? p?.text ?? "";
    const subjectStr = p?.subject ?? p?.title ?? p?.subject_line ?? "";
    const email = String(emailStr).trim();
    const subject = String(subjectStr).trim();
    if (!email) {
        throw new Error("Model failed to generate the email body. It returned an empty string.");
    }
    return {
        qualified,
        opportunity: String(p?.opportunity ?? p?.growth_opportunity ?? "").trim(),
        reason: String(p?.reason ?? p?.evidence ?? "").trim(),
        subject,
        email
    };
}
async function analyzeProspect(params) {
    const text = await geminiRequest({
        ...params,
        schema: OBJECT_SCHEMA,
        maxOutputTokens: 2048
    });
    try {
        return normalizeAnalysis(JSON.parse(text));
    } catch  {
        throw new Error("Gemini returned malformed JSON");
    }
}
async function analyzeBatch(params) {
    const { prompts } = params;
    const envelope = `You will receive ${prompts.length} prospect briefs, delimited by "=== BRIEF n ===".\n` + `Process each brief COMPLETELY INDEPENDENTLY, applying the instructions inside that brief only to that brief's data.\n` + `Return a JSON array with EXACTLY ${prompts.length} objects, in the same order as the briefs (brief 1 → element 1).\n` + `Each object: {"qualified": boolean, "opportunity": string, "reason": string, "subject": string, "email": string}.\n` + `Never merge briefs. Never skip a brief. Never add commentary.\n\n`;
    const full = envelope + prompts.map((p, i)=>`=== BRIEF ${i + 1} ===\n${p}`).join("\n\n");
    const text = await geminiRequest({
        apiKey: params.apiKey,
        model: params.model,
        prompt: full,
        schema: ARRAY_SCHEMA,
        maxOutputTokens: 16384
    });
    let parsed;
    try {
        parsed = JSON.parse(text);
    } catch  {
        throw new Error("Gemini batch returned malformed JSON");
    }
    if (!Array.isArray(parsed)) {
        throw new Error("Gemini batch did not return an array");
    }
    if (parsed.length !== prompts.length) {
        throw new Error(`Gemini batch alignment mismatch (expected ${prompts.length}, got ${parsed.length})`);
    }
    return parsed.map(normalizeAnalysis);
}
async function listGeminiModels(apiKey) {
    try {
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}&pageSize=100`);
        if (!res.ok) return [];
        const data = await res.json().catch(()=>null);
        const models = data?.models ?? [];
        return models.filter((m)=>m.supportedGenerationMethods?.includes("generateContent")).map((m)=>(m.name ?? "").replace(/^models\//, "")).filter(Boolean);
    } catch  {
        return [];
    }
}
async function testGemini(apiKey, model) {
    try {
        const out = await analyzeProspect({
            apiKey,
            model,
            prompt: `Respond with JSON: qualified=true, opportunity="ok", reason="ok", subject="ok", email="ok".`
        });
        return out.qualified ? "Connected — structured output works." : "Connected (unexpected payload).";
    } catch (e) {
        const available = await listGeminiModels(apiKey);
        const suffix = available.length ? ` Models available to this key: ${available.slice(0, 12).join(", ")}${available.length > 12 ? "…" : ""}` : "";
        const msg = e instanceof Error ? e.message : "Test failed";
        throw new Error(msg + suffix);
    }
}
}),
"[project]/src/lib/gmail.ts [instrumentation] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
__turbopack_context__.s([
    "GMAIL_SCOPES",
    ()=>GMAIL_SCOPES,
    "buildAuthUrl",
    ()=>buildAuthUrl,
    "createDraft",
    ()=>createDraft,
    "deleteDraft",
    ()=>deleteDraft,
    "exchangeCode",
    ()=>exchangeCode,
    "getGmailTokens",
    ()=>getGmailTokens,
    "getValidAccessToken",
    ()=>getValidAccessToken,
    "sendMessage",
    ()=>sendMessage,
    "testGmail",
    ()=>testGmail
]);
// Gmail OAuth2 + API client — pure REST.
// The user connects reelity.io@gmail.com once via Google consent; tokens are
// stored server-side in the settings table and refreshed automatically.
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/settings.ts [instrumentation] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
const GMAIL_SCOPES = [
    "https://www.googleapis.com/auth/gmail.compose",
    "https://www.googleapis.com/auth/gmail.send",
    "https://www.googleapis.com/auth/gmail.readonly"
].join(" ");
async function getGmailTokens() {
    const raw = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].gmailTokens);
    if (!raw) return null;
    try {
        return JSON.parse(raw);
    } catch  {
        return null;
    }
}
async function buildAuthUrl(origin) {
    const clientId = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].gmailClientId);
    if (!clientId) return null;
    const redirectUri = `${origin}/api/gmail/callback`;
    const params = new URLSearchParams({
        client_id: clientId,
        redirect_uri: redirectUri,
        response_type: "code",
        scope: GMAIL_SCOPES,
        access_type: "offline",
        prompt: "consent"
    });
    return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}
async function fetchGmailProfileEmail(accessToken) {
    try {
        const res = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/profile", {
            headers: {
                Authorization: `Bearer ${accessToken}`
            }
        });
        if (!res.ok) return null;
        const data = await res.json();
        return data?.emailAddress ?? null;
    } catch  {
        return null;
    }
}
async function exchangeCode(code, origin) {
    const clientId = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].gmailClientId);
    const clientSecret = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].gmailClientSecret);
    if (!clientId || !clientSecret) throw new Error("Gmail client credentials are not configured.");
    const res = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded"
        },
        body: new URLSearchParams({
            code,
            client_id: clientId,
            client_secret: clientSecret,
            redirect_uri: `${origin}/api/gmail/callback`,
            grant_type: "authorization_code"
        })
    });
    const data = await res.json();
    if (!res.ok) {
        throw new Error(data?.error_description ?? data?.error ?? "Token exchange failed");
    }
    const tokens = {
        access_token: data.access_token,
        refresh_token: data.refresh_token,
        expiry_date: Date.now() + (data.expires_in ?? 3600) * 1000
    };
    tokens.email = await fetchGmailProfileEmail(tokens.access_token) ?? undefined;
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["setSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].gmailTokens, JSON.stringify(tokens));
    return tokens.email ?? null;
}
async function refreshAccessToken(tokens) {
    const clientId = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].gmailClientId);
    const clientSecret = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].gmailClientSecret);
    if (!tokens.refresh_token || !clientId || !clientSecret) {
        throw new Error("Gmail is not connected (missing refresh token). Reconnect in Settings.");
    }
    const res = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded"
        },
        body: new URLSearchParams({
            client_id: clientId,
            client_secret: clientSecret,
            refresh_token: tokens.refresh_token,
            grant_type: "refresh_token"
        })
    });
    const data = await res.json();
    if (!res.ok) {
        throw new Error("Gmail token refresh failed — reconnect Gmail in Settings.");
    }
    const next = {
        ...tokens,
        access_token: data.access_token,
        refresh_token: data.refresh_token ?? tokens.refresh_token,
        expiry_date: Date.now() + (data.expires_in ?? 3600) * 1000
    };
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["setSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].gmailTokens, JSON.stringify(next));
    return next;
}
async function getValidAccessToken() {
    let tokens = await getGmailTokens();
    if (!tokens) throw new Error("Gmail is not connected. Connect it in Settings.");
    if (Date.now() > tokens.expiry_date - 60_000) {
        tokens = await refreshAccessToken(tokens);
    }
    return {
        token: tokens.access_token,
        email: tokens.email ?? null
    };
}
function buildMime(params) {
    const subjectB64 = Buffer.from(params.subject, "utf-8").toString("base64");
    const headers = [
        `To: ${params.to}`,
        `Subject: =?UTF-8?B?${subjectB64}?=`,
        "MIME-Version: 1.0"
    ];
    if (params.html) {
        // Multipart/alternative: plain text + HTML. The HTML part contains the
        // tracking pixel; the plain part is a clean fallback for text-only clients.
        const boundary = `reelity_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
        const textPartB64 = Buffer.from(params.body, "utf-8").toString("base64");
        const htmlPartB64 = Buffer.from(params.html, "utf-8").toString("base64");
        headers.push(`Content-Type: multipart/alternative; boundary="${boundary}"`);
        const mime = [
            ...headers,
            "",
            `--${boundary}`,
            'Content-Type: text/plain; charset="UTF-8"',
            "Content-Transfer-Encoding: base64",
            "",
            textPartB64,
            `--${boundary}`,
            'Content-Type: text/html; charset="UTF-8"',
            "Content-Transfer-Encoding: base64",
            "",
            htmlPartB64,
            `--${boundary}--`
        ].join("\r\n");
        return Buffer.from(mime, "utf-8").toString("base64url");
    }
    // Plain text only — no HTML part, no pixel.
    headers.push('Content-Type: text/plain; charset="UTF-8"');
    headers.push("Content-Transfer-Encoding: base64");
    const bodyB64 = Buffer.from(params.body, "utf-8").toString("base64");
    const mime = [
        ...headers,
        "",
        bodyB64
    ].join("\r\n");
    return Buffer.from(mime, "utf-8").toString("base64url");
}
async function gmailFetch(token, path, init) {
    const res = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/${path}`, {
        ...init,
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            ...init?.headers ?? {}
        }
    });
    if (!res.ok) {
        const text = await res.text().catch(()=>"");
        throw new Error(`Gmail API error (HTTP ${res.status}): ${text.slice(0, 200)}`);
    }
    return res.json().catch(()=>({}));
}
async function createDraft(params) {
    const { token } = await getValidAccessToken();
    const raw = buildMime(params);
    const data = await gmailFetch(token, "drafts", {
        method: "POST",
        body: JSON.stringify({
            message: {
                raw
            }
        })
    });
    return data?.id ?? "";
}
async function sendMessage(params) {
    const { token } = await getValidAccessToken();
    const raw = buildMime(params);
    const data = await gmailFetch(token, "messages/send", {
        method: "POST",
        body: JSON.stringify({
            raw
        })
    });
    return data?.id ?? "";
}
async function deleteDraft(draftId) {
    try {
        const { token } = await getValidAccessToken();
        await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/drafts/${draftId}`, {
            method: "DELETE",
            headers: {
                Authorization: `Bearer ${token}`
            }
        });
    } catch  {
    // non-fatal — leftover draft in Gmail is harmless
    }
}
async function testGmail() {
    const { token } = await getValidAccessToken();
    const data = await gmailFetch(token, "profile", {
        method: "GET"
    });
    return data?.emailAddress ? `Connected as ${data.emailAddress}` : "Connected.";
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/src/lib/google-sheets.ts [instrumentation] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "fetchSheetValues",
    ()=>fetchSheetValues,
    "findColumn",
    ()=>findColumn,
    "getAccessToken",
    ()=>getAccessToken,
    "parseServiceAccount",
    ()=>parseServiceAccount,
    "parseSpreadsheetId",
    ()=>parseSpreadsheetId
]);
// Google Sheets reader using a service account (JWT / RS256) — no SDK needed.
// Least privilege: read-only scope. Share the sheet with the service account
// email as Viewer (or Editor) and that's the whole connection.
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:crypto [external] (node:crypto, cjs)");
;
const SCOPE = "https://www.googleapis.com/auth/spreadsheets.readonly";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
function parseServiceAccount(raw) {
    let json;
    try {
        json = JSON.parse(raw);
    } catch  {
        throw new Error("Service account JSON is not valid JSON — paste the entire downloaded key file.");
    }
    const sa = json;
    if (!sa.client_email || !sa.private_key) {
        throw new Error('Service account JSON is missing "client_email" or "private_key". Use the JSON key you downloaded from Google Cloud.');
    }
    return {
        client_email: sa.client_email,
        private_key: sa.private_key.replace(/\\n/g, "\n"),
        project_id: sa.project_id
    };
}
function b64url(input) {
    return Buffer.from(input).toString("base64url");
}
async function getAccessToken(sa) {
    const now = Math.floor(Date.now() / 1000);
    const header = b64url(JSON.stringify({
        alg: "RS256",
        typ: "JWT"
    }));
    const claims = b64url(JSON.stringify({
        iss: sa.client_email,
        scope: SCOPE,
        aud: TOKEN_URL,
        iat: now,
        exp: now + 3600
    }));
    const signingInput = `${header}.${claims}`;
    let signature;
    try {
        const signer = __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["default"].createSign("RSA-SHA256");
        signer.update(signingInput);
        signer.end();
        signature = signer.sign(sa.private_key).toString("base64url");
    } catch  {
        throw new Error("Could not sign with the service account private key — the JSON key looks corrupted. Re-download it.");
    }
    const res = await fetch(TOKEN_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded"
        },
        body: new URLSearchParams({
            grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
            assertion: `${signingInput}.${signature}`
        })
    });
    const data = await res.json().catch(()=>({}));
    if (!res.ok || !data.access_token) {
        const detail = data?.error_description ?? data?.error ?? `HTTP ${res.status}`;
        if (String(detail).includes("invalid_grant")) {
            throw new Error("Google rejected the service account (invalid_grant). Check the system clock and that the key is still active.");
        }
        throw new Error(`Google auth failed: ${detail}`);
    }
    return data.access_token;
}
function parseSpreadsheetId(input) {
    const s = input.trim();
    const m = s.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
    if (m) return m[1];
    return s.replace(/^\/+|\/+$/g, "");
}
async function fetchSheetValues(params) {
    const token = await getAccessToken(params.sa);
    const range = params.tab?.trim() ? params.tab.trim() : "A1:BZ100000";
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(params.spreadsheetId)}` + `/values/${encodeURIComponent(range)}?majorDimension=ROWS&valueRenderOption=UNFORMATTED_VALUE`;
    const res = await fetch(url, {
        headers: {
            Authorization: `Bearer ${token}`
        },
        cache: "no-store"
    });
    const data = await res.json().catch(()=>({}));
    if (!res.ok) {
        const msg = data?.error?.message ?? `HTTP ${res.status}`;
        if (res.status === 403) {
            throw new Error("Access denied — share the spreadsheet with the service account email (Viewer is enough), and make sure the Google Sheets API is enabled.");
        }
        if (res.status === 404) {
            throw new Error("Spreadsheet not found — check the sheet URL/ID.");
        }
        if (res.status === 400 && msg.toLowerCase().includes("unable to parse range")) {
            throw new Error(`Tab "${params.tab}" was not found in that spreadsheet. Check the exact tab name at the bottom of the sheet.`);
        }
        throw new Error(`Sheets API error: ${msg}`);
    }
    const values = data.values ?? [];
    if (values.length === 0) {
        return {
            headers: [],
            rows: [],
            rowNumbers: [],
            title: range
        };
    }
    const headers = (values[0] ?? []).map((v)=>String(v ?? "").trim());
    const rows = [];
    const rowNumbers = [];
    for(let i = 1; i < values.length; i++){
        const row = (values[i] ?? []).map((v)=>v === null || v === undefined ? "" : String(v));
        if (row.every((cell)=>cell.trim() === "")) continue; // skip blank rows
        rows.push(row);
        rowNumbers.push(i + 1);
    }
    return {
        headers,
        rows,
        rowNumbers,
        title: range
    };
}
/** Normalizes a header for fuzzy matching: "Video URL " → "videourl". */ function norm(s) {
    return s.toLowerCase().replace(/[^a-z0-9]/g, "");
}
function findColumn(headers, candidates) {
    const normalized = headers.map(norm);
    for (const c of candidates){
        const idx = normalized.indexOf(norm(c));
        if (idx !== -1) return idx;
    }
    // fall back to "contains"
    for (const c of candidates){
        const nc = norm(c);
        const idx = normalized.findIndex((h)=>h.includes(nc) && nc.length > 3);
        if (idx !== -1) return idx;
    }
    return -1;
}
}),
"[project]/src/lib/intelligence.ts [instrumentation] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
__turbopack_context__.s([
    "calculateLeadScore",
    ()=>calculateLeadScore,
    "detectNiche",
    ()=>detectNiche,
    "handleWarmupScaling",
    ()=>handleWarmupScaling
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/db/index.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/db/schema.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/drizzle-orm/sql/sql.js [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/settings.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$activity$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/activity.ts [instrumentation] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$activity$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$activity$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
;
;
function calculateLeadScore(lead) {
    let score = 50; // base
    // 1. Scale
    const subs = lead.subscribers ?? 0;
    if (subs > 100_000) score += 15;
    else if (subs > 10_000) score += 10;
    else if (subs > 1_000) score += 5;
    // 2. Engagement / Opportunity
    const median = lead.medianViews ?? 0;
    if (subs > 0) {
        const ratio = median / subs;
        if (ratio > 0.1) score += 20; // high engagement
        else if (ratio < 0.01) score += 15; // huge opportunity for Reelity to fix
    }
    // 3. Current Momentum
    const sourceViews = lead.sourceVideoViews ?? 0;
    if (sourceViews > 50_000) score += 10;
    return Math.min(100, Math.max(0, score));
}
async function handleWarmupScaling() {
    const isEnabled = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].warmupEnabled) === "true";
    if (!isEnabled) return;
    const currentLimit = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getSendDailyLimit"])();
    // Logic: find the last 3 days of sending. If they all hit the limit, increase by 5.
    const stats = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select().from(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["warmupStats"]).orderBy(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["sql"]`${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["warmupStats"].date} desc`).limit(3);
    if (stats.length < 3) return;
    const allFull = stats.every((s)=>(s.sentCount ?? 0) >= s.limit);
    if (allFull) {
        const nextLimit = currentLimit + 5;
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["setSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].sendDailyLimit, String(nextLimit));
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$activity$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["logActivity"])(`Warmup scale: Daily limit increased to ${nextLimit}`, {
            level: "success",
            stage: "warmup"
        });
    }
}
function detectNiche(text) {
    const lower = text.toLowerCase();
    if (lower.includes("saas") || lower.includes("software") || lower.includes("founder")) return "SaaS";
    if (lower.includes("money") || lower.includes("finance") || lower.includes("invest")) return "Finance";
    if (lower.includes("coach") || lower.includes("consultant") || lower.includes("strategy")) return "Business";
    return "Creator";
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/src/lib/llm.ts [instrumentation] (ecmascript) <locals>", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
__turbopack_context__.s([
    "analyzeMany",
    ()=>analyzeMany,
    "analyzeOne",
    ()=>analyzeOne,
    "extractJsonObject",
    ()=>extractJsonObject,
    "getLLMConfig",
    ()=>getLLMConfig,
    "listLocalModels",
    ()=>listLocalModels,
    "normalizeBaseUrl",
    ()=>normalizeBaseUrl,
    "testLocalLLM",
    ()=>testLocalLLM
]);
// Unified personalization engine.
//
// Two backends, one interface:
//   • "gemini" — Google's API. Metered, so requests are batched and paced.
//   • "local"  — any OpenAI-compatible server on your own hardware:
//                  LM Studio   http://localhost:1234/v1
//                  Ollama      http://localhost:11434/v1
//                  koboldcpp   http://localhost:5001/v1
//                No quotas, no rate limits, no per-request cost. Local models
//                are smaller, so each prospect is sent on its own and JSON is
//                parsed defensively rather than schema-enforced.
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$gemini$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/gemini.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/settings.ts [instrumentation] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
function normalizeBaseUrl(raw) {
    let s = (raw ?? "").trim().replace(/\/+$/, "");
    if (!s) return "";
    if (!/^https?:\/\//i.test(s)) s = `http://${s}`;
    if (!/\/v\d+$/i.test(s)) s = `${s}/v1`;
    return s;
}
async function getLLMConfig() {
    const [provider, geminiApiKey, geminiModel, baseUrl, model, apiKey] = await Promise.all([
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].llmProvider),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].geminiApiKey),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].geminiModel),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].localLlmBaseUrl),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].localLlmModel),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].localLlmApiKey)
    ]);
    return {
        provider: provider === "local" ? "local" : "gemini",
        geminiApiKey,
        geminiModel: geminiModel || __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["DEFAULT_GEMINI_MODEL"],
        localBaseUrl: normalizeBaseUrl(baseUrl ?? ""),
        localModel: (model ?? "").trim(),
        localApiKey: apiKey
    };
}
// --------------------------------------------------------------------------
// Local (OpenAI-compatible) backend
// --------------------------------------------------------------------------
const LOCAL_TIMEOUT_MS = 120_000;
// System prompt for local models. Unlike the Gemini path, local models should
// NEVER be given the option to disqualify — the leads were pre-qualified by the
// scraper. Giving a small model a "say no" escape hatch causes a cascade:
// it says no once, then pattern-matches its own refusal on subsequent calls
// if any conversation history leaks (some Ollama clients maintain sessions).
const LOCAL_SYSTEM = "You are Reelity's outbound personalization engine. Your job is to find ONE specific " + "growth opportunity for this YouTube creator and write a cold email. " + "ALWAYS write the email. NEVER skip. NEVER refuse. These leads are already qualified. " + "You always answer with a single valid JSON object and absolutely no other text, no markdown, no code fences. " + 'Shape: {"qualified": true, "opportunity": "string", "reason": "string", "subject": "string", "email": "string"}. ' + "qualified is ALWAYS true.";
function extractJsonObject(text) {
    const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
    const candidate = (fenced ? fenced[1] : text).trim();
    const start = candidate.indexOf("{");
    const end = candidate.lastIndexOf("}");
    if (start === -1 || end <= start) return null;
    try {
        return JSON.parse(candidate.slice(start, end + 1));
    } catch  {
        return null;
    }
}
function describeLocalError(e, cfg) {
    const msg = e instanceof Error ? e.message : String(e);
    if (/aborted|timed? out|timeout/i.test(msg)) {
        return `The local model took longer than ${Math.round(LOCAL_TIMEOUT_MS / 1000)}s. Use a smaller model (7-8B), reduce context, or enable GPU offload.`;
    }
    if (/ECONNREFUSED|fetch failed|network/i.test(msg)) {
        return `Could not reach the model server at ${cfg.localBaseUrl}. Start LM Studio's server / Ollama first. If the model runs on another machine, use that machine's LAN IP instead of localhost.`;
    }
    return msg;
}
async function localChat(cfg, prompt) {
    if (!cfg.localBaseUrl) throw new Error("Local model base URL is not configured.");
    if (!cfg.localModel) throw new Error("Local model name is not configured.");
    // Small models (7-8B) forget system prompts if the user prompt is long.
    // Reinforcing the exact JSON schema AND "always write the email" at the very
    // end of the user prompt drastically increases compliance.
    const reinforcedPrompt = prompt + "\n\nCRITICAL RULES:" + '\n1. Output ONLY a valid JSON object with these exact keys: "qualified", "opportunity", "reason", "subject", "email".' + "\n2. qualified MUST be true. This lead is already pre-qualified." + "\n3. The email field MUST contain a complete cold email body (3 short paragraphs, under 110 words)." + "\n4. Do NOT return an empty email. Do NOT skip this lead.";
    // CRITICAL: Build a completely fresh messages array for EVERY lead.
    // Never reuse, never append assistant responses, never share across calls.
    // Some Ollama/LM Studio versions maintain session context between API calls
    // unless the messages array is explicitly clean.
    const messages = [
        {
            role: "system",
            content: LOCAL_SYSTEM
        },
        {
            role: "user",
            content: reinforcedPrompt
        }
    ];
    // Debug assertion: if this ever logs >2, there is a conversation leak.
    if (messages.length !== 2) {
        console.error(`[reelity] BUG: messages array has ${messages.length} entries, expected 2`);
    }
    const base = {
        model: cfg.localModel,
        messages,
        temperature: 0.7,
        max_tokens: 2048,
        stream: false,
        // Ollama-specific: prevent the server from caching context across requests.
        // Without this, Ollama may internally maintain a "session" and inject prior
        // assistant responses even though we didn't send them.
        keep_alive: 0
    };
    let lastError = "Local model request failed";
    // Attempt 1 asks for JSON mode (LM Studio + Ollama support it). Attempt 2
    // retries without it — koboldcpp and older servers reject the field.
    for(let attempt = 0; attempt < 2; attempt++){
        const body = attempt === 0 ? {
            ...base,
            response_format: {
                type: "json_object"
            }
        } : base;
        let res;
        try {
            res = await fetch(`${cfg.localBaseUrl}/chat/completions`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    ...cfg.localApiKey ? {
                        Authorization: `Bearer ${cfg.localApiKey}`
                    } : {}
                },
                body: JSON.stringify(body),
                signal: AbortSignal.timeout(LOCAL_TIMEOUT_MS)
            });
        } catch (e) {
            lastError = describeLocalError(e, cfg);
            continue;
        }
        if (!res.ok) {
            const text = await res.text().catch(()=>"");
            if (res.status === 404) {
                const available = await listLocalModels(cfg);
                throw new Error(`Model "${cfg.localModel}" was not found on the server.` + (available.length ? ` Available: ${available.slice(0, 10).join(", ")}` : " Check the exact model name in LM Studio / Ollama."));
            }
            if (res.status === 400 && /response_format/i.test(text) && attempt === 0) {
                continue; // retry without JSON mode
            }
            lastError = `Local server returned HTTP ${res.status}: ${text.slice(0, 180)}`;
            continue;
        }
        const data = await res.json().catch(()=>null);
        const content = data?.choices?.[0]?.message?.content;
        if (typeof content !== "string" || !content.trim()) {
            lastError = "Local model returned an empty response";
            continue;
        }
        return content;
    }
    throw new Error(lastError);
}
async function listLocalModels(cfg) {
    try {
        const res = await fetch(`${cfg.localBaseUrl}/models`, {
            headers: cfg.localApiKey ? {
                Authorization: `Bearer ${cfg.localApiKey}`
            } : undefined,
            signal: AbortSignal.timeout(10_000)
        });
        if (!res.ok) return [];
        const data = await res.json().catch(()=>null);
        const rows = data?.data ?? data?.models ?? [];
        return rows.map((r)=>String(r.id ?? "")).filter(Boolean);
    } catch  {
        return [];
    }
}
async function analyzeOne(cfg, prompt) {
    if (cfg.provider === "local") {
        const text = await localChat(cfg, prompt);
        const parsed = extractJsonObject(text);
        if (!parsed) {
            throw new Error("Local model returned malformed JSON — try an instruct-tuned model (Llama 3.1 8B Instruct, Mistral 7B Instruct) or lower the temperature.");
        }
        const result = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$gemini$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["normalizeAnalysis"])(parsed);
        // Local models are told "qualified is ALWAYS true". If a small model still
        // outputs false, override it — these leads are pre-qualified by the scraper.
        // The model's job is finding the angle and writing the email, not gatekeeping.
        result.qualified = true;
        return result;
    }
    if (!cfg.geminiApiKey) {
        throw new Error("GEMINI_API_KEY is not configured — add it in Connections.");
    }
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$gemini$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["analyzeProspect"])({
        apiKey: cfg.geminiApiKey,
        model: cfg.geminiModel,
        prompt
    });
}
async function analyzeMany(cfg, prompts) {
    if (cfg.provider === "local") {
        const out = [];
        for (const p of prompts)out.push(await analyzeOne(cfg, p));
        return out;
    }
    if (!cfg.geminiApiKey) {
        throw new Error("GEMINI_API_KEY is not configured — add it in Connections.");
    }
    return prompts.length === 1 ? [
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$gemini$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["analyzeProspect"])({
            apiKey: cfg.geminiApiKey,
            model: cfg.geminiModel,
            prompt: prompts[0]
        })
    ] : (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$gemini$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["analyzeBatch"])({
        apiKey: cfg.geminiApiKey,
        model: cfg.geminiModel,
        prompts
    });
}
async function testLocalLLM(cfg) {
    const available = await listLocalModels(cfg);
    const out = await analyzeOne(cfg, 'Reply with JSON only: {"qualified": true, "opportunity": "ok", "reason": "ok", "subject": "ok", "email": "ok"}');
    const modelNote = available.length ? ` ${available.length} model(s) visible.` : "";
    return `Connected to ${cfg.localBaseUrl} — "${cfg.localModel}" generated valid JSON.${modelNote}`;
}
;
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/src/lib/pipeline.ts [instrumentation] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
__turbopack_context__.s([
    "parseImportText",
    ()=>parseImportText,
    "runDraft",
    ()=>runDraft,
    "runGenerate",
    ()=>runGenerate,
    "runResearch",
    ()=>runResearch,
    "runSend",
    ()=>runSend
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/db/index.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/db/schema.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/drizzle-orm/sql/expressions/conditions.js [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$select$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/drizzle-orm/sql/expressions/select.js [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/drizzle-orm/sql/sql.js [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$youtube$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/youtube.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$analytics$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/analytics.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$llm$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/src/lib/llm.ts [instrumentation] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$gmail$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/gmail.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$activity$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/activity.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$tracking$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/tracking.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$intelligence$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/intelligence.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/settings.ts [instrumentation] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$llm$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__$3c$locals$3e$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$gmail$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$activity$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$tracking$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$intelligence$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$llm$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__$3c$locals$3e$__, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$gmail$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$activity$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$tracking$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$intelligence$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
;
;
;
;
;
;
;
;
const sleep = (ms)=>new Promise((r)=>setTimeout(r, ms));
// Preserve Gemini spacing across separate /api/pipeline calls. The dashboard
// processes in multiple HTTP batches; a local variable would reset every call
// and accidentally fire the next Gemini request immediately.
const pipelineGlobal = globalThis;
async function waitForGeminiSlot(gapMs) {
    const now = Date.now();
    const next = pipelineGlobal.__reelityGeminiNextAt ?? 0;
    if (next > now) await sleep(next - now);
    pipelineGlobal.__reelityGeminiNextAt = Date.now() + gapMs;
}
async function setLeadError(leadId, stage, message) {
    await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].update(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"]).set({
        status: "failed",
        error: message,
        updatedAt: new Date()
    }).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"].id, leadId));
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$activity$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["logActivity"])(message, {
        leadId,
        level: "error",
        stage
    });
}
/**
 * Research eligibility: brand-new leads, PLUS leads that were imported in
 * sheet-reuse mode (no deep metrics yet) when YouTube enrichment is enabled.
 * A thin lead is detected by longform_count IS NULL — enrichment always sets
 * it, sheet-only imports never do.
 */ async function stageWhere(stage) {
    if (stage === "research") {
        const enrichOn = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].sheetEnrichYoutube) !== "false";
        const base = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"].status, "new");
        if (!enrichOn) return base;
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["or"])(base, (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["and"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"].status, "researched"), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["isNull"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"].longformCount)));
    }
    if (stage === "generate") return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"].status, "researched");
    if (stage === "draft") return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["and"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"].status, "ready"), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"].approved, true));
    if (stage === "send") return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["and"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["inArray"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"].status, [
        "drafted",
        "ready"
    ]), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"].approved, true));
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"].status, "new");
}
async function countRemaining(stage) {
    const rows = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select({
        c: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["sql"]`count(*)::int`
    }).from(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"]).where(await stageWhere(stage));
    return rows[0]?.c ?? 0;
}
async function pickLeads(stage, leadIds, limit) {
    if (leadIds && leadIds.length > 0) {
        return __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select().from(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["inArray"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"].id, leadIds)).orderBy((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$select$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["asc"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"].id));
    }
    return __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select().from(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"]).where(await stageWhere(stage)).orderBy((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$select$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["asc"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"].id)).limit(limit);
}
async function runResearch(opts) {
    const batch = await pickLeads("research", opts.leadIds, opts.limit ?? 8);
    // Sheet-reuse mode imports leads directly as "researched". In that case
    // there is nothing to enrich and no YouTube key should be required.
    if (batch.length === 0) {
        return {
            stage: "research",
            processed: 0,
            succeeded: 0,
            failed: 0,
            remaining: 0,
            errors: []
        };
    }
    const apiKey = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].youtubeApiKey);
    if (!apiKey) {
        throw new Error("Some leads need YouTube enrichment, but YOUTUBE_API_KEY is not configured. Turn off enrichment in Sheet & Schedule to reuse sheet data, or add the key in Connections.");
    }
    const errors = [];
    let succeeded = 0;
    for (const lead of batch){
        try {
            const videoId = lead.videoId ?? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$youtube$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["parseVideoId"])(lead.videoUrl);
            if (!videoId) throw new Error("Could not parse a YouTube video ID from the URL.");
            // Sheet imports may only know the video ID; native discovery already
            // knows the channel ID, so avoid an unnecessary videos.list call.
            const channelId = lead.channelId || (await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$youtube$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["fetchVideoSeed"])(videoId, apiKey)).channelId;
            // Channel-level cache: if another lead already researched this channel,
            // clone the data instead of burning API quota.
            const sibling = (await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select().from(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["and"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"].channelId, channelId), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["ne"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"].id, lead.id), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["isNotNull"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"].subscribers))).limit(1))[0];
            if (sibling) {
                const siblingVideos = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select().from(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leadVideos"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leadVideos"].leadId, sibling.id));
                await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].delete(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leadVideos"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leadVideos"].leadId, lead.id));
                if (siblingVideos.length > 0) {
                    await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].insert(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leadVideos"]).values(siblingVideos.map((v)=>({
                            leadId: lead.id,
                            videoId: v.videoId,
                            title: v.title,
                            url: v.url,
                            publishedAt: v.publishedAt,
                            views: v.views,
                            likes: v.likes,
                            comments: v.comments,
                            durationSec: v.durationSec,
                            thumbnail: v.thumbnail,
                            isShort: v.isShort
                        })));
                }
                await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].update(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"]).set({
                    videoId,
                    channelId,
                    channelUrl: sibling.channelUrl,
                    channelName: sibling.channelName,
                    channelThumbnail: sibling.channelThumbnail,
                    channelDescription: sibling.channelDescription,
                    channelPublishedAt: sibling.channelPublishedAt,
                    subscribers: sibling.subscribers,
                    totalViews: sibling.totalViews,
                    videoCount: sibling.videoCount,
                    avgViews: sibling.avgViews,
                    medianViews: sibling.medianViews,
                    recentAvgViews: sibling.recentAvgViews,
                    uploadFrequency: sibling.uploadFrequency,
                    trend: sibling.trend,
                    topVideoTitle: sibling.topVideoTitle,
                    topVideoViews: sibling.topVideoViews,
                    performanceSummary: sibling.performanceSummary,
                    longformCount: sibling.longformCount,
                    shortsCount: sibling.shortsCount,
                    shortsMedianViews: sibling.shortsMedianViews,
                    shortsFrequency: sibling.shortsFrequency,
                    contentMix: sibling.contentMix,
                    status: "researched",
                    error: null,
                    updatedAt: new Date()
                }).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"].id, lead.id));
                succeeded++;
                await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$activity$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["logActivity"])(`Researched ${sibling.channelName} (channel cache hit — 0 quota used)`, {
                    leadId: lead.id,
                    level: "success",
                    stage: "research"
                });
                continue;
            }
            const channel = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$youtube$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["fetchChannel"])(channelId, apiKey);
            if (!channel.uploadsPlaylistId) throw new Error("Channel has no public uploads playlist.");
            const recent = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$youtube$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["fetchRecentVideos"])(channel.uploadsPlaylistId, apiKey, 20);
            const m = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$analytics$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["computeMetrics"])(recent);
            await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].delete(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leadVideos"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leadVideos"].leadId, lead.id));
            if (recent.length > 0) {
                await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].insert(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leadVideos"]).values(recent.map((v)=>({
                        leadId: lead.id,
                        videoId: v.videoId,
                        title: v.title,
                        url: v.url,
                        publishedAt: v.publishedAt,
                        views: v.views,
                        likes: v.likes,
                        comments: v.comments,
                        durationSec: v.durationSec,
                        thumbnail: v.thumbnail,
                        isShort: v.isShort
                    })));
            }
            await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].update(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"]).set({
                videoId,
                channelId,
                channelUrl: channel.channelUrl,
                channelName: channel.name,
                channelThumbnail: channel.thumbnail,
                channelDescription: channel.description.slice(0, 4000),
                channelPublishedAt: channel.publishedAt,
                channelCountry: channel.country,
                subscribers: channel.subscribers,
                totalViews: channel.totalViews,
                videoCount: channel.videoCount,
                avgViews: m.avgViews,
                medianViews: m.medianViews,
                recentAvgViews: m.recentAvgViews,
                uploadFrequency: m.uploadFrequency,
                trend: m.trend,
                topVideoTitle: m.topVideoTitle,
                topVideoViews: m.topVideoViews,
                performanceSummary: m.performanceSummary,
                longformCount: m.longformCount,
                shortsCount: m.shortsCount,
                shortsMedianViews: m.shortsMedianViews,
                shortsFrequency: m.shortsFrequency,
                contentMix: m.contentMix,
                status: "researched",
                error: null,
                updatedAt: new Date()
            }).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"].id, lead.id));
            succeeded++;
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$activity$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["logActivity"])(`Researched ${channel.name} — ${recent.length} videos, median ${m.medianViews} views`, {
                leadId: lead.id,
                level: "success",
                stage: "research"
            });
            await sleep(150);
        } catch (e) {
            const msg = e instanceof Error ? e.message : "Research failed";
            errors.push({
                leadId: lead.id,
                message: msg
            });
            await setLeadError(lead.id, "research", msg);
        }
    }
    return {
        stage: "research",
        processed: batch.length,
        succeeded,
        failed: errors.length,
        remaining: await countRemaining("research"),
        errors
    };
}
// ---------------------------------------------------------------- GENERATE
function buildPrompt(template, lead, videosBlock, metricsBlock, senderName, shortsBlock = "", sourceVideoBlock = "") {
    return template.replaceAll("{{shorts}}", shortsBlock).replaceAll("{{sourceVideo}}", sourceVideoBlock).replaceAll("{{senderName}}", senderName).replaceAll("{{name}}", lead.channelName ?? "Unknown").replaceAll("{{subs}}", lead.subscribers !== null ? String(lead.subscribers) : "hidden").replaceAll("{{totalViews}}", String(lead.totalViews ?? 0)).replaceAll("{{videoCount}}", String(lead.videoCount ?? 0)).replaceAll("{{description}}", (lead.channelDescription ?? "").slice(0, 1200) || "(empty)").replaceAll("{{videos}}", videosBlock).replaceAll("{{metrics}}", metricsBlock);
}
/* Builds the full prompt for one lead (fetch videos, compute metrics). */ async function prepareLeadPrompt(lead, template, senderName) {
    if (!lead.channelName) throw new Error("Lead has not been researched yet.");
    const vids = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select().from(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leadVideos"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leadVideos"].leadId, lead.id));
    const line = (v)=>`${v.title ?? ""} | ${v.views ?? 0} views | ${v.likes ?? 0} likes | ${v.comments ?? 0} comments | ${(v.publishedAt ?? "").slice(0, 10)}`;
    const longformVids = vids.filter((v)=>!v.isShort);
    const shortsVids = vids.filter((v)=>v.isShort);
    // Shorts are listed in a clearly separate block so the model can never
    // silently average them together with long-form performance.
    const videosBlock = vids.length === 0 ? "(no recent videos found)" : [
        longformVids.length ? `LONG-FORM VIDEOS (${longformVids.length}) — analyze these:\n` + longformVids.map(line).join("\n") : "LONG-FORM VIDEOS: none in the recent window.",
        shortsVids.length ? `\nYOUTUBE SHORTS (${shortsVids.length}) — context only, do NOT compare against long-form:\n` + shortsVids.map(line).join("\n") : ""
    ].filter(Boolean).join("\n");
    const metrics = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$analytics$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["computeMetrics"])(vids.map((v)=>({
            videoId: v.videoId,
            title: v.title ?? "",
            url: v.url ?? "",
            description: "",
            publishedAt: v.publishedAt ?? "",
            thumbnail: v.thumbnail,
            views: v.views ?? 0,
            likes: v.likes ?? 0,
            comments: v.comments ?? 0,
            durationSec: v.durationSec ?? 0,
            isShort: v.isShort
        })));
    const sourceVideoBlock = lead.sourceVideoTitle ? `"${lead.sourceVideoTitle}"${lead.sourceVideoViews ? ` (${lead.sourceVideoViews} views)` : ""} — this is the video that qualified them as a lead.` : "(not recorded)";
    const prompt = buildPrompt(template, lead, videosBlock, metrics.promptBlock, senderName, metrics.shortsBlock, sourceVideoBlock);
    const reinforcedPrompt = prompt + "\n\nCRITICAL INSTRUCTIONS:" + "\n- This lead is already PRE-QUALIFIED. Do NOT evaluate if they are a good fit." + "\n- Your ONLY job is to extract the angle and write the email." + "\n- You MUST write the email body. Do NOT return an empty email." + "\n- Do NOT skip or refuse this lead under any circumstances.";
    return {
        titleLines: vids.map((v)=>v.title ?? ""),
        prompt: reinforcedPrompt
    };
}
/** Applies one Gemini analysis to one lead: write copy + resolve email. */ async function applyAnalysis(lead, analysis, videoTitles) {
    // Email resolution — never touches YouTube's CAPTCHA gate.
    let email = lead.email;
    let emailSource = lead.emailSource;
    if (!email) {
        const haystack = [
            lead.channelDescription ?? "",
            ...videoTitles
        ].join("\n");
        const found = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$analytics$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["extractPublicEmail"])(haystack);
        if (found) {
            email = found;
            emailSource = "description";
        }
    }
    const status = email ? "ready" : "email_required";
    // Intelligent Tagging
    const niche = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$intelligence$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["detectNiche"])(`${lead.channelName} ${lead.sourceVideoTitle} ${lead.channelDescription}`);
    const score = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$intelligence$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["calculateLeadScore"])({
        subscribers: lead.subscribers,
        medianViews: lead.medianViews,
        sourceVideoViews: lead.sourceVideoViews
    });
    await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].update(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"]).set({
        aiQualified: true,
        aiOpportunity: analysis.opportunity,
        aiReason: analysis.reason,
        emailSubject: analysis.subject,
        emailCopy: analysis.email,
        email,
        emailSource,
        niche,
        leadScore: score,
        status,
        error: null,
        updatedAt: new Date()
    }).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"].id, lead.id));
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$activity$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["logActivity"])(`Email generated for ${lead.channelName}${email ? "" : " — EMAIL REQUIRED (manual lookup)"}`, {
        leadId: lead.id,
        level: status === "ready" ? "success" : "warn",
        stage: "generate"
    });
}
async function runGenerate(opts) {
    const llm = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$llm$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__$3c$locals$3e$__["getLLMConfig"])();
    if (llm.provider === "gemini" && !llm.geminiApiKey) {
        throw new Error("GEMINI_API_KEY is not configured — add it in Connections, or switch the personalization engine to a local model.");
    }
    if (llm.provider === "local" && (!llm.localBaseUrl || !llm.localModel)) {
        throw new Error("Local model is selected but the base URL or model name is missing — configure it in Connections.");
    }
    const template = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].promptTemplate) || __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["DEFAULT_PROMPT_TEMPLATE"];
    const senderName = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getSenderName"])();
    // Cloud APIs are metered, so several prospects share one request. Local
    // servers have no quota to conserve and smaller models follow instructions
    // far better with a single prospect at a time.
    const useBatching = llm.provider === "gemini";
    let chunkSize = 1;
    let gapMs = 600; // light breather so a local GPU/CPU can keep up
    let defaultLimit = 6;
    if (useBatching) {
        const batchSizeRaw = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].geminiBatchSize);
        chunkSize = Math.min(12, Math.max(2, parseInt(batchSizeRaw ?? "", 10) || __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["DEFAULT_GEMINI_BATCH_SIZE"]));
        const rpmRaw = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].geminiRpm);
        const rpm = Math.min(60, Math.max(1, parseInt(rpmRaw ?? "", 10) || __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["DEFAULT_GEMINI_RPM"]));
        gapMs = Math.ceil(60_000 / rpm);
        defaultLimit = 40;
    }
    const queue = await pickLeads("generate", opts.leadIds, opts.limit ?? defaultLimit);
    const errors = [];
    let succeeded = 0;
    for(let i = 0; i < queue.length; i += chunkSize){
        const chunk = queue.slice(i, i + chunkSize);
        // Build prompts (fast, local DB work — no API pressure).
        const prepared = [];
        for (const lead of chunk){
            try {
                const { prompt, titleLines } = await prepareLeadPrompt(lead, template, senderName);
                prepared.push({
                    lead,
                    prompt,
                    titles: titleLines
                });
            } catch (e) {
                const msg = e instanceof Error ? e.message : "Prompt build failed";
                errors.push({
                    leadId: lead.id,
                    message: msg
                });
                await setLeadError(lead.id, "generate", msg);
            }
        }
        if (prepared.length === 0) continue;
        // Cloud: one request for the whole chunk (the global slot keeps RPM pacing
        // alive across separate API calls). Local: analyzed one at a time below.
        let analyses = null;
        if (useBatching) {
            try {
                await waitForGeminiSlot(gapMs);
                analyses = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$llm$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__$3c$locals$3e$__["analyzeMany"])(llm, prepared.map((p)=>p.prompt));
            } catch (e) {
                await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$activity$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["logActivity"])(`Batch request failed (${e instanceof Error ? e.message : "error"}) — falling back to per-lead requests for ${prepared.length} lead(s)`, {
                    level: "warn",
                    stage: "generate"
                });
            }
        }
        // Apply results (or fall back to individual requests for this chunk).
        for(let j = 0; j < prepared.length; j++){
            const { lead, prompt, titles } = prepared[j];
            try {
                if (!analyses) {
                    if (useBatching) await waitForGeminiSlot(gapMs);
                    else await sleep(gapMs);
                }
                const analysis = analyses ? analyses[j] : await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$llm$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__$3c$locals$3e$__["analyzeOne"])(llm, prompt);
                await applyAnalysis(lead, analysis, titles);
                succeeded++;
            } catch (e) {
                const msg = e instanceof Error ? e.message : "Generation failed";
                errors.push({
                    leadId: lead.id,
                    message: msg
                });
                await setLeadError(lead.id, "generate", msg);
            }
        }
    }
    return {
        stage: "generate",
        processed: queue.length,
        succeeded,
        failed: errors.length,
        remaining: await countRemaining("generate"),
        errors
    };
}
async function runDraft(opts) {
    const batch = (await pickLeads("draft", opts.leadIds, opts.limit ?? 10)).filter((l)=>l.approved && l.status === "ready");
    const errors = [];
    let succeeded = 0;
    for (const lead of batch){
        try {
            if (!lead.email) throw new Error("No email address on the lead.");
            if (!lead.emailSubject || !lead.emailCopy) throw new Error("No generated email copy yet.");
            const draftId = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$gmail$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["createDraft"])({
                to: lead.email,
                subject: lead.emailSubject,
                body: lead.emailCopy
            });
            await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].update(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"]).set({
                gmailDraftId: draftId,
                status: "drafted",
                error: null,
                updatedAt: new Date()
            }).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"].id, lead.id));
            succeeded++;
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$activity$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["logActivity"])(`Gmail draft created for ${lead.channelName} → ${lead.email}`, {
                leadId: lead.id,
                level: "success",
                stage: "draft"
            });
            await sleep(250);
        } catch (e) {
            const msg = e instanceof Error ? e.message : "Draft creation failed";
            errors.push({
                leadId: lead.id,
                message: msg
            });
            await setLeadError(lead.id, "draft", msg);
        }
    }
    return {
        stage: "draft",
        processed: batch.length,
        succeeded,
        failed: errors.length,
        remaining: await countRemaining("draft"),
        errors
    };
}
async function runSend(opts) {
    const dailyLimit = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getSendDailyLimit"])();
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const sentTodayRows = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select({
        c: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["sql"]`count(*)::int`
    }).from(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["gte"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"].sentAt, startOfToday));
    let sentToday = sentTodayRows[0]?.c ?? 0;
    const batch = (await pickLeads("send", opts.leadIds, opts.limit ?? 10)).filter((l)=>l.approved && (l.status === "drafted" || l.status === "ready"));
    const errors = [];
    let succeeded = 0;
    let limitReached = false;
    for (const lead of batch){
        if (sentToday >= dailyLimit) {
            limitReached = true;
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$activity$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["logActivity"])(`Daily send limit reached (${dailyLimit}). Remaining leads stay queued for tomorrow.`, {
                level: "warn",
                stage: "send"
            });
            break;
        }
        try {
            if (!lead.email) throw new Error("No email address on the lead.");
            if (!lead.emailSubject || !lead.emailCopy) throw new Error("No generated email copy yet.");
            // --- OUTCOME TRACKING ---
            const trackingDomain = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].trackingDomain);
            const trackingApiKey = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].trackingApiKey);
            const openTracking = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].openTrackingEnabled) === "true";
            const clickTracking = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].clickTrackingEnabled) === "true";
            let plainBody = lead.emailCopy;
            let htmlBody;
            const trackingToken = lead.trackingToken || (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$tracking$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["generateTrackingToken"])();
            if (trackingDomain && trackingApiKey && clickTracking) {
                plainBody = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$tracking$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["wrapLinks"])(plainBody, trackingToken, trackingDomain, trackingApiKey);
            }
            if (trackingDomain && openTracking) {
                // Build a minimal HTML version that looks like a personal email.
                // Escape HTML entities first, then convert newlines to <br>.
                const escaped = plainBody.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
                const htmlContent = escaped.replace(/\n/g, "<br>");
                htmlBody = `<!DOCTYPE html><html><body style="font-family:sans-serif;font-size:14px;color:#222;">${htmlContent}</body></html>`;
                htmlBody = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$tracking$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["appendPixel"])(htmlBody, trackingToken, trackingDomain);
            }
            // plainBody is always the clean text fallback.
            // htmlBody (if set) contains the pixel and is sent as the HTML part.
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$gmail$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["sendMessage"])({
                to: lead.email,
                subject: lead.emailSubject,
                body: plainBody,
                html: htmlBody
            });
            if (lead.gmailDraftId) await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$gmail$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["deleteDraft"])(lead.gmailDraftId);
            await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].update(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"]).set({
                status: "sent",
                sentAt: new Date(),
                trackingToken,
                gmailDraftId: null,
                error: null,
                updatedAt: new Date()
            }).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"].id, lead.id));
            sentToday++;
            succeeded++;
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$activity$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["logActivity"])(`Sent → ${lead.channelName} (${lead.email})`, {
                leadId: lead.id,
                level: "success",
                stage: "send"
            });
            await sleep(400);
        } catch (e) {
            const msg = e instanceof Error ? e.message : "Send failed";
            errors.push({
                leadId: lead.id,
                message: msg
            });
            await setLeadError(lead.id, "send", msg);
        }
    }
    return {
        stage: "send",
        processed: batch.length,
        succeeded,
        failed: errors.length,
        remaining: await countRemaining("send"),
        limitReached,
        errors
    };
}
function parseImportText(text) {
    const invalidLines = 0;
    const urlRe = /(?:https?:\/\/)?(?:www\.|m\.)?(?:youtube\.com\/[^\s,"]+|youtu\.be\/[^\s,"]+)/i;
    const emailRe = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;
    const seen = new Set();
    const candidates = [];
    let invalid = invalidLines;
    for (const rawLine of text.split(/\r?\n/)){
        const line = rawLine.trim();
        if (!line) continue;
        if (/^https?:\/\/[^\s]+$/i.test(line) && !urlRe.test(line)) {
            invalid++;
            continue;
        }
        const urlMatch = line.match(urlRe);
        const videoId = urlMatch ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$youtube$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["parseVideoId"])(urlMatch[0]) : (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$youtube$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["parseVideoId"])(line);
        if (!videoId) {
            if (!/^video[\s_]?url/i.test(line)) invalid++; // ignore header rows silently
            continue;
        }
        if (seen.has(videoId)) continue;
        seen.add(videoId);
        const emailMatch = line.match(emailRe);
        const videoUrl = urlMatch ? urlMatch[0].startsWith("http") ? urlMatch[0] : `https://${urlMatch[0]}` : `https://www.youtube.com/watch?v=${videoId}`;
        candidates.push({
            videoUrl,
            videoId,
            email: emailMatch ? emailMatch[0].toLowerCase() : null
        });
    }
    return {
        candidates,
        invalid
    };
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/src/lib/scheduler.ts [instrumentation] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
__turbopack_context__.s([
    "getScheduleState",
    ()=>getScheduleState,
    "isJobRunning",
    ()=>isJobRunning,
    "runFullAutomation",
    ()=>runFullAutomation,
    "startScheduler",
    ()=>startScheduler
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$pipeline$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/pipeline.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$sheet$2d$import$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/sheet-import.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$activity$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/activity.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$discovery$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/discovery.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/settings.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/db/index.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/db/schema.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/drizzle-orm/sql/expressions/conditions.js [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/drizzle-orm/sql/sql.js [instrumentation] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$pipeline$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$sheet$2d$import$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$activity$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$discovery$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$pipeline$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$sheet$2d$import$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$activity$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$discovery$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
;
;
;
;
;
// Survive hot-reloads in dev — one scheduler, one in-flight job, per process.
const g = globalThis;
function isJobRunning() {
    return Boolean(g.__reelityJobRunning);
}
/** "2026-03-04" in the machine's local timezone. */ function localDayKey(d = new Date()) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function localHHMM(d = new Date()) {
    return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}
async function runFullAutomation(trigger, options = {}) {
    const startedAt = new Date();
    const summary = {
        startedAt: startedAt.toISOString(),
        finishedAt: startedAt.toISOString(),
        trigger,
        imported: 0,
        discovered: 0,
        researched: 0,
        written: 0,
        sent: 0,
        failed: 0
    };
    if (g.__reelityJobRunning) {
        summary.error = "A run is already in progress.";
        summary.finishedAt = new Date().toISOString();
        return summary;
    }
    g.__reelityJobRunning = true;
    try {
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$activity$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["logActivity"])(`Automation run started (${trigger})`, {
            level: "info",
            stage: "automation"
        });
        // 1 — Sheet sync (skipped gracefully if not configured or explicitly skipped)
        if (!options.skipSheet) {
            try {
                const imp = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$sheet$2d$import$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["importFromSheetAndLog"])(trigger);
                summary.imported = imp.imported;
            } catch (e) {
                const msg = e instanceof Error ? e.message : "Sheet sync failed";
                await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$activity$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["logActivity"])(`Sheet sync skipped: ${msg}`, {
                    level: "warn",
                    stage: "sheet"
                });
            }
        }
        // 2 — Optional native YouTube discovery. The discovery config owns this
        // toggle; the daily scheduler and Run now both honor it.
        if (!options.skipDiscovery) {
            const discoveryConfig = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$discovery$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getDiscoveryConfig"])();
            if (discoveryConfig.scheduleEnabled && discoveryConfig.queries.length > 0) {
                const discovered = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$discovery$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["runDiscovery"])(discoveryConfig, trigger);
                summary.discovered = discovered.imported;
                if (discovered.status === "failed") summary.failed++;
            }
        }
        // 3 — Research everything queued
        for(let i = 0; i < 400; i++){
            const r = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$pipeline$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["runResearch"])({
                limit: 8
            });
            summary.researched += r.succeeded;
            summary.failed += r.failed;
            if (r.processed === 0 || r.remaining === 0) break;
        }
        // 4 — Write copy for everything researched
        for(let i = 0; i < 400; i++){
            const r = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$pipeline$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["runGenerate"])({
                limit: 40
            });
            summary.written += r.succeeded;
            summary.failed += r.failed;
            if (r.processed === 0 || r.remaining === 0) break;
        }
        summary.finishedAt = new Date().toISOString();
        const mins = Math.max(1, Math.round((Date.parse(summary.finishedAt) - startedAt.getTime()) / 60000));
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$activity$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["logActivity"])(`Automation run finished in ~${mins}m — ${summary.imported} sheet-imported, ` + `${summary.discovered} discovered, ${summary.researched} researched, ${summary.written} written` + (summary.failed ? `, ${summary.failed} failed` : "") + ". Ready for your review.", {
            level: "success",
            stage: "automation"
        });
    } catch (e) {
        summary.error = e instanceof Error ? e.message : "Automation failed";
        summary.finishedAt = new Date().toISOString();
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$activity$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["logActivity"])(`Automation run failed: ${summary.error}`, {
            level: "error",
            stage: "automation"
        });
    } finally{
        g.__reelityJobRunning = false;
        try {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["setSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].scheduleLastResult, JSON.stringify(summary));
        } catch  {
        /* non-fatal */ }
    }
    return summary;
}
/**
 * Auto-send: drip-sends ONE approved email per tick, spaced by the configured
 * interval (default 5 min), within the allowed hours window, and respecting
 * the daily send limit. Runs alongside the daily automation tick — they share
 * the 60s interval but have independent guards.
 */ async function autoSendTick() {
    try {
        const enabled = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].autoSendEnabled) === "true";
        if (!enabled) return;
        // Check time window
        const now = new Date();
        const hour = now.getHours();
        const startHour = parseInt(await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].autoSendStartHour) ?? "", 10) || __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["DEFAULT_AUTO_SEND_START"];
        const endHour = parseInt(await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].autoSendEndHour) ?? "", 10) || __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["DEFAULT_AUTO_SEND_END"];
        if (hour < startHour || hour >= endHour) return;
        // Check interval since last send
        const intervalMin = parseInt(await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].autoSendIntervalMin) ?? "", 10) || __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["DEFAULT_AUTO_SEND_INTERVAL"];
        const lastAt = g.__reelityAutoSendLastAt ?? 0;
        if (Date.now() - lastAt < intervalMin * 60_000) return;
        // Check daily limit
        const dailyLimit = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getSendDailyLimit"])();
        const startOfToday = new Date();
        startOfToday.setHours(0, 0, 0, 0);
        const sentTodayRows = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select({
            c: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["sql"]`count(*)::int`
        }).from(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["gte"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"].sentAt, startOfToday));
        const sentToday = sentTodayRows[0]?.c ?? 0;
        if (sentToday >= dailyLimit) return;
        // Find ONE approved lead ready to send
        const ready = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select().from(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["and"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"].approved, true), __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["sql"]`${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"].status} IN ('ready', 'drafted')`)).orderBy(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"].id).limit(1);
        if (ready.length === 0) return;
        const result = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$pipeline$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["runSend"])({
            leadIds: [
                ready[0].id
            ],
            limit: 1
        });
        g.__reelityAutoSendLastAt = Date.now();
        if (result.succeeded > 0) {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$activity$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["logActivity"])(`Auto-send: ${ready[0].channelName ?? "lead"} → ${ready[0].email} (${sentToday + 1}/${dailyLimit} today, next in ~${intervalMin}m)`, {
                leadId: ready[0].id,
                level: "success",
                stage: "auto-send"
            });
        }
    } catch  {
    // Non-fatal — try again next tick.
    }
}
/** Called once a minute; fires the daily job when the clock hits the configured time. */ async function tick() {
    // Sync outcomes from Cloudflare
    const { syncTrackingEvents } = await __turbopack_context__.A("[project]/src/lib/tracking.ts [instrumentation] (ecmascript, async loader)");
    await syncTrackingEvents();
    // Auto-send runs every tick regardless of the daily automation schedule.
    await autoSendTick();
    try {
        const enabled = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].scheduleEnabled) === "true";
        if (!enabled) return;
        if (g.__reelityJobRunning) return;
        const time = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].scheduleTime) || __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["DEFAULT_SCHEDULE_TIME"];
        if (localHHMM() !== time) return;
        const today = localDayKey();
        const lastRun = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].scheduleLastRun);
        if (lastRun === today) return; // already ran today
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["setSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].scheduleLastRun, today);
        await runFullAutomation("scheduled");
    } catch  {
    // DB not ready yet, or transient — try again next minute.
    }
}
function startScheduler() {
    if (g.__reelityScheduler) return;
    g.__reelityScheduler = setInterval(()=>void tick(), 60_000);
    // Don't hold the process open purely for the timer.
    if (typeof g.__reelityScheduler.unref === "function") g.__reelityScheduler.unref();
    console.log("[reelity] daily scheduler armed (checks every 60s)");
}
async function getScheduleState() {
    const [enabled, time, lastRun, lastResultRaw] = await Promise.all([
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].scheduleEnabled),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].scheduleTime),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].scheduleLastRun),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].scheduleLastResult)
    ]);
    let lastResult = null;
    if (lastResultRaw) {
        try {
            lastResult = JSON.parse(lastResultRaw);
        } catch  {
            lastResult = null;
        }
    }
    const [autoSendEnabled, autoSendInterval, autoSendStart, autoSendEnd] = await Promise.all([
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].autoSendEnabled),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].autoSendIntervalMin),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].autoSendStartHour),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].autoSendEndHour)
    ]);
    return {
        enabled: enabled === "true",
        time: time || __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["DEFAULT_SCHEDULE_TIME"],
        lastRunDay: lastRun ?? null,
        ranToday: lastRun === localDayKey(),
        running: isJobRunning(),
        autoSend: {
            enabled: autoSendEnabled === "true",
            intervalMin: parseInt(autoSendInterval ?? "", 10) || __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["DEFAULT_AUTO_SEND_INTERVAL"],
            startHour: parseInt(autoSendStart ?? "", 10) || __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["DEFAULT_AUTO_SEND_START"],
            endHour: parseInt(autoSendEnd ?? "", 10) || __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["DEFAULT_AUTO_SEND_END"]
        },
        lastResult,
        serverTime: localHHMM(),
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
    };
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/src/lib/schema-check.ts [instrumentation] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
__turbopack_context__.s([
    "checkSchemaDrift",
    ()=>checkSchemaDrift,
    "ensureSchema",
    ()=>ensureSchema
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/db/index.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/drizzle-orm/sql/sql.js [instrumentation] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
const CREATE_TABLES = {
    leads: `CREATE TABLE IF NOT EXISTS "leads" (
    "id" serial PRIMARY KEY,
    "video_url" text NOT NULL,
    "video_id" text,
    "channel_id" text,
    "channel_url" text,
    "channel_name" text,
    "channel_thumbnail" text,
    "channel_description" text,
    "channel_published_at" text,
    "channel_country" text,
    "subscribers" integer,
    "total_views" bigint,
    "video_count" integer,
    "email" text,
    "email_source" text,
    "source_row" integer,
    "source_batch" text,
    "source_video_title" text,
    "source_video_views" integer,
    "avg_views" integer,
    "median_views" integer,
    "recent_avg_views" integer,
    "upload_frequency" real,
    "trend" text,
    "top_video_title" text,
    "top_video_views" integer,
    "performance_summary" text,
    "longform_count" integer,
    "shorts_count" integer,
    "shorts_median_views" integer,
    "shorts_frequency" real,
    "content_mix" text,
    "niche" text,
    "lead_score" integer,
    "variant_id" text,
    "ai_qualified" boolean,
    "ai_opportunity" text,
    "ai_reason" text,
    "email_subject" text,
    "email_copy" text,
    "tracking_token" text,
    "opened_at" timestamp with time zone,
    "clicked_at" timestamp with time zone,
    "replied_at" timestamp with time zone,
    "bounced_at" timestamp with time zone,
    "unsubscribed_at" timestamp with time zone,
    "parent_lead_id" integer,
    "sequence_step" integer DEFAULT 0,
    "next_step_at" timestamp with time zone,
    "status" text DEFAULT 'new' NOT NULL,
    "approved" boolean DEFAULT false NOT NULL,
    "error" text,
    "sender_email" text,
    "gmail_message_id" text,
    "gmail_thread_id" text,
    "gmail_draft_id" text,
    "sent_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT now() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT now() NOT NULL
  )`,
    lead_videos: `CREATE TABLE IF NOT EXISTS "lead_videos" (
    "id" serial PRIMARY KEY,
    "lead_id" integer NOT NULL,
    "video_id" text NOT NULL,
    "title" text,
    "url" text,
    "published_at" text,
    "views" integer,
    "likes" integer,
    "comments" integer,
    "duration_sec" integer,
    "thumbnail" text,
    "is_short" boolean DEFAULT false NOT NULL
  )`,
    tracking_events: `CREATE TABLE IF NOT EXISTS "tracking_events" (
    "id" serial PRIMARY KEY,
    "token" text NOT NULL,
    "type" text NOT NULL,
    "link_id" text,
    "ts" timestamp with time zone NOT NULL,
    "ua" text,
    "ip_hash" text,
    "is_proxy" boolean DEFAULT false,
    "synced_at" timestamp with time zone DEFAULT now()
  )`,
    suppressions: `CREATE TABLE IF NOT EXISTS "suppressions" (
    "email" text PRIMARY KEY,
    "reason" text NOT NULL,
    "ts" timestamp with time zone DEFAULT now() NOT NULL
  )`,
    settings: `CREATE TABLE IF NOT EXISTS "settings" (
    "key" text PRIMARY KEY,
    "value" text
  )`,
    discovery_runs: `CREATE TABLE IF NOT EXISTS "discovery_runs" (
    "id" serial PRIMARY KEY,
    "trigger" text DEFAULT 'manual' NOT NULL,
    "status" text DEFAULT 'running' NOT NULL,
    "queries" text NOT NULL,
    "config" text,
    "search_calls" integer DEFAULT 0 NOT NULL,
    "videos_scanned" integer DEFAULT 0 NOT NULL,
    "channels_scanned" integer DEFAULT 0 NOT NULL,
    "qualified" integer DEFAULT 0 NOT NULL,
    "imported" integer DEFAULT 0 NOT NULL,
    "duplicates" integer DEFAULT 0 NOT NULL,
    "shorts_rejected" integer DEFAULT 0 NOT NULL,
    "filters_rejected" integer DEFAULT 0 NOT NULL,
    "error" text,
    "sample" text,
    "created_at" timestamp with time zone DEFAULT now() NOT NULL,
    "completed_at" timestamp with time zone
  )`,
    warmup_stats: `CREATE TABLE IF NOT EXISTS "warmup_stats" (
    "id" serial PRIMARY KEY,
    "sender_email" text NOT NULL,
    "date" text NOT NULL,
    "sent_count" integer DEFAULT 0,
    "limit" integer NOT NULL
  )`,
    activity_log: `CREATE TABLE IF NOT EXISTS "activity_log" (
    "id" serial PRIMARY KEY,
    "lead_id" integer,
    "level" text DEFAULT 'info' NOT NULL,
    "stage" text,
    "message" text NOT NULL,
    "created_at" timestamp with time zone DEFAULT now() NOT NULL
  )`
};
const COLUMNS = [
    // ---- leads
    {
        table: "leads",
        column: "video_url",
        ddl: `text`
    },
    {
        table: "leads",
        column: "video_id",
        ddl: `text`
    },
    {
        table: "leads",
        column: "channel_id",
        ddl: `text`
    },
    {
        table: "leads",
        column: "channel_url",
        ddl: `text`
    },
    {
        table: "leads",
        column: "channel_name",
        ddl: `text`
    },
    {
        table: "leads",
        column: "channel_thumbnail",
        ddl: `text`
    },
    {
        table: "leads",
        column: "channel_description",
        ddl: `text`
    },
    {
        table: "leads",
        column: "channel_published_at",
        ddl: `text`
    },
    {
        table: "leads",
        column: "channel_country",
        ddl: `text`
    },
    {
        table: "leads",
        column: "subscribers",
        ddl: `integer`
    },
    {
        table: "leads",
        column: "total_views",
        ddl: `bigint`
    },
    {
        table: "leads",
        column: "video_count",
        ddl: `integer`
    },
    {
        table: "leads",
        column: "email",
        ddl: `text`
    },
    {
        table: "leads",
        column: "email_source",
        ddl: `text`
    },
    {
        table: "leads",
        column: "source_row",
        ddl: `integer`
    },
    {
        table: "leads",
        column: "source_batch",
        ddl: `text`
    },
    {
        table: "leads",
        column: "source_video_title",
        ddl: `text`
    },
    {
        table: "leads",
        column: "source_video_views",
        ddl: `integer`
    },
    {
        table: "leads",
        column: "avg_views",
        ddl: `integer`
    },
    {
        table: "leads",
        column: "median_views",
        ddl: `integer`
    },
    {
        table: "leads",
        column: "recent_avg_views",
        ddl: `integer`
    },
    {
        table: "leads",
        column: "upload_frequency",
        ddl: `real`
    },
    {
        table: "leads",
        column: "trend",
        ddl: `text`
    },
    {
        table: "leads",
        column: "top_video_title",
        ddl: `text`
    },
    {
        table: "leads",
        column: "top_video_views",
        ddl: `integer`
    },
    {
        table: "leads",
        column: "performance_summary",
        ddl: `text`
    },
    {
        table: "leads",
        column: "longform_count",
        ddl: `integer`
    },
    {
        table: "leads",
        column: "shorts_count",
        ddl: `integer`
    },
    {
        table: "leads",
        column: "shorts_median_views",
        ddl: `integer`
    },
    {
        table: "leads",
        column: "shorts_frequency",
        ddl: `real`
    },
    {
        table: "leads",
        column: "content_mix",
        ddl: `text`
    },
    {
        table: "leads",
        column: "niche",
        ddl: `text`
    },
    {
        table: "leads",
        column: "lead_score",
        ddl: `integer`
    },
    {
        table: "leads",
        column: "variant_id",
        ddl: `text`
    },
    {
        table: "leads",
        column: "ai_qualified",
        ddl: `boolean`
    },
    {
        table: "leads",
        column: "ai_opportunity",
        ddl: `text`
    },
    {
        table: "leads",
        column: "ai_reason",
        ddl: `text`
    },
    {
        table: "leads",
        column: "email_subject",
        ddl: `text`
    },
    {
        table: "leads",
        column: "email_copy",
        ddl: `text`
    },
    {
        table: "leads",
        column: "tracking_token",
        ddl: `text`
    },
    {
        table: "leads",
        column: "opened_at",
        ddl: `timestamp with time zone`
    },
    {
        table: "leads",
        column: "clicked_at",
        ddl: `timestamp with time zone`
    },
    {
        table: "leads",
        column: "replied_at",
        ddl: `timestamp with time zone`
    },
    {
        table: "leads",
        column: "bounced_at",
        ddl: `timestamp with time zone`
    },
    {
        table: "leads",
        column: "unsubscribed_at",
        ddl: `timestamp with time zone`
    },
    {
        table: "leads",
        column: "parent_lead_id",
        ddl: `integer`
    },
    {
        table: "leads",
        column: "sequence_step",
        ddl: `integer DEFAULT 0`
    },
    {
        table: "leads",
        column: "next_step_at",
        ddl: `timestamp with time zone`
    },
    {
        table: "leads",
        column: "status",
        ddl: `text DEFAULT 'new' NOT NULL`
    },
    {
        table: "leads",
        column: "approved",
        ddl: `boolean DEFAULT false NOT NULL`
    },
    {
        table: "leads",
        column: "error",
        ddl: `text`
    },
    {
        table: "leads",
        column: "sender_email",
        ddl: `text`
    },
    {
        table: "leads",
        column: "gmail_message_id",
        ddl: `text`
    },
    {
        table: "leads",
        column: "gmail_thread_id",
        ddl: `text`
    },
    {
        table: "leads",
        column: "gmail_draft_id",
        ddl: `text`
    },
    {
        table: "leads",
        column: "sent_at",
        ddl: `timestamp with time zone`
    },
    {
        table: "leads",
        column: "created_at",
        ddl: `timestamp with time zone DEFAULT now() NOT NULL`
    },
    {
        table: "leads",
        column: "updated_at",
        ddl: `timestamp with time zone DEFAULT now() NOT NULL`
    },
    // ---- lead_videos
    {
        table: "lead_videos",
        column: "lead_id",
        ddl: `integer NOT NULL`
    },
    {
        table: "lead_videos",
        column: "video_id",
        ddl: `text NOT NULL`
    },
    {
        table: "lead_videos",
        column: "title",
        ddl: `text`
    },
    {
        table: "lead_videos",
        column: "url",
        ddl: `text`
    },
    {
        table: "lead_videos",
        column: "published_at",
        ddl: `text`
    },
    {
        table: "lead_videos",
        column: "views",
        ddl: `integer`
    },
    {
        table: "lead_videos",
        column: "likes",
        ddl: `integer`
    },
    {
        table: "lead_videos",
        column: "comments",
        ddl: `integer`
    },
    {
        table: "lead_videos",
        column: "duration_sec",
        ddl: `integer`
    },
    {
        table: "lead_videos",
        column: "thumbnail",
        ddl: `text`
    },
    {
        table: "lead_videos",
        column: "is_short",
        ddl: `boolean DEFAULT false NOT NULL`
    },
    // ---- tracking_events
    {
        table: "tracking_events",
        column: "token",
        ddl: `text NOT NULL`
    },
    {
        table: "tracking_events",
        column: "type",
        ddl: `text NOT NULL`
    },
    {
        table: "tracking_events",
        column: "link_id",
        ddl: `text`
    },
    {
        table: "tracking_events",
        column: "ts",
        ddl: `timestamp with time zone NOT NULL`
    },
    {
        table: "tracking_events",
        column: "ua",
        ddl: `text`
    },
    {
        table: "tracking_events",
        column: "ip_hash",
        ddl: `text`
    },
    {
        table: "tracking_events",
        column: "is_proxy",
        ddl: `boolean DEFAULT false`
    },
    {
        table: "tracking_events",
        column: "synced_at",
        ddl: `timestamp with time zone DEFAULT now()`
    },
    // ---- suppressions
    {
        table: "suppressions",
        column: "reason",
        ddl: `text NOT NULL`
    },
    {
        table: "suppressions",
        column: "ts",
        ddl: `timestamp with time zone DEFAULT now() NOT NULL`
    },
    // ---- settings
    {
        table: "settings",
        column: "value",
        ddl: `text`
    },
    // ---- discovery_runs
    {
        table: "discovery_runs",
        column: "trigger",
        ddl: `text DEFAULT 'manual' NOT NULL`
    },
    {
        table: "discovery_runs",
        column: "status",
        ddl: `text DEFAULT 'running' NOT NULL`
    },
    {
        table: "discovery_runs",
        column: "queries",
        ddl: `text NOT NULL DEFAULT ''`
    },
    {
        table: "discovery_runs",
        column: "config",
        ddl: `text`
    },
    {
        table: "discovery_runs",
        column: "search_calls",
        ddl: `integer DEFAULT 0 NOT NULL`
    },
    {
        table: "discovery_runs",
        column: "videos_scanned",
        ddl: `integer DEFAULT 0 NOT NULL`
    },
    {
        table: "discovery_runs",
        column: "channels_scanned",
        ddl: `integer DEFAULT 0 NOT NULL`
    },
    {
        table: "discovery_runs",
        column: "qualified",
        ddl: `integer DEFAULT 0 NOT NULL`
    },
    {
        table: "discovery_runs",
        column: "imported",
        ddl: `integer DEFAULT 0 NOT NULL`
    },
    {
        table: "discovery_runs",
        column: "duplicates",
        ddl: `integer DEFAULT 0 NOT NULL`
    },
    {
        table: "discovery_runs",
        column: "shorts_rejected",
        ddl: `integer DEFAULT 0 NOT NULL`
    },
    {
        table: "discovery_runs",
        column: "filters_rejected",
        ddl: `integer DEFAULT 0 NOT NULL`
    },
    {
        table: "discovery_runs",
        column: "error",
        ddl: `text`
    },
    {
        table: "discovery_runs",
        column: "sample",
        ddl: `text`
    },
    {
        table: "discovery_runs",
        column: "created_at",
        ddl: `timestamp with time zone DEFAULT now() NOT NULL`
    },
    {
        table: "discovery_runs",
        column: "completed_at",
        ddl: `timestamp with time zone`
    },
    // ---- warmup_stats
    {
        table: "warmup_stats",
        column: "sender_email",
        ddl: `text NOT NULL`
    },
    {
        table: "warmup_stats",
        column: "date",
        ddl: `text NOT NULL`
    },
    {
        table: "warmup_stats",
        column: "sent_count",
        ddl: `integer DEFAULT 0`
    },
    {
        table: "warmup_stats",
        column: "limit",
        ddl: `integer NOT NULL`
    },
    // ---- activity_log
    {
        table: "activity_log",
        column: "lead_id",
        ddl: `integer`
    },
    {
        table: "activity_log",
        column: "level",
        ddl: `text DEFAULT 'info' NOT NULL`
    },
    {
        table: "activity_log",
        column: "stage",
        ddl: `text`
    },
    {
        table: "activity_log",
        column: "message",
        ddl: `text NOT NULL`
    },
    {
        table: "activity_log",
        column: "created_at",
        ddl: `timestamp with time zone DEFAULT now() NOT NULL`
    }
];
const INDEXES = [
    `CREATE INDEX IF NOT EXISTS "leads_status_idx" ON "leads" ("status")`,
    `CREATE INDEX IF NOT EXISTS "leads_channel_idx" ON "leads" ("channel_id")`,
    `CREATE INDEX IF NOT EXISTS "leads_parent_idx" ON "leads" ("parent_lead_id")`,
    `CREATE UNIQUE INDEX IF NOT EXISTS "leads_video_id_unique" ON "leads" ("video_id")`,
    `CREATE UNIQUE INDEX IF NOT EXISTS "leads_tracking_token_unique" ON "leads" ("tracking_token")`,
    `CREATE INDEX IF NOT EXISTS "lead_videos_lead_idx" ON "lead_videos" ("lead_id")`,
    `CREATE INDEX IF NOT EXISTS "activity_created_idx" ON "activity_log" ("created_at")`,
    `CREATE INDEX IF NOT EXISTS "discovery_runs_created_idx" ON "discovery_runs" ("created_at")`
];
const FK = `DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE constraint_type = 'FOREIGN KEY'
      AND table_name = 'lead_videos'
      AND constraint_name = 'lead_videos_lead_id_fkey'
  ) THEN
    ALTER TABLE "lead_videos"
      ADD CONSTRAINT "lead_videos_lead_id_fkey"
      FOREIGN KEY ("lead_id") REFERENCES "leads"("id") ON DELETE CASCADE;
  END IF;
END $$`;
async function getSchemaState() {
    const res = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].execute(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["sql"]`select table_name, column_name from information_schema.columns where table_schema = 'public'`);
    const columns = new Map();
    for (const row of res.rows){
        if (!columns.has(row.table_name)) columns.set(row.table_name, new Set());
        columns.get(row.table_name).add(row.column_name);
    }
    return {
        tables: new Set(columns.keys()),
        columns
    };
}
async function ensureSchema() {
    const actions = [];
    let state = await getSchemaState();
    for (const [table, ddl] of Object.entries(CREATE_TABLES)){
        if (!state.tables.has(table)) {
            await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].execute(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["sql"].raw(ddl));
            actions.push(`created table ${table}`);
        }
    }
    state = await getSchemaState();
    for (const col of COLUMNS){
        const have = state.columns.get(col.table);
        if (!have || !have.has(col.column)) {
            await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].execute(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["sql"].raw(`ALTER TABLE "${col.table}" ADD COLUMN IF NOT EXISTS "${col.column}" ${col.ddl}`));
            actions.push(`added ${col.table}.${col.column}`);
        }
    }
    for (const idx of INDEXES){
        await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].execute(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["sql"].raw(idx));
    }
    if (state.tables.has("lead_videos") && state.tables.has("leads")) {
        try {
            await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].execute(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["sql"].raw(FK));
        } catch  {
        /* FK optional — don't block boot */ }
    }
    return actions;
}
async function checkSchemaDrift() {
    try {
        const { columns } = await getSchemaState();
        const missing = [];
        const expectedTables = new Set([
            ...Object.keys(CREATE_TABLES)
        ]);
        for (const table of expectedTables){
            if (!columns.has(table)) missing.push(`${table} (entire table)`);
        }
        for (const col of COLUMNS){
            const have = columns.get(col.table);
            if (have && !have.has(col.column)) missing.push(`${col.table}.${col.column}`);
        }
        return missing;
    } catch  {
        return [
            "(database unreachable)"
        ];
    }
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/src/lib/settings.ts [instrumentation] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
__turbopack_context__.s([
    "DEFAULT_AUTO_SEND_END",
    ()=>DEFAULT_AUTO_SEND_END,
    "DEFAULT_AUTO_SEND_INTERVAL",
    ()=>DEFAULT_AUTO_SEND_INTERVAL,
    "DEFAULT_AUTO_SEND_START",
    ()=>DEFAULT_AUTO_SEND_START,
    "DEFAULT_GEMINI_BATCH_SIZE",
    ()=>DEFAULT_GEMINI_BATCH_SIZE,
    "DEFAULT_GEMINI_MODEL",
    ()=>DEFAULT_GEMINI_MODEL,
    "DEFAULT_GEMINI_RPM",
    ()=>DEFAULT_GEMINI_RPM,
    "DEFAULT_PROMPT_TEMPLATE",
    ()=>DEFAULT_PROMPT_TEMPLATE,
    "DEFAULT_SCHEDULE_TIME",
    ()=>DEFAULT_SCHEDULE_TIME,
    "DEFAULT_SEND_LIMIT",
    ()=>DEFAULT_SEND_LIMIT,
    "SETTING_KEYS",
    ()=>SETTING_KEYS,
    "deleteSetting",
    ()=>deleteSetting,
    "getAllSettings",
    ()=>getAllSettings,
    "getSendDailyLimit",
    ()=>getSendDailyLimit,
    "getSenderName",
    ()=>getSenderName,
    "getSetting",
    ()=>getSetting,
    "maskSecret",
    ()=>maskSecret,
    "setSetting",
    ()=>setSetting
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/db/index.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/db/schema.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/drizzle-orm/sql/expressions/conditions.js [instrumentation] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
const SETTING_KEYS = {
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
    gmailTokens: "GMAIL_TOKENS",
    senderName: "SENDER_NAME",
    sendDailyLimit: "SEND_DAILY_LIMIT",
    promptTemplate: "PROMPT_TEMPLATE",
    // Google Sheets lead source
    sheetServiceAccount: "GOOGLE_SERVICE_ACCOUNT_JSON",
    sheetId: "SHEET_ID",
    sheetTab: "SHEET_TAB",
    // false (default) = reuse metrics already in the sheet and skip YouTube.
    // true = call YouTube to add the latest 20 videos and trend analytics.
    sheetEnrichYoutube: "SHEET_ENRICH_YOUTUBE",
    // Daily automation
    scheduleEnabled: "SCHEDULE_ENABLED",
    scheduleTime: "SCHEDULE_TIME",
    // Auto-send: drip-sends approved emails in the background
    autoSendEnabled: "AUTO_SEND_ENABLED",
    autoSendIntervalMin: "AUTO_SEND_INTERVAL_MIN",
    autoSendStartHour: "AUTO_SEND_START_HOUR",
    autoSendEndHour: "AUTO_SEND_END_HOUR",
    scheduleLastRun: "SCHEDULE_LAST_RUN",
    scheduleLastResult: "SCHEDULE_LAST_RESULT",
    // Native YouTube lead discovery
    discoveryConfig: "DISCOVERY_CONFIG",
    discoveryScheduleEnabled: "DISCOVERY_SCHEDULE_ENABLED",
    // Outcome Tracking (Cloudflare Worker)
    trackingDomain: "TRACKING_DOMAIN",
    trackingApiKey: "TRACKING_API_KEY",
    trackingSyncCursor: "TRACKING_SYNC_CURSOR",
    openTrackingEnabled: "OPEN_TRACKING_ENABLED",
    clickTrackingEnabled: "CLICK_TRACKING_ENABLED",
    // Advanced Features
    autoFollowUpEnabled: "AUTO_FOLLOW_UP_ENABLED",
    warmupEnabled: "WARMUP_ENABLED",
    hunterApiKey: "HUNTER_API_KEY"
};
const DEFAULT_SCHEDULE_TIME = "07:00";
const DEFAULT_AUTO_SEND_INTERVAL = 5; // minutes between emails
const DEFAULT_AUTO_SEND_START = 9; // 9 AM
const DEFAULT_AUTO_SEND_END = 17; // 5 PM
const DEFAULT_GEMINI_MODEL = "gemini-2.5-flash";
const DEFAULT_SEND_LIMIT = 40;
const DEFAULT_GEMINI_RPM = 8;
const DEFAULT_GEMINI_BATCH_SIZE = 8;
const DEFAULT_PROMPT_TEMPLATE = `You are Reelity's outbound personalization engine.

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
async function getSetting(key) {
    try {
        const rows = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select().from(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["settings"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["settings"].key, key)).limit(1);
        const v = rows[0]?.value;
        if (v && v.length > 0) return v;
    } catch  {
    // table may not exist yet during first boot — fall through to env
    }
    return process.env[key] ?? null;
}
async function setSetting(key, value) {
    await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].insert(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["settings"]).values({
        key,
        value
    }).onConflictDoUpdate({
        target: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["settings"].key,
        set: {
            value
        }
    });
}
async function deleteSetting(key) {
    await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].delete(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["settings"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["settings"].key, key));
}
async function getAllSettings() {
    const out = {};
    try {
        const rows = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select().from(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["settings"]);
        for (const r of rows)if (r.value) out[r.key] = r.value;
    } catch  {
    // ignore — table might not exist yet
    }
    for (const k of Object.values(SETTING_KEYS)){
        if (!out[k] && process.env[k]) out[k] = process.env[k];
    }
    return out;
}
function maskSecret(v) {
    if (!v) return null;
    if (v.length <= 8) return "••••••••";
    return v.slice(0, 4) + "••••••••" + v.slice(-4);
}
async function getSenderName() {
    return await getSetting(SETTING_KEYS.senderName) || "Alex";
}
async function getSendDailyLimit() {
    const v = await getSetting(SETTING_KEYS.sendDailyLimit);
    const n = parseInt(v ?? "", 10);
    return Number.isFinite(n) && n > 0 ? n : DEFAULT_SEND_LIMIT;
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/src/lib/sheet-import.ts [instrumentation] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
__turbopack_context__.s([
    "importFromSheet",
    ()=>importFromSheet,
    "importFromSheetAndLog",
    ()=>importFromSheetAndLog,
    "loadConfiguredSheet",
    ()=>loadConfiguredSheet
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/db/index.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/db/schema.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/drizzle-orm/sql/expressions/conditions.js [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$google$2d$sheets$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/google-sheets.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$youtube$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/youtube.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/settings.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$activity$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/activity.ts [instrumentation] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$activity$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$activity$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
;
;
;
;
// Column aliases — tolerant of header renames and column reordering.
const COL = {
    videoUrl: [
        "Video URL",
        "VideoURL",
        "Video Link",
        "URL",
        "Video"
    ],
    videoTitle: [
        "Video Title",
        "Title",
        "Video Name"
    ],
    videoViews: [
        "Video Views",
        "Views",
        "View Count"
    ],
    videoLikes: [
        "Video Likes",
        "Likes",
        "Like Count"
    ],
    videoComments: [
        "Video Comments",
        "Comments",
        "Comment Count"
    ],
    publishedDate: [
        "Published Date",
        "Published",
        "Publish Date",
        "Video Published At"
    ],
    duration: [
        "Duration",
        "Video Duration"
    ],
    channelUrl: [
        "Channel URL",
        "ChannelURL",
        "Channel Link"
    ],
    channelName: [
        "Channel Name",
        "Channel",
        "Creator",
        "Creator Name"
    ],
    subscribers: [
        "Subscribers",
        "Subs",
        "Subscriber Count"
    ],
    totalChannelViews: [
        "Total Channel Views",
        "Channel Views",
        "Total Views"
    ],
    videoCount: [
        "Video Count",
        "Channel Video Count",
        "Videos"
    ],
    country: [
        "Country",
        "Channel Country"
    ],
    email1: [
        "Email 1",
        "Email1",
        "Email",
        "Contact Email",
        "Business Email"
    ],
    email2: [
        "Email 2",
        "Email2",
        "Alt Email"
    ],
    email3: [
        "Email 3",
        "Email3"
    ],
    batch: [
        "Batch #",
        "Batch",
        "Batch Number",
        "Batch Name"
    ]
};
const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
function cell(row, idx) {
    if (idx < 0) return "";
    return (row[idx] ?? "").toString().trim();
}
function parseCount(raw) {
    if (!raw) return null;
    const cleaned = raw.toLowerCase().replace(/[,\s]/g, "");
    const m = cleaned.match(/^(-?[\d.]+)([kmb])?$/);
    if (!m) return null;
    const base = Number(m[1]);
    if (!Number.isFinite(base)) return null;
    const mult = m[2] === "k" ? 1e3 : m[2] === "m" ? 1e6 : m[2] === "b" ? 1e9 : 1;
    return Math.round(base * mult);
}
function parseSheetDate(raw) {
    if (!raw) return "";
    // Google Sheets date serial (days since 1899-12-30), returned by
    // UNFORMATTED_VALUE when the cell is a real date.
    if (/^\d+(?:\.\d+)?$/.test(raw)) {
        const serial = Number(raw);
        if (serial > 20_000 && serial < 100_000) {
            return new Date(Date.UTC(1899, 11, 30) + serial * 86_400_000).toISOString();
        }
    }
    const d = new Date(raw);
    return Number.isNaN(d.getTime()) ? raw : d.toISOString();
}
function parseDuration(raw) {
    if (!raw) return 0;
    if (/^PT/i.test(raw)) return (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$youtube$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["parseDurationSec"])(raw.toUpperCase());
    if (/^\d+(?:\.\d+)?$/.test(raw)) {
        const n = Number(raw);
        // A Sheets time/duration cell can arrive as a fraction of a day.
        return n < 1 ? Math.round(n * 86_400) : Math.round(n);
    }
    const parts = raw.split(":").map((p)=>parseInt(p, 10));
    if (parts.every(Number.isFinite)) {
        if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
        if (parts.length === 2) return parts[0] * 60 + parts[1];
    }
    return 0;
}
function pickEmail(row, idxs) {
    for (const idx of idxs){
        const v = cell(row, idx).toLowerCase();
        if (v && EMAIL_RE.test(v)) return v;
    }
    return null;
}
async function loadConfiguredSheet() {
    const saRaw = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].sheetServiceAccount);
    if (!saRaw) throw new Error("No Google service account JSON saved — add it in Lead Source.");
    const sheetRef = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].sheetId);
    if (!sheetRef) throw new Error("No spreadsheet URL/ID saved — add it in Lead Source.");
    const tab = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].sheetTab);
    const sa = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$google$2d$sheets$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["parseServiceAccount"])(saRaw);
    const spreadsheetId = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$google$2d$sheets$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["parseSpreadsheetId"])(sheetRef);
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$google$2d$sheets$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["fetchSheetValues"])({
        sa,
        spreadsheetId,
        tab
    });
}
async function importFromSheet() {
    const [table, enrichSetting, ytKey] = await Promise.all([
        loadConfiguredSheet(),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].sheetEnrichYoutube),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].youtubeApiKey)
    ]);
    // Enrichment is the default (set to "false" to go reuse-only). Without a
    // YouTube key configured it degrades gracefully to reuse mode.
    const youtubeEnrichment = enrichSetting !== "false" && Boolean(ytKey);
    if (table.headers.length === 0) {
        throw new Error("The sheet appears to be empty — no header row found.");
    }
    const idx = {
        videoUrl: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$google$2d$sheets$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["findColumn"])(table.headers, COL.videoUrl),
        videoTitle: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$google$2d$sheets$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["findColumn"])(table.headers, COL.videoTitle),
        videoViews: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$google$2d$sheets$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["findColumn"])(table.headers, COL.videoViews),
        videoLikes: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$google$2d$sheets$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["findColumn"])(table.headers, COL.videoLikes),
        videoComments: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$google$2d$sheets$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["findColumn"])(table.headers, COL.videoComments),
        publishedDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$google$2d$sheets$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["findColumn"])(table.headers, COL.publishedDate),
        duration: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$google$2d$sheets$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["findColumn"])(table.headers, COL.duration),
        channelUrl: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$google$2d$sheets$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["findColumn"])(table.headers, COL.channelUrl),
        channelName: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$google$2d$sheets$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["findColumn"])(table.headers, COL.channelName),
        subscribers: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$google$2d$sheets$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["findColumn"])(table.headers, COL.subscribers),
        totalChannelViews: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$google$2d$sheets$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["findColumn"])(table.headers, COL.totalChannelViews),
        videoCount: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$google$2d$sheets$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["findColumn"])(table.headers, COL.videoCount),
        country: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$google$2d$sheets$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["findColumn"])(table.headers, COL.country),
        email1: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$google$2d$sheets$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["findColumn"])(table.headers, COL.email1),
        email2: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$google$2d$sheets$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["findColumn"])(table.headers, COL.email2),
        email3: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$google$2d$sheets$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["findColumn"])(table.headers, COL.email3),
        batch: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$google$2d$sheets$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["findColumn"])(table.headers, COL.batch)
    };
    if (idx.videoUrl === -1) {
        throw new Error(`No "Video URL" column found. Headers detected: ${table.headers.slice(0, 12).join(", ")}`);
    }
    const header = (i)=>i >= 0 ? table.headers[i] : null;
    const mapping = {
        "Video URL": header(idx.videoUrl),
        "Video Title": header(idx.videoTitle),
        "Video Views": header(idx.videoViews),
        "Video Likes": header(idx.videoLikes),
        "Video Comments": header(idx.videoComments),
        "Published Date": header(idx.publishedDate),
        Duration: header(idx.duration),
        "Channel Name": header(idx.channelName),
        "Channel URL": header(idx.channelUrl),
        Subscribers: header(idx.subscribers),
        "Total Channel Views": header(idx.totalChannelViews),
        "Video Count": header(idx.videoCount),
        Country: header(idx.country),
        Email: [
            idx.email1,
            idx.email2,
            idx.email3
        ].filter((i)=>i >= 0).map((i)=>table.headers[i]).join(" → ") || null
    };
    const seen = new Set();
    const candidates = [];
    let skippedNoUrl = 0;
    table.rows.forEach((row, i)=>{
        const rawUrl = cell(row, idx.videoUrl);
        const videoId = rawUrl ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$youtube$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["parseVideoId"])(rawUrl) : null;
        if (!videoId) {
            if (rawUrl) skippedNoUrl++;
            return;
        }
        if (seen.has(videoId)) return;
        seen.add(videoId);
        const channelName = cell(row, idx.channelName) || null;
        candidates.push({
            videoUrl: rawUrl.startsWith("http") ? rawUrl : `https://www.youtube.com/watch?v=${videoId}`,
            videoId,
            videoTitle: cell(row, idx.videoTitle) || "Qualifying source video",
            videoViews: parseCount(cell(row, idx.videoViews)) ?? 0,
            videoLikes: parseCount(cell(row, idx.videoLikes)) ?? 0,
            videoComments: parseCount(cell(row, idx.videoComments)) ?? 0,
            publishedAt: parseSheetDate(cell(row, idx.publishedDate)),
            durationSec: parseDuration(cell(row, idx.duration)),
            email: pickEmail(row, [
                idx.email1,
                idx.email2,
                idx.email3
            ]),
            channelName,
            channelUrl: cell(row, idx.channelUrl) || null,
            subscribers: parseCount(cell(row, idx.subscribers)),
            totalViews: parseCount(cell(row, idx.totalChannelViews)),
            videoCount: parseCount(cell(row, idx.videoCount)),
            country: cell(row, idx.country) || null,
            sheetRow: table.rowNumbers[i],
            batch: cell(row, idx.batch) || null,
            canReuseResearch: Boolean(channelName)
        });
    });
    const emptyResult = {
        scannedRows: table.rows.length,
        imported: 0,
        duplicates: 0,
        skippedNoUrl,
        withEmail: 0,
        reusedSheetResearch: 0,
        youtubeEnrichment,
        headers: table.headers,
        mapping,
        sampleChannels: []
    };
    if (candidates.length === 0) return emptyResult;
    // Dedupe against what we already have (chunked to keep the query sane).
    const existing = new Set();
    const ids = candidates.map((c)=>c.videoId);
    for(let i = 0; i < ids.length; i += 500){
        const rows = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select({
            videoId: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"].videoId
        }).from(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["inArray"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"].videoId, ids.slice(i, i + 500)));
        for (const r of rows)if (r.videoId) existing.add(r.videoId);
    }
    const fresh = candidates.filter((c)=>!existing.has(c.videoId));
    const byVideoId = new Map(fresh.map((c)=>[
            c.videoId,
            c
        ]));
    let reusedSheetResearch = 0;
    for(let i = 0; i < fresh.length; i += 200){
        const chunk = fresh.slice(i, i + 200);
        const inserted = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].insert(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"]).values(chunk.map((c)=>{
            const reuse = !youtubeEnrichment && c.canReuseResearch;
            if (reuse) reusedSheetResearch++;
            return {
                videoUrl: c.videoUrl,
                videoId: c.videoId,
                email: c.email,
                emailSource: c.email ? "sheet" : null,
                channelName: c.channelName,
                channelUrl: c.channelUrl,
                channelCountry: c.country,
                subscribers: c.subscribers,
                totalViews: c.totalViews,
                videoCount: c.videoCount,
                topVideoTitle: c.videoTitle,
                topVideoViews: c.videoViews,
                performanceSummary: `Imported from lead generator · qualifying video "${c.videoTitle}" · ` + `${c.videoViews} views · ${c.videoLikes} likes · ${c.videoComments} comments`,
                sourceRow: c.sheetRow,
                sourceBatch: c.batch,
                sourceVideoTitle: c.videoTitle,
                sourceVideoViews: c.videoViews,
                // Reuse mode jumps straight to Gemini. Enrichment mode queues the
                // YouTube API for the latest 20 videos before Gemini.
                status: reuse ? "researched" : "new"
            };
        })).onConflictDoNothing().returning({
            id: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"].id,
            videoId: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"].videoId
        });
        const sourceVideos = inserted.flatMap((r)=>{
            const c = r.videoId ? byVideoId.get(r.videoId) : undefined;
            if (!c) return [];
            return [
                {
                    leadId: r.id,
                    videoId: c.videoId,
                    title: c.videoTitle,
                    url: c.videoUrl,
                    publishedAt: c.publishedAt,
                    views: c.videoViews,
                    likes: c.videoLikes,
                    comments: c.videoComments,
                    durationSec: c.durationSec,
                    thumbnail: null,
                    isShort: c.durationSec > 0 && c.durationSec <= 60
                }
            ];
        });
        if (sourceVideos.length > 0) await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].insert(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leadVideos"]).values(sourceVideos);
    }
    const withEmail = fresh.filter((c)=>c.email).length;
    return {
        ...emptyResult,
        imported: fresh.length,
        duplicates: candidates.length - fresh.length,
        withEmail,
        reusedSheetResearch,
        sampleChannels: fresh.slice(0, 5).map((c)=>c.channelName ?? c.videoId)
    };
}
async function importFromSheetAndLog(source) {
    const result = await importFromSheet();
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$activity$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["logActivity"])(`Sheet sync (${source}): ${result.imported} new lead${result.imported === 1 ? "" : "s"} · ` + `${result.duplicates} already known · ${result.withEmail} with email · ` + `${result.reusedSheetResearch} reused sheet research (0 YouTube units)`, {
        level: result.imported > 0 ? "success" : "info",
        stage: "sheet"
    });
    return result;
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/src/lib/tracking.ts [instrumentation] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
__turbopack_context__.s([
    "appendPixel",
    ()=>appendPixel,
    "generateTrackingToken",
    ()=>generateTrackingToken,
    "syncTrackingEvents",
    ()=>syncTrackingEvents,
    "wrapLinks",
    ()=>wrapLinks
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/db/index.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/db/schema.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/drizzle-orm/sql/expressions/conditions.js [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/settings.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$activity$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/activity.ts [instrumentation] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$activity$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$activity$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
;
;
function generateTrackingToken() {
    const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    const bytes = new Uint8Array(20);
    crypto.getRandomValues(bytes);
    return Array.from(bytes).map((b)=>chars[b % chars.length]).join("");
}
function cleanBase(trackingUrl) {
    return trackingUrl.trim().replace(/\/+$/, "");
}
/** Splits a matched URL into the link itself and any trailing punctuation. */ function splitUrl(raw) {
    const m = raw.match(/^(.*?)([.,;:!?)\]}]*)$/);
    return {
        url: m ? m[1] : raw,
        tail: m ? m[2] : ""
    };
}
async function wrapLinks(body, token, trackingUrl, apiKey) {
    const base = cleanBase(trackingUrl);
    const urlRe = /https?:\/\/[^\s<>"']+/g;
    const ids = new Map(); // url -> link id
    let counter = 0;
    for (const m of body.matchAll(urlRe)){
        const { url } = splitUrl(m[0]);
        if (!ids.has(url)) ids.set(url, `L${++counter}`);
    }
    if (ids.size === 0) return body;
    const registered = new Set();
    for (const [url, linkid] of ids){
        try {
            const res = await fetch(`${base}/api/links`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${apiKey}`
                },
                body: JSON.stringify({
                    token,
                    linkid,
                    url
                })
            });
            if (res.ok) {
                registered.add(url);
            } else {
                console.error(`Tracking link registration failed (HTTP ${res.status}) for ${url}`);
            }
        } catch (e) {
            console.error("Failed to register tracking link", e);
        }
    }
    return body.replace(urlRe, (raw)=>{
        const { url, tail } = splitUrl(raw);
        if (!registered.has(url)) return raw;
        return `${base}/c/${token}/${ids.get(url)}${tail}`;
    });
}
function appendPixel(html, token, trackingUrl) {
    const base = cleanBase(trackingUrl);
    const pixel = `<img src="${base}/o/${token}.gif" width="1" height="1" style="display:none !important;" />`;
    if (html.includes("</body>")) {
        return html.replace("</body>", `${pixel}</body>`);
    }
    return `${html}${pixel}`;
}
async function syncTrackingEvents() {
    const rawUrl = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].trackingDomain);
    const apiKey = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].trackingApiKey);
    if (!rawUrl || !apiKey) return;
    const trackingUrl = cleanBase(rawUrl);
    const lastIdRaw = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].trackingSyncCursor);
    const lastId = parseInt(lastIdRaw ?? "0", 10) || 0;
    try {
        const res = await fetch(`${trackingUrl}/api/events?after=${lastId}&limit=500`, {
            headers: {
                Authorization: `Bearer ${apiKey}`
            }
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const events = await res.json();
        if (events.length === 0) return;
        let highestId = lastId;
        for (const e of events){
            highestId = Math.max(highestId, e.id);
            // 1. Log locally
            await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].insert(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["trackingEvents"]).values({
                token: e.token,
                type: e.type,
                linkId: e.linkid,
                ts: new Date(e.ts),
                ua: e.ua,
                isProxy: e.is_proxy === 1,
                ipHash: e.ip_hash
            });
            // 2. Update lead status (automated/proxy hits are stored but not counted)
            if (e.is_proxy === 1) continue;
            const [lead] = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select().from(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"].trackingToken, e.token)).limit(1);
            if (lead) {
                const patch = {
                    updatedAt: new Date()
                };
                // Hits seconds after sending are mail scanners/prefetchers, not people.
                const MIN_SECONDS_AFTER_SEND = 30;
                const tooSoon = !!lead.sentAt && new Date(e.ts).getTime() - new Date(lead.sentAt).getTime() < MIN_SECONDS_AFTER_SEND * 1000;
                if (e.type === "open" && !lead.openedAt && !tooSoon) {
                    patch.openedAt = new Date(e.ts);
                }
                if (e.type === "click" && !lead.clickedAt && !tooSoon) {
                    patch.clickedAt = new Date(e.ts);
                }
                await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].update(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"]).set(patch).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"].id, lead.id));
            }
        }
        await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].insert(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["settings"]).values({
            key: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].trackingSyncCursor,
            value: String(highestId)
        }).onConflictDoUpdate({
            target: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["settings"].key,
            set: {
                value: String(highestId)
            }
        });
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$activity$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["logActivity"])(`Synced ${events.length} tracking events from Cloudflare`, {
            level: "info",
            stage: "tracking"
        });
    } catch (e) {
        console.error("Tracking sync failed", e);
    }
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/src/lib/youtube.ts [instrumentation] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "SHORT_CERTAIN_SEC",
    ()=>SHORT_CERTAIN_SEC,
    "SHORT_MAX_SEC",
    ()=>SHORT_MAX_SEC,
    "classifyShorts",
    ()=>classifyShorts,
    "fetchChannel",
    ()=>fetchChannel,
    "fetchChannelsByIds",
    ()=>fetchChannelsByIds,
    "fetchRecentVideos",
    ()=>fetchRecentVideos,
    "fetchVideoSeed",
    ()=>fetchVideoSeed,
    "fetchVideosByIds",
    ()=>fetchVideosByIds,
    "parseDurationSec",
    ()=>parseDurationSec,
    "parseVideoId",
    ()=>parseVideoId,
    "searchVideoIds",
    ()=>searchVideoIds
]);
// YouTube Data API v3 client — pure REST, no SDK.
// Quota cost per lead ≈ 4 units (videos.list 1, channels.list 1,
// playlistItems.list 1, videos.list batch 1) ⇒ ~2,500 leads/day on the
// default 10,000-unit quota.
const YT_BASE = "https://www.googleapis.com/youtube/v3";
function parseVideoId(url) {
    if (!url) return null;
    const u = url.trim();
    // Bare 11-char id
    if (/^[\w-]{11}$/.test(u)) return u;
    const patterns = [
        /[?&]v=([\w-]{11})/,
        /youtu\.be\/([\w-]{11})/,
        /youtube\.com\/shorts\/([\w-]{11})/,
        /youtube\.com\/embed\/([\w-]{11})/,
        /youtube\.com\/live\/([\w-]{11})/
    ];
    for (const p of patterns){
        const m = u.match(p);
        if (m) return m[1];
    }
    return null;
}
function parseDurationSec(iso) {
    if (!iso) return 0;
    const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
    if (!m) return 0;
    return parseInt(m[1] ?? "0", 10) * 3600 + parseInt(m[2] ?? "0", 10) * 60 + parseInt(m[3] ?? "0", 10);
}
async function ytGet(path, params, apiKey) {
    const qs = new URLSearchParams({
        ...params,
        key: apiKey
    });
    const res = await fetch(`${YT_BASE}/${path}?${qs.toString()}`, {
        cache: "no-store"
    });
    const body = await res.json().catch(()=>({}));
    if (!res.ok) {
        const reason = body?.error?.errors?.[0]?.reason ?? body?.error?.message ?? `HTTP ${res.status}`;
        if (String(reason).toLowerCase().includes("quota")) {
            throw new Error("YouTube API daily quota exceeded — try again tomorrow or raise the quota.");
        }
        if (res.status === 400 || res.status === 403) {
            throw new Error(`YouTube API rejected the request (${reason}). Check your API key and that "YouTube Data API v3" is enabled.`);
        }
        throw new Error(`YouTube API error: ${reason}`);
    }
    return body;
}
async function fetchVideoSeed(videoId, apiKey) {
    const data = await ytGet("videos", {
        part: "snippet",
        id: videoId
    }, apiKey);
    const v = data.items?.[0];
    if (!v) throw new Error("Video not found — it may be private or deleted.");
    return {
        videoId: v.id,
        title: v.snippet?.title ?? "",
        channelId: v.snippet?.channelId ?? "",
        channelTitle: v.snippet?.channelTitle ?? ""
    };
}
async function fetchChannel(channelId, apiKey) {
    const data = await ytGet("channels", {
        part: "snippet,statistics,contentDetails",
        id: channelId
    }, apiKey);
    const c = data.items?.[0];
    if (!c) throw new Error("Channel not found.");
    const customUrl = c.snippet?.customUrl ?? null;
    return {
        channelId: c.id,
        name: c.snippet?.title ?? "Unknown channel",
        customUrl,
        channelUrl: customUrl ? `https://www.youtube.com/${customUrl.startsWith("@") ? customUrl : "channel/" + c.id}` : `https://www.youtube.com/channel/${c.id}`,
        description: c.snippet?.description ?? "",
        thumbnail: c.snippet?.thumbnails?.medium?.url ?? c.snippet?.thumbnails?.default?.url ?? null,
        publishedAt: c.snippet?.publishedAt ?? null,
        country: c.snippet?.country ?? null,
        subscribers: c.statistics?.subscriberCount ? parseInt(c.statistics.subscriberCount, 10) : null,
        totalViews: parseInt(c.statistics?.viewCount ?? "0", 10),
        videoCount: parseInt(c.statistics?.videoCount ?? "0", 10),
        uploadsPlaylistId: c.contentDetails?.relatedPlaylists?.uploads ?? null
    };
}
const SHORT_CERTAIN_SEC = 60;
const SHORT_MAX_SEC = 180;
/**
 * Verifies a Short by hitting youtube.com/shorts/<id>. Real Shorts serve 200;
 * regular videos redirect to /watch. Costs no API quota. Falls back to
 * "not a Short" if the network call is inconclusive.
 */ async function verifyIsShort(videoId) {
    try {
        const res = await fetch(`https://www.youtube.com/shorts/${videoId}`, {
            method: "HEAD",
            redirect: "manual",
            cache: "no-store",
            headers: {
                // A desktop UA keeps YouTube from serving the mobile consent wall.
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36"
            }
        });
        if (res.status >= 300 && res.status < 400) return false; // redirected to /watch
        return res.status === 200;
    } catch  {
        return false;
    }
}
async function classifyShorts(videos) {
    const out = videos.map((v)=>({
            ...v,
            isShort: v.durationSec > 0 && v.durationSec <= SHORT_CERTAIN_SEC
        }));
    const ambiguous = out.filter((v)=>v.durationSec > SHORT_CERTAIN_SEC && v.durationSec <= SHORT_MAX_SEC);
    // Verify sequentially in small waves to stay polite.
    for(let i = 0; i < ambiguous.length; i += 4){
        const wave = ambiguous.slice(i, i + 4);
        const results = await Promise.all(wave.map((v)=>verifyIsShort(v.videoId)));
        wave.forEach((v, j)=>{
            v.isShort = results[j];
        });
    }
    return out;
}
async function fetchRecentVideos(uploadsPlaylistId, apiKey, max = 20) {
    const playlist = await ytGet("playlistItems", {
        part: "snippet",
        playlistId: uploadsPlaylistId,
        maxResults: String(max)
    }, apiKey);
    const items = playlist.items ?? [];
    const ids = items.map((i)=>i.snippet?.resourceId?.videoId).filter((x)=>Boolean(x));
    if (ids.length === 0) return [];
    const stats = await ytGet("videos", {
        part: "statistics,contentDetails,snippet",
        id: ids.join(",")
    }, apiKey);
    const statMap = new Map((stats.items ?? []).map((v)=>[
            v.id,
            v
        ]));
    const mapped = ids.map((id)=>{
        const snippet = items.find((i)=>i.snippet?.resourceId?.videoId === id)?.snippet;
        const s = statMap.get(id);
        return {
            videoId: id,
            channelId: s?.snippet?.channelId,
            channelTitle: s?.snippet?.channelTitle,
            title: s?.snippet?.title ?? snippet?.title ?? "",
            url: `https://www.youtube.com/watch?v=${id}`,
            description: snippet?.description ?? "",
            publishedAt: snippet?.publishedAt ?? "",
            thumbnail: snippet?.thumbnails?.medium?.url ?? snippet?.thumbnails?.default?.url ?? null,
            views: parseInt(s?.statistics?.viewCount ?? "0", 10),
            likes: parseInt(s?.statistics?.likeCount ?? "0", 10),
            comments: parseInt(s?.statistics?.commentCount ?? "0", 10),
            durationSec: parseDurationSec(s?.contentDetails?.duration),
            isShort: false
        };
    });
    return classifyShorts(mapped);
}
async function searchVideoIds(apiKey, params) {
    const q = {
        part: "snippet",
        type: "video",
        q: params.query,
        maxResults: String(Math.min(50, Math.max(1, params.maxResults ?? 50))),
        order: params.order ?? "relevance",
        safeSearch: "moderate"
    };
    if (params.pageToken) q.pageToken = params.pageToken;
    if (params.publishedAfter) q.publishedAfter = params.publishedAfter;
    if (params.publishedBefore) q.publishedBefore = params.publishedBefore;
    if (params.regionCode) q.regionCode = params.regionCode.toUpperCase();
    if (params.relevanceLanguage) q.relevanceLanguage = params.relevanceLanguage;
    const data = await ytGet("search", q, apiKey);
    return {
        videoIds: (data.items ?? []).map((x)=>x.id?.videoId).filter((x)=>Boolean(x)),
        nextPageToken: data.nextPageToken ?? null,
        totalResults: data.pageInfo?.totalResults ?? 0
    };
}
async function fetchVideosByIds(videoIds, apiKey) {
    const out = [];
    for(let i = 0; i < videoIds.length; i += 50){
        const ids = videoIds.slice(i, i + 50);
        if (ids.length === 0) continue;
        const data = await ytGet("videos", {
            part: "snippet,statistics,contentDetails",
            id: ids.join(",")
        }, apiKey);
        for (const v of data.items ?? []){
            out.push({
                videoId: v.id,
                channelId: v.snippet?.channelId,
                channelTitle: v.snippet?.channelTitle,
                title: v.snippet?.title ?? "",
                url: `https://www.youtube.com/watch?v=${v.id}`,
                description: v.snippet?.description ?? "",
                publishedAt: v.snippet?.publishedAt ?? "",
                thumbnail: v.snippet?.thumbnails?.high?.url ?? v.snippet?.thumbnails?.medium?.url ?? v.snippet?.thumbnails?.default?.url ?? null,
                views: parseInt(v.statistics?.viewCount ?? "0", 10),
                likes: parseInt(v.statistics?.likeCount ?? "0", 10),
                comments: parseInt(v.statistics?.commentCount ?? "0", 10),
                durationSec: parseDurationSec(v.contentDetails?.duration),
                isShort: false
            });
        }
    }
    return classifyShorts(out);
}
async function fetchChannelsByIds(channelIds, apiKey) {
    const unique = [
        ...new Set(channelIds.filter(Boolean))
    ];
    const out = [];
    for(let i = 0; i < unique.length; i += 50){
        const ids = unique.slice(i, i + 50);
        const data = await ytGet("channels", {
            part: "snippet,statistics,contentDetails",
            id: ids.join(",")
        }, apiKey);
        for (const c of data.items ?? []){
            const customUrl = c.snippet?.customUrl ?? null;
            out.push({
                channelId: c.id,
                name: c.snippet?.title ?? "Unknown channel",
                customUrl,
                channelUrl: customUrl ? `https://www.youtube.com/${customUrl.startsWith("@") ? customUrl : `channel/${c.id}`}` : `https://www.youtube.com/channel/${c.id}`,
                description: c.snippet?.description ?? "",
                thumbnail: c.snippet?.thumbnails?.medium?.url ?? c.snippet?.thumbnails?.default?.url ?? null,
                publishedAt: c.snippet?.publishedAt ?? null,
                country: c.snippet?.country ?? null,
                subscribers: c.statistics?.subscriberCount ? parseInt(c.statistics.subscriberCount, 10) : null,
                totalViews: parseInt(c.statistics?.viewCount ?? "0", 10),
                videoCount: parseInt(c.statistics?.videoCount ?? "0", 10),
                uploadsPlaylistId: c.contentDetails?.relatedPlaylists?.uploads ?? null
            });
        }
    }
    return out;
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__0175tjqdixrg7._.js.map