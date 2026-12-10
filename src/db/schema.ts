import {
  pgTable,
  serial,
  text,
  integer,
  bigint,
  real,
  boolean,
  timestamp,
  jsonb,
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
    variantId: text("variant_id"), // A/B test variant — written once at generation, never changed
    podcastMode: boolean("podcast_mode"), // null = automatic routing; true/false = manual override
    podcastDetected: boolean("podcast_detected"), // nullable AI classification for automatic routing
    podcastRouteReason: text("podcast_route_reason"),

    // User-defined tags (free text, e.g. "Email not found", "VIP") — JSON array
    tags: text("tags"),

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
    // Reply classification from Gmail polling:
    // genuine | auto_reply | out_of_office | bounce_hard | bounce_soft | unsubscribe
    replyType: text("reply_type"),
    bounceType: text("bounce_type"), // hard | soft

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
    // Follow-up tracking (see src/lib/followups.ts). A sent lead becomes
    // eligible for a follow-up after SENT + followupDelayDays.
    followupCount: integer("followup_count").notNull().default(0),
    lastFollowupAt: timestamp("last_followup_at", { withTimezone: true }),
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
    index("leads_thread_idx").on(t.gmailThreadId),
    index("leads_message_idx").on(t.gmailMessageId),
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
  reason: text("reason").notNull(), // bounce_hard | bounce_soft | unsubscribe | manual
  note: text("note"),
  leadId: integer("lead_id"),
  ts: timestamp("ts", { withTimezone: true }).notNull().defaultNow(),
});

/**
 * Tombstone of every deleted lead. New imports must never resurrect a lead the
 * user deliberately removed (`src/lib/deleted-leads.ts`).
 */
export const deletedLeads = pgTable(
  "deleted_leads",
  {
    id: serial("id").primaryKey(),
    videoId: text("video_id"),
    channelId: text("channel_id"),
    channelUrl: text("channel_url"),
    email: text("email"),
    channelName: text("channel_name"),
    leadId: integer("lead_id"), // original leads.id at delete time
    reason: text("reason"),
    snapshot: text("snapshot"), // JSON snapshot of the full lead and its researched videos
    deletedAt: timestamp("deleted_at", { withTimezone: true }).notNull().defaultNow(),
    restoredAt: timestamp("restored_at", { withTimezone: true }),
  },
  (t) => [
    index("deleted_leads_video_idx").on(t.videoId),
    index("deleted_leads_channel_idx").on(t.channelId),
  ]
);

/**
 * Gmail messages observed by the reply poller. One row per Gmail message id —
 * the unique index makes polling idempotent even if a sync run is repeated.
 */
export const inboundMessages = pgTable(
  "inbound_messages",
  {
    id: serial("id").primaryKey(),
    gmailMessageId: text("gmail_message_id").notNull(),
    gmailThreadId: text("gmail_thread_id"),
    leadId: integer("lead_id"),
    fromEmail: text("from_email"),
    subject: text("subject"),
    snippet: text("snippet"),
    // genuine | auto_reply | out_of_office | bounce_hard | bounce_soft | unsubscribe | unmatched
    classification: text("classification").notNull(),
    matchedBy: text("matched_by"), // thread | in_reply_to | references | sender | none
    receivedAt: timestamp("received_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("inbound_gmail_id_unique").on(t.gmailMessageId),
    index("inbound_lead_idx").on(t.leadId),
  ]
);

/**
 * Mirror of the Cloudflare Worker `links` table (token + linkid → original
 * URL), populated when links are wrapped. Used by analytics for the per-link
 * click breakdown (booking link vs website link).
 */
export const trackingLinks = pgTable(
  "tracking_links",
  {
    token: text("token").notNull(),
    linkId: text("link_id").notNull(),
    url: text("url").notNull(),
    label: text("label"), // booking | website | other
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("tracking_links_token_link_unique").on(t.token, t.linkId),
    index("tracking_links_token_idx").on(t.token),
  ]
);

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

export const authUser = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  role: text("role").notNull().default("user"),
  banned: boolean("banned").notNull().default(false),
  banReason: text("ban_reason"),
  banExpires: timestamp("ban_expires", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const userPermissions = pgTable("user_permissions", {
  userId: text("user_id").primaryKey().references(() => authUser.id, { onDelete: "cascade" }),
  permissions: jsonb("permissions").$type<string[]>().notNull().default([]),
  updatedBy: text("updated_by"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const userDesignations = pgTable("user_designations", {
  userId: text("user_id").primaryKey().references(() => authUser.id, { onDelete: "cascade" }),
  designations: jsonb("designations").$type<string[]>().notNull().default([]),
  updatedBy: text("updated_by"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const authSession = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id").notNull().references(() => authUser.id, { onDelete: "cascade" }),
  impersonatedBy: text("impersonated_by"),
}, (t) => [index("session_user_id_idx").on(t.userId)]);

export const authAccount = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id").notNull().references(() => authUser.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true }),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { withTimezone: true }),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("account_user_id_idx").on(t.userId)]);

export const authVerification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("verification_identifier_idx").on(t.identifier)]);

export const activityLog = pgTable(
  "activity_log",
  {
    id: serial("id").primaryKey(),
    actorId: text("actor_id").references(() => authUser.id, { onDelete: "set null" }),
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

/**
 * A/B test definitions live in `settings` as `AB_VARIANTS` JSON so they can be
 * edited without a migration. Shape: { A: {...}, B: {...} } — see
 * src/lib/variants.ts for the canonical types.
 */

export const userAuditLog = pgTable("user_audit_log", {
  id: serial("id").primaryKey(),
  actorId: text("actor_id"),
  subjectUserId: text("subject_user_id"),
  action: text("action").notNull(),
  details: jsonb("details").$type<Record<string, unknown>>().notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  index("user_audit_actor_idx").on(t.actorId, t.id),
  index("user_audit_subject_idx").on(t.subjectUserId, t.id),
]);

export type Lead = typeof leads.$inferSelect;
export type LeadVideo = typeof leadVideos.$inferSelect;
export type TrackingEvent = typeof trackingEvents.$inferSelect;
export type Suppression = typeof suppressions.$inferSelect;
export type WarmupStat = typeof warmupStats.$inferSelect;
export type DeletedLead = typeof deletedLeads.$inferSelect;
export type InboundMessage = typeof inboundMessages.$inferSelect;
export type TrackingLink = typeof trackingLinks.$inferSelect;
