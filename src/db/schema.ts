import {
  pgTable,
  serial,
  text,
  integer,
  bigint,
  real,
  boolean,
  timestamp,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const leads = pgTable(
  "leads",
  {
    id: serial("id").primaryKey(),
    videoUrl: text("video_url").notNull(),
    videoId: text("video_id"),
    channelId: text("channel_id"),

    // Channel research
    channelUrl: text("channel_url"),
    channelName: text("channel_name"),
    channelThumbnail: text("channel_thumbnail"),
    channelDescription: text("channel_description"),
    channelPublishedAt: text("channel_published_at"),
    channelCountry: text("channel_country"),
    subscribers: integer("subscribers"),
    totalViews: bigint("total_views", { mode: "number" }),
    videoCount: integer("video_count"),

    // Contact
    email: text("email"),
    emailSource: text("email_source"), // sheet | imported | description | manual | enrichment

    // Provenance
    sourceRow: integer("source_row"),
    sourceBatch: text("source_batch"),
    sourceVideoTitle: text("source_video_title"),
    sourceVideoViews: integer("source_video_views"),

    // Computed analytics (LONG-FORM ONLY)
    avgViews: integer("avg_views"),
    medianViews: integer("median_views"),
    recentAvgViews: integer("recent_avg_views"),
    uploadFrequency: real("upload_frequency"),
    trend: text("trend"),
    topVideoTitle: text("top_video_title"),
    topVideoViews: integer("top_video_views"),
    performanceSummary: text("performance_summary"),

    // Shorts vs long-form split
    longformCount: integer("longform_count"),
    shortsCount: integer("shorts_count"),
    shortsMedianViews: integer("shorts_median_views"),
    shortsFrequency: real("shorts_frequency"),
    contentMix: text("content_mix"),

    // Lead Scoring & Niche
    niche: text("niche"),
    leadScore: integer("lead_score"), // 0-100
    variantId: text("variant_id"), // A/B test variant

    // Gemini / AI
    aiQualified: boolean("ai_qualified"),
    aiOpportunity: text("ai_opportunity"),
    aiReason: text("ai_reason"),
    emailSubject: text("email_subject"),
    emailCopy: text("email_copy"),

    // Tracking (Outcome)
    trackingToken: text("tracking_token"),
    openedAt: timestamp("opened_at", { withTimezone: true }),
    clickedAt: timestamp("clicked_at", { withTimezone: true }),
    repliedAt: timestamp("replied_at", { withTimezone: true }),
    bouncedAt: timestamp("bounced_at", { withTimezone: true }),
    unsubscribedAt: timestamp("unsubscribed_at", { withTimezone: true }),

    // Follow-ups
    parentLeadId: integer("parent_lead_id"),
    sequenceStep: integer("sequence_step").default(0),
    nextStepAt: timestamp("next_step_at", { withTimezone: true }),

    // Workflow
    status: text("status").notNull().default("new"),
    approved: boolean("approved").notNull().default(false),
    error: text("error"),
    senderEmail: text("sender_email"), // Multi-sender rotation
    gmailMessageId: text("gmail_message_id"),
    gmailThreadId: text("gmail_thread_id"),
    gmailDraftId: text("gmail_draft_id"),
    sentAt: timestamp("sent_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("leads_status_idx").on(t.status),
    index("leads_channel_idx").on(t.channelId),
    index("leads_parent_idx").on(t.parentLeadId),
    uniqueIndex("leads_video_id_unique").on(t.videoId),
    uniqueIndex("leads_tracking_token_unique").on(t.trackingToken),
  ]
);

export const leadVideos = pgTable(
  "lead_videos",
  {
    id: serial("id").primaryKey(),
    leadId: integer("lead_id")
      .notNull()
      .references(() => leads.id, { onDelete: "cascade" }),
    videoId: text("video_id").notNull(),
    title: text("title"),
    url: text("url"),
    publishedAt: text("published_at"),
    views: integer("views"),
    likes: integer("likes"),
    comments: integer("comments"),
    durationSec: integer("duration_sec"),
    thumbnail: text("thumbnail"),
    isShort: boolean("is_short").notNull().default(false),
  },
  (t) => [index("lead_videos_lead_idx").on(t.leadId)]
);

export const trackingEvents = pgTable("tracking_events", {
  id: serial("id").primaryKey(),
  token: text("token").notNull(),
  type: text("type").notNull(), // open | click
  linkId: text("link_id"),
  ts: timestamp("ts", { withTimezone: true }).notNull(),
  ua: text("ua"),
  ipHash: text("ip_hash"),
  isProxy: boolean("is_proxy").default(false),
  syncedAt: timestamp("synced_at", { withTimezone: true }).defaultNow(),
});

export const suppressions = pgTable("suppressions", {
  email: text("email").primaryKey(),
  reason: text("reason").notNull(), // bounce | unsubscribe | manual
  ts: timestamp("ts", { withTimezone: true }).notNull().defaultNow(),
});

export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: text("value"),
});

export const discoveryRuns = pgTable(
  "discovery_runs",
  {
    id: serial("id").primaryKey(),
    trigger: text("trigger").notNull().default("manual"),
    status: text("status").notNull().default("running"),
    queries: text("queries").notNull(),
    config: text("config"),
    searchCalls: integer("search_calls").notNull().default(0),
    videosScanned: integer("videos_scanned").notNull().default(0),
    channelsScanned: integer("channels_scanned").notNull().default(0),
    qualified: integer("qualified").notNull().default(0),
    imported: integer("imported").notNull().default(0),
    duplicates: integer("duplicates").notNull().default(0),
    shortsRejected: integer("shorts_rejected").notNull().default(0),
    filtersRejected: integer("filters_rejected").notNull().default(0),
    error: text("error"),
    sample: text("sample"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    completedAt: timestamp("completed_at", { withTimezone: true }),
  },
  (t) => [index("discovery_runs_created_idx").on(t.createdAt)]
);

export const warmupStats = pgTable("warmup_stats", {
  id: serial("id").primaryKey(),
  senderEmail: text("sender_email").notNull(),
  date: text("date").notNull(), // YYYY-MM-DD
  sentCount: integer("sent_count").default(0),
  limit: integer("limit").notNull(),
});

export const activityLog = pgTable(
  "activity_log",
  {
    id: serial("id").primaryKey(),
    leadId: integer("lead_id"),
    level: text("level").notNull().default("info"),
    stage: text("stage"),
    message: text("message").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("activity_created_idx").on(t.createdAt)]
);

export type Lead = typeof leads.$inferSelect;
export type LeadVideo = typeof leadVideos.$inferSelect;
export type TrackingEvent = typeof trackingEvents.$inferSelect;
export type Suppression = typeof suppressions.$inferSelect;
export type WarmupStat = typeof warmupStats.$inferSelect;
