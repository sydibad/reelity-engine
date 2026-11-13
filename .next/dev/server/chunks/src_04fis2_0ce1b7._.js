module.exports = [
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
    "deletedLeads",
    ()=>deletedLeads,
    "discoveryRuns",
    ()=>discoveryRuns,
    "inboundMessages",
    ()=>inboundMessages,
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
    "trackingLinks",
    ()=>trackingLinks,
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
    // User-defined tags (free text, e.g. "Email not found", "VIP") — JSON array
    tags: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("tags"),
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
    // Reply classification from Gmail polling:
    // genuine | auto_reply | out_of_office | bounce_hard | bounce_soft | unsubscribe
    replyType: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("reply_type"),
    bounceType: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("bounce_type"),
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
    // Follow-up tracking (see src/lib/followups.ts). A sent lead becomes
    // eligible for a follow-up after SENT + followupDelayDays.
    followupCount: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["integer"])("followup_count").notNull().default(0),
    lastFollowupAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$timestamp$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["timestamp"])("last_followup_at", {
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
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$indexes$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["index"])("leads_thread_idx").on(t.gmailThreadId),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$indexes$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["index"])("leads_message_idx").on(t.gmailMessageId),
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
    note: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("note"),
    leadId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["integer"])("lead_id"),
    ts: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$timestamp$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["timestamp"])("ts", {
        withTimezone: true
    }).notNull().defaultNow()
});
const deletedLeads = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$table$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["pgTable"])("deleted_leads", {
    id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$serial$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["serial"])("id").primaryKey(),
    videoId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("video_id"),
    channelId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("channel_id"),
    channelUrl: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("channel_url"),
    email: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("email"),
    channelName: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("channel_name"),
    leadId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["integer"])("lead_id"),
    reason: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("reason"),
    deletedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$timestamp$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["timestamp"])("deleted_at", {
        withTimezone: true
    }).notNull().defaultNow()
}, (t)=>[
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$indexes$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["index"])("deleted_leads_video_idx").on(t.videoId),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$indexes$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["index"])("deleted_leads_channel_idx").on(t.channelId)
    ]);
const inboundMessages = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$table$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["pgTable"])("inbound_messages", {
    id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$serial$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["serial"])("id").primaryKey(),
    gmailMessageId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("gmail_message_id").notNull(),
    gmailThreadId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("gmail_thread_id"),
    leadId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["integer"])("lead_id"),
    fromEmail: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("from_email"),
    subject: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("subject"),
    snippet: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("snippet"),
    // genuine | auto_reply | out_of_office | bounce_hard | bounce_soft | unsubscribe | unmatched
    classification: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("classification").notNull(),
    matchedBy: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("matched_by"),
    receivedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$timestamp$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["timestamp"])("received_at", {
        withTimezone: true
    }),
    createdAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$timestamp$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["timestamp"])("created_at", {
        withTimezone: true
    }).notNull().defaultNow()
}, (t)=>[
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$indexes$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["uniqueIndex"])("inbound_gmail_id_unique").on(t.gmailMessageId),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$indexes$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["index"])("inbound_lead_idx").on(t.leadId)
    ]);
const trackingLinks = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$table$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["pgTable"])("tracking_links", {
    token: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("token").notNull(),
    linkId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("link_id").notNull(),
    url: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("url").notNull(),
    label: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("label"),
    createdAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$timestamp$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["timestamp"])("created_at", {
        withTimezone: true
    }).notNull().defaultNow()
}, (t)=>[
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$indexes$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["uniqueIndex"])("tracking_links_token_link_unique").on(t.token, t.linkId),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$indexes$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["index"])("tracking_links_token_idx").on(t.token)
    ]);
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
"[project]/src/lib/gmail-poll.ts [instrumentation] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
__turbopack_context__.s([
    "extractBody",
    ()=>extractBody,
    "getMessage",
    ()=>getMessage,
    "header",
    ()=>header,
    "listInboundMessageIds",
    ()=>listInboundMessageIds,
    "parseAddress",
    ()=>parseAddress,
    "parseMessageIdList",
    ()=>parseMessageIdList,
    "sendThreadReply",
    ()=>sendThreadReply,
    "testReplyScope",
    ()=>testReplyScope
]);
// Reply, bounce and unsubscribe detection through the existing Gmail OAuth.
//
// Flow (src/lib/replies.ts):
//   1. Pull new messages since the stored cursor with the Gmail REST API
//      (gmail.readonly scope — GMAIL_SCOPES already requests it).
//   2. Skip anything we sent ourselves.
//   3. Match the message to a lead by, in order:
//        a. gmail_thread_id
//        b. In-Reply-To / References against leads.gmail_message_id
//        c. sender address against leads.email
//   4. Classify: genuine reply, auto-reply, out-of-office, hard bounce,
//      soft bounce, unsubscribe request.
//   5. Update the lead + suppression list. Every processed message is written
//      to inbound_messages with a unique Gmail message id, so a repeated run is
//      always safe.
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$gmail$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/gmail.ts [instrumentation] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$gmail$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$gmail$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
async function gmailGet(token, path) {
    const res = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/${path}`, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
    if (!res.ok) {
        const text = await res.text().catch(()=>"");
        throw new Error(`Gmail API error (HTTP ${res.status}): ${text.slice(0, 200)}`);
    }
    return await res.json();
}
async function listInboundMessageIds(afterMs, maxResults = 100) {
    const { token } = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$gmail$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getValidAccessToken"])();
    const query = afterMs > 0 ? `after:${Math.floor(afterMs / 1000)} -in:sent` : `newer_than:7d -in:sent`;
    const out = [];
    let pageToken;
    while(out.length < maxResults){
        const params = new URLSearchParams({
            q: query,
            maxResults: String(Math.min(100, maxResults - out.length)),
            includeSpamTrash: "false"
        });
        if (pageToken) params.set("pageToken", pageToken);
        const page = await gmailGet(token, `messages?${params.toString()}`);
        out.push(...page.messages ?? []);
        if (!page.nextPageToken) break;
        pageToken = page.nextPageToken;
    }
    return out;
}
async function getMessage(id) {
    const { token } = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$gmail$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getValidAccessToken"])();
    return gmailGet(token, `messages/${encodeURIComponent(id)}?format=full`);
}
/** Decodes a base64url Gmail body part into UTF-8 text. */ function decodeBody(data) {
    if (!data) return "";
    try {
        return Buffer.from(data.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf-8");
    } catch  {
        return "";
    }
}
function header(part, name) {
    const h = part?.headers?.find((x)=>x.name.toLowerCase() === name.toLowerCase());
    return h?.value ?? "";
}
function extractBody(payload) {
    if (!payload) return "";
    const plain = findPart(payload, "text/plain");
    if (plain) return decodeBody(plain.body?.data);
    const html = findPart(payload, "text/html");
    if (html) {
        return decodeBody(html.body?.data).replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<br\s*\/?>/gi, "\n").replace(/<\/(p|div|tr)>/gi, "\n").replace(/<[^>]+>/g, " ").replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">").replace(/&quot;/gi, '"').replace(/[ \t]+/g, " ");
    }
    if (payload.body?.data) return decodeBody(payload.body.data);
    return "";
}
function findPart(part, mime) {
    if (part.mimeType === mime && part.body?.data) return part;
    for (const child of part.parts ?? []){
        const hit = findPart(child, mime);
        if (hit) return hit;
    }
    return null;
}
function parseAddress(raw) {
    const m = raw.match(/^\s*"?([^"<]*)"?\s*<([^>]+)>\s*$/);
    if (m) return {
        name: m[1].trim(),
        email: m[2].trim().toLowerCase()
    };
    return {
        name: "",
        email: raw.trim().replace(/[<>]/g, "").toLowerCase()
    };
}
function parseMessageIdList(raw) {
    const found = raw.match(/<[^>]+>/g);
    if (found) return found.map((s)=>s.replace(/[<>]/g, "").trim()).filter(Boolean);
    return raw.split(/\s+/).map((s)=>s.replace(/[<>]/g, "").trim()).filter((s)=>s.length > 8 && s.includes("@"));
}
async function sendThreadReply(params) {
    const { token } = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$gmail$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getValidAccessToken"])();
    const headers = [
        `To: ${params.to}`,
        `Subject: ${params.subject}`,
        "MIME-Version: 1.0",
        'Content-Type: text/plain; charset="UTF-8"',
        "Content-Transfer-Encoding: base64"
    ];
    if (params.inReplyTo) headers.push(`In-Reply-To: <${params.inReplyTo}>`);
    if (params.references?.length) {
        headers.push(`References: ${params.references.map((r)=>`<${r}>`).join(" ")}`);
    }
    const bodyB64 = Buffer.from(params.body, "utf-8").toString("base64");
    const mime = [
        ...headers,
        "",
        bodyB64
    ].join("\r\n");
    const raw = Buffer.from(mime, "utf-8").toString("base64url");
    const res = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
        method: "POST",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            raw,
            threadId: params.threadId
        })
    });
    if (!res.ok) {
        const text = await res.text().catch(()=>"");
        throw new Error(`Gmail send failed (HTTP ${res.status}): ${text.slice(0, 200)}`);
    }
    const data = await res.json();
    return {
        id: data.id,
        threadId: data.threadId
    };
}
async function testReplyScope() {
    const { token } = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$gmail$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getValidAccessToken"])();
    const data = await gmailGet(token, "messages?maxResults=1&q=newer_than:1d");
    return `Reply polling OK — readonly access confirmed (${data.messages?.length ?? 0} recent message(s) visible).`;
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/src/lib/gmail.ts [instrumentation] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
__turbopack_context__.s([
    "GMAIL_SCOPES",
    ()=>GMAIL_SCOPES,
    "REPLY_SCOPE",
    ()=>REPLY_SCOPE,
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
    "hasReplyScope",
    ()=>hasReplyScope,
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
const REPLY_SCOPE = "https://www.googleapis.com/auth/gmail.readonly";
const GMAIL_SCOPES = [
    "https://www.googleapis.com/auth/gmail.compose",
    "https://www.googleapis.com/auth/gmail.send",
    REPLY_SCOPE
].join(" ");
async function hasReplyScope() {
    const tokens = await getGmailTokens();
    if (!tokens) return false;
    // Older grants did not persist `scope`; treat as unknown → assume missing so
    // the UI keeps asking for a reconnect instead of silently showing zeros.
    if (!tokens.scope) return false;
    return tokens.scope.includes(REPLY_SCOPE);
}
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
        expiry_date: Date.now() + (data.expires_in ?? 3600) * 1000,
        scope: typeof data.scope === "string" ? data.scope : undefined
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
"[project]/src/lib/replies.ts [instrumentation] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
__turbopack_context__.s([
    "classifyMessage",
    ()=>classifyMessage,
    "recentInbound",
    ()=>recentInbound,
    "replyStats",
    ()=>replyStats,
    "syncReplies",
    ()=>syncReplies
]);
// Reply / bounce / unsubscribe detection + classification + lead matching.
//
// This module owns the *interpretation* of Gmail messages (src/lib/gmail-poll.ts
// owns the raw API access). Everything here is idempotent: the caller records
// each Gmail message id in `inbound_messages` (unique index) before touching a
// lead, and the cursor only advances after a message has been fully processed.
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/db/index.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/db/schema.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/drizzle-orm/sql/expressions/conditions.js [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/drizzle-orm/sql/sql.js [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$activity$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/activity.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/settings.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$suppression$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/suppression.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$gmail$2d$poll$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/gmail-poll.ts [instrumentation] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$activity$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$suppression$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$gmail$2d$poll$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$activity$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$suppression$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$gmail$2d$poll$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
;
;
;
;
// ---------------------------------------------------------------------------
// Classification heuristics
// ---------------------------------------------------------------------------
const UNSUBSCRIBE_RE = /\b(unsubscribe|opt[\s-]?out|remove me|take me off|stop emailing|do not (contact|email)|don['’]t (contact|email)|no longer (interested in receiving|want to receive)|unsubscribed)\b/i;
const OOO_RE = /\b(out of (the )?office|out-of-office|away from (my|the) (desk|office)|on (annual )?leave|on vacation|maternity leave|paternity leave|currently (away|travelling|traveling)|will be back|back in the office|auto[\s-]?reply|autoreply|automatic reply|abwesenheit|aus dem büro|fuera de la oficina|ausencia)\b/i;
const AUTO_REPLY_RE = /\b(auto[\s-]?(reply|response|responder)|automatic(al)? (reply|response)|thank you for (your|contacting)|we (have )?received your (message|email|request)|ticket (has been|was) (created|received)|do not reply to this (email|message)|this is an automated)\b/i;
const HARD_BOUNCE_RE = /\b(address (not found|does not exist|rejected)|user unknown|unknown (user|recipient)|recipient (address )?(rejected|not found)|mailbox (unavailable|not found|does not exist)|no such (user|recipient|mailbox)|5\.1\.[01]\b|5\.1\.10\b|5\.4\.1\b|5\.4\.4\b|550[- ]?5\.1\.1|delivery (to .* )?(failed|has failed) permanently|permanently (failed|rejected)|undeliverable)\b/i;
const SOFT_BOUNCE_RE = /\b(mailbox (is )?full|over ?quota|quota exceeded|temporarily (unavailable|deferred|rejected)|try again later|delay(ed)? (in )?delivery|delivery (is )?delayed|4\.2\.2\b|4\.7\.0\b|421\b|450\b|452\b|greylist)/i;
// Only true bounce agents count on their own. `noreply@` / `do-not-reply@` are
// just as common on auto-acknowledgements, so those require DSN evidence.
const BOUNCE_AGENT_RE = /^(mailer-daemon|postmaster|bounce[s]?|bounces?\+)/i;
const DSN_SUBJECT_RE = /^(undeliverable|delivery status notification|mail delivery (failed|subsystem)|returned mail|failure notice|delivery (has )?failed)/i;
const DSN_BODY_RE = /\b(delivery status notification|undelivered mail|mail delivery failed|return-path|final-recipient|x-failed-recipients)\b/i;
function looksLikeBounce(fromEmail, subject, body) {
    const senderLocal = fromEmail.split("@")[0] ?? "";
    const dsnSubject = DSN_SUBJECT_RE.test(subject.trim());
    const dsnBody = DSN_BODY_RE.test(body.slice(0, 6000));
    if (BOUNCE_AGENT_RE.test(senderLocal)) return true;
    return dsnSubject || dsnBody;
}
function classifyMessage(input) {
    const { fromEmail, subject, body } = input;
    const haystack = `${subject}\n${body}`.slice(0, 20_000);
    const autoSubmitted = (input.autoSubmitted ?? "").toLowerCase();
    const precedence = (input.precedence ?? "").toLowerCase();
    // 1. Bounces first — a bounce is never a "reply".
    if (looksLikeBounce(fromEmail, subject, body)) {
        if (HARD_BOUNCE_RE.test(haystack)) return "bounce_hard";
        if (SOFT_BOUNCE_RE.test(haystack)) return "bounce_soft";
        // DSN without machine-readable detail: treat as soft (safer — no suppression).
        return "bounce_soft";
    }
    // 2. Unsubscribe requests beat auto-reply rules (a human explicitly asking).
    if (UNSUBSCRIBE_RE.test(haystack)) return "unsubscribe";
    // 3. Out-of-office before generic auto-reply.
    if (OOO_RE.test(haystack) || autoSubmitted.includes("auto-replied")) {
        return OOO_RE.test(haystack) ? "out_of_office" : "auto_reply";
    }
    // 4. Generic machine-generated mail.
    if (AUTO_REPLY_RE.test(haystack) || autoSubmitted === "auto-generated" || autoSubmitted === "auto-notified" || precedence === "bulk" || precedence === "auto_reply" || precedence === "junk") {
        return "auto_reply";
    }
    return "genuine";
}
function cleanMessageId(raw) {
    return raw.trim().replace(/[<>]/g, "");
}
/**
 * Match order is fixed by the requirement: thread id → In-Reply-To/References →
 * sender address. Later stages only run when earlier ones found nothing, so a
 * thread match always wins.
 */ async function matchLead(threadId, inReplyTo, references, fromEmail) {
    if (threadId) {
        const rows = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select().from(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"].gmailThreadId, threadId)).limit(1);
        if (rows[0]) return {
            lead: rows[0],
            matchedBy: "thread"
        };
    }
    const replyTo = cleanMessageId(inReplyTo);
    if (replyTo) {
        const rows = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select().from(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"].gmailMessageId, replyTo)).limit(1);
        if (rows[0]) return {
            lead: rows[0],
            matchedBy: "in_reply_to"
        };
    }
    const refs = references.map(cleanMessageId).filter((r)=>r && r !== replyTo);
    if (refs.length > 0) {
        const rows = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select().from(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["inArray"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"].gmailMessageId, refs.slice(0, 40))).limit(1);
        if (rows[0]) return {
            lead: rows[0],
            matchedBy: "references"
        };
    }
    if (fromEmail) {
        const rows = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select().from(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["and"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"].email, fromEmail), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["isNotNull"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"].sentAt))).orderBy(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["sql"]`${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"].sentAt} desc`).limit(1);
        if (rows[0]) return {
            lead: rows[0],
            matchedBy: "sender"
        };
    }
    return {
        lead: null,
        matchedBy: "none"
    };
}
// ---------------------------------------------------------------------------
// Lead updates
// ---------------------------------------------------------------------------
async function applyClassificationToLead(lead, classification, receivedAt, raw) {
    const patch = {
        updatedAt: new Date()
    };
    switch(classification){
        case "genuine":
            if (!lead.repliedAt) patch.repliedAt = receivedAt;
            patch.replyType = "genuine";
            // A real human answered: stop the follow-up sequence.
            patch.nextStepAt = null;
            break;
        case "out_of_office":
            // OOO is not a reply for the KPI — but it does pause follow-ups, because
            // the person is away and a chaser would land on a dead inbox.
            patch.replyType = lead.replyType === "genuine" ? "genuine" : "out_of_office";
            patch.nextStepAt = null;
            break;
        case "auto_reply":
            patch.replyType = lead.replyType === "genuine" ? "genuine" : "auto_reply";
            break;
        case "unsubscribe":
            patch.replyType = "unsubscribe";
            patch.unsubscribedAt = receivedAt;
            patch.approved = false;
            patch.nextStepAt = null;
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$suppression$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["suppress"])(lead.email, "unsubscribe", {
                leadId: lead.id,
                note: `Unsubscribe request: "${raw.subject.slice(0, 120)}"`
            });
            break;
        case "bounce_hard":
            patch.replyType = "bounce_hard";
            patch.bounceType = "hard";
            patch.bouncedAt = receivedAt;
            patch.nextStepAt = null;
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$suppression$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["suppress"])(lead.email, "bounce_hard", {
                leadId: lead.id,
                note: raw.subject.slice(0, 200)
            });
            break;
        case "bounce_soft":
            patch.replyType = "bounce_soft";
            patch.bounceType = "soft";
            // Soft bounces are recorded and pause follow-ups but do NOT suppress the
            // address — mailboxes fill up and come back.
            patch.nextStepAt = null;
            break;
        default:
            break;
    }
    await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].update(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"]).set(patch).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"].id, lead.id));
}
const CLASS_LABEL = {
    genuine: "reply",
    auto_reply: "auto-reply",
    out_of_office: "out-of-office",
    bounce_hard: "hard bounce",
    bounce_soft: "soft bounce",
    unsubscribe: "unsubscribe",
    unmatched: "unmatched"
};
function messageDate(msg) {
    const internal = msg.internalDate ? Number(msg.internalDate) : NaN;
    if (Number.isFinite(internal) && internal > 0) return new Date(internal);
    const dateHeader = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$gmail$2d$poll$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["header"])(msg.payload, "Date");
    const parsed = dateHeader ? new Date(dateHeader) : null;
    if (parsed && !Number.isNaN(parsed.getTime())) return parsed;
    return new Date();
}
async function syncReplies(options = {}) {
    const result = {
        scanned: 0,
        matched: 0,
        genuineReplies: 0,
        autoReplies: 0,
        outOfOffice: 0,
        hardBounces: 0,
        softBounces: 0,
        unsubscribes: 0,
        unmatched: 0,
        duplicates: 0,
        cursor: 0
    };
    const enabled = options.force === true || await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].replyTrackingEnabled) === "true";
    if (!enabled) {
        result.skipped = "Reply tracking is off";
        return result;
    }
    const cursorRaw = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].replySyncCursor);
    const afterMs = Number.parseInt(cursorRaw ?? "0", 10) || 0;
    result.cursor = afterMs;
    const ids = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$gmail$2d$poll$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["listInboundMessageIds"])(afterMs, 100);
    if (ids.length === 0) {
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["setSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].replySyncLastAt, new Date().toISOString());
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["setSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].replySyncLastResult, JSON.stringify({
            ...result,
            at: new Date().toISOString()
        }));
        return result;
    }
    // Our own addresses — never treat an outbound copy as an inbound reply.
    const senderPool = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].senderPool);
    let highestDate = afterMs;
    for (const { id } of ids){
        result.scanned++;
        // Idempotency gate: claim the message id before doing any work.
        const claimed = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].insert(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["inboundMessages"]).values({
            gmailMessageId: id,
            classification: "unmatched",
            matchedBy: "none"
        }).onConflictDoNothing({
            target: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["inboundMessages"].gmailMessageId
        }).returning({
            id: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["inboundMessages"].id
        });
        if (claimed.length === 0) {
            result.duplicates++;
            continue;
        }
        try {
            const msg = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$gmail$2d$poll$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getMessage"])(id);
            const fromRaw = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$gmail$2d$poll$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["header"])(msg.payload, "From");
            const { email: fromEmail } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$gmail$2d$poll$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["parseAddress"])(fromRaw);
            const subject = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$gmail$2d$poll$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["header"])(msg.payload, "Subject");
            const body = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$gmail$2d$poll$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["extractBody"])(msg.payload) || msg.snippet || "";
            const inReplyTo = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$gmail$2d$poll$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["header"])(msg.payload, "In-Reply-To");
            const references = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$gmail$2d$poll$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["parseMessageIdList"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$gmail$2d$poll$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["header"])(msg.payload, "References"));
            const receivedAt = messageDate(msg);
            if (receivedAt.getTime() > highestDate) highestDate = receivedAt.getTime();
            const classification = classifyMessage({
                fromEmail,
                subject,
                body,
                autoSubmitted: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$gmail$2d$poll$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["header"])(msg.payload, "Auto-Submitted"),
                precedence: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$gmail$2d$poll$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["header"])(msg.payload, "Precedence")
            });
            const { lead, matchedBy } = await matchLead(msg.threadId, inReplyTo, references, fromEmail);
            // Our own sender pool replying to itself (forwarding rules etc.)
            if (senderPool && senderPool.includes(fromEmail) && !lead) {
                await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].update(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["inboundMessages"]).set({
                    classification: "unmatched",
                    matchedBy: "none",
                    fromEmail,
                    subject,
                    snippet: msg.snippet ?? "",
                    gmailThreadId: msg.threadId,
                    receivedAt
                }).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["inboundMessages"].gmailMessageId, id));
                continue;
            }
            await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].update(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["inboundMessages"]).set({
                gmailThreadId: msg.threadId,
                leadId: lead?.id ?? null,
                fromEmail,
                subject,
                snippet: (msg.snippet ?? "").slice(0, 500),
                classification,
                matchedBy,
                receivedAt
            }).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["inboundMessages"].gmailMessageId, id));
            if (lead) {
                result.matched++;
                await applyClassificationToLead(lead, classification, receivedAt, {
                    fromEmail,
                    subject
                });
            } else {
                result.unmatched++;
                // Bounces and unsubscribe asks can arrive for an address we know even
                // when the lead was already deleted — still suppress them.
                if (classification === "bounce_hard") {
                    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$suppression$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["suppress"])(fromEmail, "bounce_hard", {
                        note: subject.slice(0, 200)
                    });
                } else if (classification === "unsubscribe") {
                    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$suppression$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["suppress"])(fromEmail, "unsubscribe", {
                        note: subject.slice(0, 200)
                    });
                }
            }
            switch(classification){
                case "genuine":
                    result.genuineReplies++;
                    break;
                case "auto_reply":
                    result.autoReplies++;
                    break;
                case "out_of_office":
                    result.outOfOffice++;
                    break;
                case "bounce_hard":
                    result.hardBounces++;
                    break;
                case "bounce_soft":
                    result.softBounces++;
                    break;
                case "unsubscribe":
                    result.unsubscribes++;
                    break;
                default:
                    break;
            }
            if (lead && classification !== "auto_reply") {
                await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$activity$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["logActivity"])(`${CLASS_LABEL[classification]} from ${lead.channelName ?? lead.email} — matched by ${matchedBy}`, {
                    leadId: lead.id,
                    level: classification === "genuine" ? "success" : classification === "bounce_hard" || classification === "unsubscribe" ? "warn" : "info",
                    stage: "replies"
                });
            }
        } catch (e) {
            // Leave the row in place with an error-ish classification so a retry
            // does not loop forever, and log for the operator.
            await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].update(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["inboundMessages"]).set({
                classification: "unmatched",
                snippet: `processing error: ${e instanceof Error ? e.message : "unknown"}`.slice(0, 500)
            }).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["inboundMessages"].gmailMessageId, id));
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$activity$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["logActivity"])(`Reply sync failed for message ${id}: ${e instanceof Error ? e.message : "unknown"}`, {
                level: "error",
                stage: "replies"
            });
        }
    }
    // Cursor advances only after the batch is fully processed.
    const nextCursor = Math.max(afterMs, highestDate, Date.now() - 5 * 60_000);
    result.cursor = nextCursor;
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["setSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].replySyncCursor, String(nextCursor));
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["setSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].replySyncLastAt, new Date().toISOString());
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["setSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].replySyncLastResult, JSON.stringify({
        ...result,
        at: new Date().toISOString()
    }));
    const touched = result.genuineReplies + result.autoReplies + result.outOfOffice + result.hardBounces + result.softBounces + result.unsubscribes;
    if (touched > 0) {
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$activity$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["logActivity"])(`Reply sync: ${result.genuineReplies} replies, ${result.autoReplies} auto-replies, ` + `${result.outOfOffice} out-of-office, ${result.hardBounces} hard / ${result.softBounces} soft bounces, ` + `${result.unsubscribes} unsubscribes (${result.scanned} scanned, ${result.duplicates} already seen)`, {
            level: "info",
            stage: "replies"
        });
    }
    return result;
}
async function replyStats() {
    const rows = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select({
        classification: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["inboundMessages"].classification,
        c: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["sql"]`count(*)::int`
    }).from(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["inboundMessages"]).groupBy(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["inboundMessages"].classification);
    const map = {};
    for (const r of rows)map[r.classification] = r.c;
    const [enabledRaw, lastAt, lastResultRaw] = await Promise.all([
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].replyTrackingEnabled),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].replySyncLastAt),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["getSetting"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$settings$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SETTING_KEYS"].replySyncLastResult)
    ]);
    let lastResult = null;
    if (lastResultRaw) {
        try {
            lastResult = JSON.parse(lastResultRaw);
        } catch  {
            lastResult = null;
        }
    }
    return {
        genuine: map.genuine ?? 0,
        auto: map.auto_reply ?? 0,
        ooo: map.out_of_office ?? 0,
        hard: map.bounce_hard ?? 0,
        soft: map.bounce_soft ?? 0,
        unsubscribe: map.unsubscribe ?? 0,
        lastSyncAt: lastAt ?? null,
        lastResult,
        enabled: enabledRaw === "true"
    };
}
async function recentInbound(limit = 40) {
    return __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select().from(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["inboundMessages"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["or"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["isNotNull"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["inboundMessages"].leadId), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["isNotNull"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["inboundMessages"].classification))).orderBy(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["sql"]`${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["inboundMessages"].createdAt} desc`).limit(limit);
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/src/lib/settings.ts [instrumentation] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
__turbopack_context__.s([
    "AB_SAMPLE_MIN_SENDS",
    ()=>AB_SAMPLE_MIN_SENDS,
    "BOUNCE_ALERT_THRESHOLD",
    ()=>BOUNCE_ALERT_THRESHOLD,
    "DEFAULT_AUTO_SEND_END",
    ()=>DEFAULT_AUTO_SEND_END,
    "DEFAULT_AUTO_SEND_INTERVAL",
    ()=>DEFAULT_AUTO_SEND_INTERVAL,
    "DEFAULT_AUTO_SEND_START",
    ()=>DEFAULT_AUTO_SEND_START,
    "DEFAULT_FOLLOWUP_DELAY_DAYS",
    ()=>DEFAULT_FOLLOWUP_DELAY_DAYS,
    "DEFAULT_FOLLOWUP_MAX_COUNT",
    ()=>DEFAULT_FOLLOWUP_MAX_COUNT,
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
    // Public origin of this app — used to build the opt-out link in the footer.
    publicUrl: "PUBLIC_APP_URL",
    // Reply / bounce polling through the existing Gmail OAuth
    replyTrackingEnabled: "REPLY_TRACKING_ENABLED",
    replySyncCursor: "REPLY_SYNC_CURSOR",
    replySyncLastAt: "REPLY_SYNC_LAST_AT",
    replySyncLastResult: "REPLY_SYNC_LAST_RESULT",
    // A/B testing definitions (JSON: { A: {…}, B: {…} })
    abVariants: "AB_VARIANTS",
    abTestEnabled: "AB_TEST_ENABLED",
    // Custom tags created by the user (JSON array of strings)
    customTags: "CUSTOM_TAGS",
    // Multi-sender rotation (JSON array of "Name <email>" entries)
    senderPool: "SENDER_POOL",
    senderRotationEnabled: "SENDER_ROTATION_ENABLED",
    // Follow-ups
    autoFollowUpEnabled: "AUTO_FOLLOW_UP_ENABLED",
    followupDelayDays: "FOLLOWUP_DELAY_DAYS",
    followupMaxCount: "FOLLOWUP_MAX_COUNT",
    warmupEnabled: "WARMUP_ENABLED",
    hunterApiKey: "HUNTER_API_KEY"
};
const DEFAULT_SCHEDULE_TIME = "07:00";
const DEFAULT_AUTO_SEND_INTERVAL = 5; // minutes between emails
const DEFAULT_AUTO_SEND_START = 9; // 9 AM
const DEFAULT_AUTO_SEND_END = 17; // 5 PM
const DEFAULT_FOLLOWUP_DELAY_DAYS = 4;
const DEFAULT_FOLLOWUP_MAX_COUNT = 2;
const BOUNCE_ALERT_THRESHOLD = 0.03; // 3% of sends
const AB_SAMPLE_MIN_SENDS = 100; // "100+ sends per variant" note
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
"[project]/src/lib/suppression.ts [instrumentation] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
__turbopack_context__.s([
    "filterSuppressed",
    ()=>filterSuppressed,
    "isSuppressed",
    ()=>isSuppressed,
    "listSuppressions",
    ()=>listSuppressions,
    "normalizeEmail",
    ()=>normalizeEmail,
    "suppress",
    ()=>suppress,
    "suppressionCounts",
    ()=>suppressionCounts,
    "unsubscribeLead",
    ()=>unsubscribeLead,
    "unsuppress",
    ()=>unsuppress
]);
// Suppression list: hard bounces and unsubscribes land here automatically and
// the send stage refuses to touch a matching address. `src/lib/sending.ts`
// checks this list before every outbound email, and the sheet/discovery
// importers consult it too so suppressed contacts never even enter the queue.
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/db/index.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/db/schema.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/drizzle-orm/sql/expressions/conditions.js [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/drizzle-orm/sql/sql.js [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$activity$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/activity.ts [instrumentation] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$activity$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$activity$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
;
function normalizeEmail(raw) {
    return (raw ?? "").trim().toLowerCase();
}
async function isSuppressed(email) {
    const addr = normalizeEmail(email);
    if (!addr) return false;
    try {
        const rows = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select({
            email: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["suppressions"].email
        }).from(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["suppressions"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["suppressions"].email, addr)).limit(1);
        return rows.length > 0;
    } catch  {
        // Table missing during first boot — fail OPEN so sending still works;
        // schema-check creates it on the next restart.
        return false;
    }
}
async function filterSuppressed(emails) {
    const clean = [
        ...new Set(emails.map(normalizeEmail).filter(Boolean))
    ];
    if (clean.length === 0) return new Set();
    try {
        const rows = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select({
            email: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["suppressions"].email
        }).from(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["suppressions"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["inArray"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["suppressions"].email, clean));
        return new Set(rows.map((r)=>r.email));
    } catch  {
        return new Set();
    }
}
async function suppress(email, reason, opts = {}) {
    const addr = normalizeEmail(email);
    if (!addr || !addr.includes("@")) return false;
    try {
        await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].insert(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["suppressions"]).values({
            email: addr,
            reason,
            leadId: opts.leadId ?? null,
            note: opts.note ?? null
        }).onConflictDoNothing({
            target: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["suppressions"].email
        });
        return true;
    } catch (e) {
        console.error("suppress() failed", e);
        return false;
    }
}
async function unsuppress(email) {
    const addr = normalizeEmail(email);
    if (!addr) return false;
    await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].delete(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["suppressions"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["suppressions"].email, addr));
    return true;
}
async function listSuppressions(limit = 500) {
    try {
        return await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select().from(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["suppressions"]).orderBy(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["sql"]`${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["suppressions"].ts} desc`).limit(limit);
    } catch  {
        return [];
    }
}
async function suppressionCounts() {
    try {
        const rows = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select({
            reason: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["suppressions"].reason,
            c: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["sql"]`count(*)::int`
        }).from(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["suppressions"]).groupBy(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["suppressions"].reason);
        const out = {};
        for (const r of rows)out[r.reason] = r.c;
        return out;
    } catch  {
        return {};
    }
}
async function unsubscribeLead(leadId, note = "unsubscribe request") {
    const [lead] = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select().from(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"].id, leadId)).limit(1);
    if (!lead) return;
    await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].update(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"]).set({
        unsubscribedAt: new Date(),
        replyType: "unsubscribe",
        approved: false,
        error: null,
        updatedAt: new Date()
    }).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["leads"].id, leadId));
    await suppress(lead.email, "unsubscribe", {
        leadId,
        note
    });
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$activity$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["logActivity"])(`${lead.channelName ?? `Lead #${leadId}`} unsubscribed — suppressed`, {
        leadId,
        level: "warn",
        stage: "suppression"
    });
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
];

//# sourceMappingURL=src_04fis2_0ce1b7._.js.map