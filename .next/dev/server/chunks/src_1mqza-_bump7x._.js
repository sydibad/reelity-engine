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
    "reply_type" text,
    "bounce_type" text,
    "tags" text,
    "followup_count" integer DEFAULT 0 NOT NULL,
    "last_followup_at" timestamp with time zone,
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
    "note" text,
    "lead_id" integer,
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
  )`,
    deleted_leads: `CREATE TABLE IF NOT EXISTS "deleted_leads" (
    "id" serial PRIMARY KEY,
    "video_id" text,
    "channel_id" text,
    "channel_url" text,
    "email" text,
    "channel_name" text,
    "lead_id" integer,
    "reason" text,
    "deleted_at" timestamp with time zone DEFAULT now() NOT NULL
  )`,
    inbound_messages: `CREATE TABLE IF NOT EXISTS "inbound_messages" (
    "id" serial PRIMARY KEY,
    "gmail_message_id" text NOT NULL,
    "gmail_thread_id" text,
    "lead_id" integer,
    "from_email" text,
    "subject" text,
    "snippet" text,
    "classification" text NOT NULL,
    "matched_by" text,
    "received_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT now() NOT NULL
  )`,
    tracking_links: `CREATE TABLE IF NOT EXISTS "tracking_links" (
    "token" text NOT NULL,
    "link_id" text NOT NULL,
    "url" text NOT NULL,
    "label" text,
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
        column: "reply_type",
        ddl: `text`
    },
    {
        table: "leads",
        column: "bounce_type",
        ddl: `text`
    },
    {
        table: "leads",
        column: "tags",
        ddl: `text`
    },
    {
        table: "leads",
        column: "followup_count",
        ddl: `integer DEFAULT 0 NOT NULL`
    },
    {
        table: "leads",
        column: "last_followup_at",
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
        column: "note",
        ddl: `text`
    },
    {
        table: "suppressions",
        column: "lead_id",
        ddl: `integer`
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
    },
    // ---- deleted_leads
    {
        table: "deleted_leads",
        column: "video_id",
        ddl: `text`
    },
    {
        table: "deleted_leads",
        column: "channel_id",
        ddl: `text`
    },
    {
        table: "deleted_leads",
        column: "channel_url",
        ddl: `text`
    },
    {
        table: "deleted_leads",
        column: "email",
        ddl: `text`
    },
    {
        table: "deleted_leads",
        column: "channel_name",
        ddl: `text`
    },
    {
        table: "deleted_leads",
        column: "lead_id",
        ddl: `integer`
    },
    {
        table: "deleted_leads",
        column: "reason",
        ddl: `text`
    },
    {
        table: "deleted_leads",
        column: "deleted_at",
        ddl: `timestamp with time zone DEFAULT now() NOT NULL`
    },
    // ---- inbound_messages
    {
        table: "inbound_messages",
        column: "gmail_message_id",
        ddl: `text NOT NULL`
    },
    {
        table: "inbound_messages",
        column: "gmail_thread_id",
        ddl: `text`
    },
    {
        table: "inbound_messages",
        column: "lead_id",
        ddl: `integer`
    },
    {
        table: "inbound_messages",
        column: "from_email",
        ddl: `text`
    },
    {
        table: "inbound_messages",
        column: "subject",
        ddl: `text`
    },
    {
        table: "inbound_messages",
        column: "snippet",
        ddl: `text`
    },
    {
        table: "inbound_messages",
        column: "classification",
        ddl: `text NOT NULL`
    },
    {
        table: "inbound_messages",
        column: "matched_by",
        ddl: `text`
    },
    {
        table: "inbound_messages",
        column: "received_at",
        ddl: `timestamp with time zone`
    },
    {
        table: "inbound_messages",
        column: "created_at",
        ddl: `timestamp with time zone DEFAULT now() NOT NULL`
    },
    // ---- tracking_links
    {
        table: "tracking_links",
        column: "token",
        ddl: `text NOT NULL`
    },
    {
        table: "tracking_links",
        column: "link_id",
        ddl: `text NOT NULL`
    },
    {
        table: "tracking_links",
        column: "url",
        ddl: `text NOT NULL`
    },
    {
        table: "tracking_links",
        column: "label",
        ddl: `text`
    },
    {
        table: "tracking_links",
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
    `CREATE INDEX IF NOT EXISTS "discovery_runs_created_idx" ON "discovery_runs" ("created_at")`,
    `CREATE INDEX IF NOT EXISTS "leads_thread_idx" ON "leads" ("gmail_thread_id")`,
    `CREATE INDEX IF NOT EXISTS "leads_message_idx" ON "leads" ("gmail_message_id")`,
    `CREATE INDEX IF NOT EXISTS "deleted_leads_video_idx" ON "deleted_leads" ("video_id")`,
    `CREATE INDEX IF NOT EXISTS "deleted_leads_channel_idx" ON "deleted_leads" ("channel_id")`,
    `CREATE UNIQUE INDEX IF NOT EXISTS "inbound_gmail_id_unique" ON "inbound_messages" ("gmail_message_id")`,
    `CREATE INDEX IF NOT EXISTS "inbound_lead_idx" ON "inbound_messages" ("lead_id")`,
    `CREATE UNIQUE INDEX IF NOT EXISTS "tracking_links_token_link_unique" ON "tracking_links" ("token", "link_id")`,
    `CREATE INDEX IF NOT EXISTS "tracking_links_token_idx" ON "tracking_links" ("token")`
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
];

//# sourceMappingURL=src_1mqza-_bump7x._.js.map