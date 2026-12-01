# Reelity Outbound OS — Technical Manual (v1.1)

This document provides a low-level overview of the system architecture, data flow, and integration
points for developers maintaining or extending the platform.

> **Maintenance rule:** every feature added or removed must update this manual **and**
> `CHANGELOG.md`. Section numbers are stable — add to them, do not renumber casually.

---

## 1. Technical Stack
- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript (Strict mode)
- **Styling**: Tailwind CSS v4 (using CSS variables for theming)
- **Database**: PostgreSQL
- **ORM**: Drizzle ORM with the **node-postgres** driver (`drizzle-orm/node-postgres` + `pg`).
  Because of that, `db.execute(sql\`…\`).rows` is valid; raw SQL aggregates must still be cast
  (`count(*)::int`) because Postgres returns `bigint` counts as strings.
- **Icons**: Lucide React
- **Runtimes**: Node.js 20+
- **Edge worker**: Cloudflare Worker + D1 (`worker/`) for open pixels and link redirects.

---

## 2. Directory Architecture

```text
src/
├── app/                      # Routes and UI Pages
│   ├── api/
│   │   ├── analytics/        # KPI payload incl. ranges, links, possible opens
│   │   ├── automation/       # Schedule + auto-send config, manual run
│   │   ├── deleted-leads/    # Deleted-lead tombstone gate (list / restore)
│   │   ├── discovery/        # Native YouTube discovery
│   │   ├── followups/        # Follow-up config + manual run
│   │   ├── gmail/            # OAuth auth + callback
│   │   ├── leads/            # Pipeline CRUD, import, requeue
│   │   ├── pipeline/         # Stage runner
│   │   ├── replies/          # Reply poll status / manual poll / toggle
│   │   ├── settings/         # Connections (masks secrets, normalizes URLs)
│   │   ├── sheets/           # Sheet config + sync (Postgres → Sheets)
│   │   ├── stats/            # Dashboard counters + outcomes + variants
│   │   ├── suppressions/     # Suppression list CRUD
│   │   ├── tags/             # Custom tag vocabulary
│   │   ├── unsubscribe/      # One-click opt-out used by the email footer
│   │   └── variants/         # A/B definitions + performance
│   ├── analytics/            # KPI Dashboard (custom date ranges)
│   ├── customize/            # Theme customizer
│   ├── discover/             # YouTube Discovery
│   ├── leads/                # Lead Pipeline + lead detail
│   ├── settings/             # Connections (A/B, senders, follow-ups, suppression…)
│   ├── source/               # Sheet & Schedule
│   ├── u/[token]/            # Public unsubscribe landing page
│   ├── globals.css           # Tailwind entry + theme variable defaults
│   └── layout.tsx            # Root wrapper (ThemeProvider + Sidebar)
├── components/               # UI Components
│   ├── ui.tsx                # Atomic UI Kit (Btn, Panel, Toggle, StatusPill)
│   ├── theme-provider.tsx    # Context for accent color / density / corners
│   ├── sidebar.tsx           # Navigation + integration status polling
│   └── ...                   # Stage-specific controls (RunControls, ActivityFeed)
├── lib/                      # Core Business Logic (The "Engine")
│   ├── youtube.ts            # YT Data API client + Shorts classification
│   ├── gemini.ts             # Google AI client (Batching + Retries)
│   ├── llm.ts                # Unified LLM abstraction (Cloud vs Local)
│   ├── pipeline.ts           # Orchestrator for the 4-stage outbound flow
│   ├── sending.ts            # Sending hygiene: daily limit, drip, window,
│   │                         # sender rotation, opt-out footer
│   ├── gmail.ts              # OAuth + MIME + draft/send (readonly scope)
│   ├── gmail-poll.ts         # Raw Gmail REST access for reply polling
│   ├── replies.ts            # Matching + classification + lead updates
│   ├── suppression.ts        # Suppression list + unsubscribe helper
│   ├── deleted-leads.ts      # Tombstone gate against re-import
│   ├── variants.ts           # A/B definitions, assignment, performance
│   ├── followups.ts          # Follow-up engine (implemented, not a placeholder)
│   ├── hunter.ts             # Manual Find email (never called automatically)
│   ├── scroll-restore.ts     # Frame-accurate list scroll restoration (v1.5, fixed v1.6)
│   ├── metrics.ts            # Long-form vs Shorts research metrics (prompting)
│   ├── analytics.ts          # Outcome analytics: ranges, funnel, links
│   ├── discovery.ts          # Native YouTube keyword search + ICP filtering
│   ├── sheet-sync.ts         # Google Sheets EXPORT (leads/activity/suppressions)
│   ├── scheduler.ts          # Unattended daily run, auto-send, reply poll,
│   │                         # follow-up cadence
│   ├── schema-check.ts       # Self-healing database sync (DDL-on-boot)
│   └── tracking.ts           # Worker sync, link wrapping, pixel (DO NOT EDIT)
├── db/                       # Database
│   ├── schema.ts             # Drizzle table definitions
│   └── index.ts              # Connection pool (node-postgres)
└── instrumentation.ts        # Server boot entry point (scheduler + schema sync)
```

---

## 3. Database Schema

The database uses a **Self-Healing Layer** (`src/lib/schema-check.ts`). On every server boot the
app inspects `information_schema.columns` and runs `ALTER TABLE … ADD COLUMN` / `CREATE TABLE` to
match the code's expectations.

### Key tables
- **`leads`** — central prospect store. Tracks status (`new`, `researched`, `ready`,
  `email_required`, `drafted`, `sent`, `failed`), contact info, computed metrics, AI analysis,
  tracking timestamps (`opened_at`, `clicked_at`, `replied_at`, `bounced_at`,
  `unsubscribed_at`), `reply_type`, `bounce_type`, `variant_id`, `tags` (JSON array of strings),
  `sender_email`, `gmail_message_id`, `gmail_thread_id` and follow-up counters
  (`followup_count`, `last_followup_at`).
- **`lead_videos`** — recent upload history per channel (up to 20).
- **`settings`** — persistent key-value store for API keys, prompt template, OAuth tokens, A/B
  variant definitions, custom tags, sender pool and sync cursors.
- **`discovery_runs`** — audit log for native YouTube search operations.
- **`activity_log`** — system-wide log used by the “Live Ops Log” UI.
- **`tracking_events`** — local mirror of Worker events (`is_proxy` marks scanner/proxy hits).
- **`tracking_links`** — local mirror of the Worker's `links` table (`token`, `link_id`, `url`,
  `label` ∈ {booking, website, other}). Powers the per-link click breakdown.
- **`suppressions`** — `email` (PK), `reason` (`bounce_hard` | `bounce_soft` | `unsubscribe` |
  `manual`), `note`, `lead_id`, `ts`.
- **`deleted_leads`** — tombstones (`video_id`, `channel_id`, `channel_url`, `email`,
  `channel_name`, `lead_id`, `reason`, `deleted_at`). The import gate.
- **`inbound_messages`** — one row per processed Gmail message (`gmail_message_id` unique),
  with `lead_id`, `classification`, `matched_by`, `received_at`. Makes polling idempotent.
- **`warmup_stats`** — per-sender per-day send counts for the warm-up auto-scaler.

---

## 4. The Outbound Pipeline

Logic resides in `src/lib/pipeline.ts`. The pipeline is **batch-processed** and **idempotent**.

### Stage 01: Research (YouTube)
- **Input**: video URL.
- **Logic**: Video ID → Channel ID → channel data → uploads playlist → last 20 videos.
- **Optimization**: channel cache — a second lead on a researched channel clones data with zero
  API calls.
- **Shorts detection**: `classifyShorts` in `youtube.ts` uses duration buckets (≤60s Short,
  >180s long) and probes `/shorts/` only for the ambiguous 61–180s band.

### Stage 02: Generate (AI)
- **Routing**: automatic podcast-vs-standard decisions are made by the configured Gemini/local model
  from the channel name, description, and recent titles before email generation. It requires evidence
  that the channel itself produces a recurring show; a search query, one-off guest appearance,
  generic “episode/interview” wording, or numbered videos are insufficient. AI route and rationale
  are stored for consistent generation/attachments and shown on lead cards. It adds one compact
  classifier request per Gemini generation batch (or one local-model classification per lead).
  Uncertain or unavailable classification safely defaults to Standard; per-lead manual overrides still win.
- **Podcast angle**: `src/lib/podcastAngle.ts` selects PACKAGING, BREAKOUT, CLIPS, or WORKLOAD
  from stored long-form episode titles/views/age and channel Shorts count. The selected angle,
  computed evidence, best episode label and views are prepended before the podcast prompt; the
  model is explicitly told to use only that angle. Each podcast lead logs its angle to Activity,
  and the generation batch logs a count by angle to Activity and server output.
- **Engine**: `src/lib/llm.ts` switches between Gemini (cloud, batched, RPM-paced) and any
  OpenAI-compatible local server.
- **Batch alignment (v1.5) — the cross-lead contamination fix.** Several prospects share one
  Gemini request, so the response must be matched back to the right lead. Checking the array
  *length* alone is not enough: a shuffled or cross-written response has the right length and
  silently puts one lead's email on another. `analyzeBatch` therefore:
  1. requires a `leadRef` (brief number) on every object, enforced in the response schema;
  2. verifies the refs form a complete, duplicate-free `1…N` permutation and sorts by
     `leadRef` — a correct-but-misordered response is repaired, not trusted;
  3. compares each email's text against the *other* channels' names and rejects the batch if
     brief *i*'s copy mentions brief *j*'s channel, which catches a model that echoes the right
     number but writes the wrong copy.
  A rejected batch throws, the pipeline logs why, and every lead in it is regenerated with its
  own request — one brief per request cannot misalign. `analyzeMany` passes the channel names
  through as `leadNames` to enable step 3.
- **A/B variants**: before the prompt is built, `assignVariantForLead()` assigns the lead a
  variant (50/50, balance-aware). The variant's `instruction`, `subjectInstruction` and
  `subjectPrefix` are appended to the prompt **after** the template so they win. The assignment
  is guarded by `variant_id IS NULL`, so it can never change later.
- **Email resolution**: public emails are extracted from descriptions; otherwise the lead becomes
  `email_required` (manual queue).

### Stage 03: Draft (Gmail)
- Creates a Gmail draft for approved `ready` leads.

### Stage 04: Send (Gmail)
Enforced in this order for **every** lead:

1. **Suppression gate** — `isSuppressed(email)`; suppressed leads are skipped and marked.
2. **Sending hygiene** (`src/lib/sending.ts`): daily limit (default 40) → sending window
   (`AUTO_SEND_START_HOUR`–`AUTO_SEND_END_HOUR`) → drip interval (`AUTO_SEND_INTERVAL_MIN`).
   The manual “Send now” path passes `manual: true`, which skips the drip pause and the window
   but **still honours the daily limit and the suppression list**.
3. **Hunter is never consulted** — as of v1.4 there is no pre-send check. The send path makes
   no Hunter request at all, so queueing and sending can never consume a credit.
4. **Footer** — `applyFooter()` appends `Unsubscribe: <publicUrl>/u/<token> (or just reply
   "unsubscribe")` unless already present (idempotent).
5. **Click tracking** — `wrapLinks()` rewrites URLs via the Worker; the original destinations are
   mirrored into `tracking_links` so analytics can label booking vs website links.
6. **Open tracking** — a minimal HTML part (`<!DOCTYPE html><html><body>…`) with **no inline
   style attribute** plus the 1×1 pixel. Clean text part always present.
7. **Sender rotation** — `pickSender()` chooses the pool member with the fewest sends in the last
   24 h; stored in `leads.sender_email`.
8. **Send + persist** — `gmailMessageId`, `gmailThreadId` (read back for reply matching),
   `sentAt`, `trackingToken`; warm-up stats incremented.

---

## 5. Reply, Bounce & Unsubscribe Detection

Files: `src/lib/gmail-poll.ts` (API) and `src/lib/replies.ts` (logic).

- **Scope**: `gmail.readonly` is part of `GMAIL_SCOPES`. The token response's `scope` is stored on
  the grant; `hasReplyScope()` reports whether reply polling can work. A grant without the scope
  is surfaced as **“Gmail must be reconnected”** in Settings and the dashboard.
- **Cursor**: `settings.REPLY_SYNC_CURSOR` (epoch ms). First run looks back 7 days only.
- **Idempotency**: each message id is inserted into `inbound_messages` (unique index) *before*
  processing; a conflict means “already seen”. The cursor only advances after a full batch.
- **Matching order** (fixed): `gmail_thread_id` → `In-Reply-To` ↔ `leads.gmail_message_id` →
  `References` ↔ `leads.gmail_message_id` → sender address ↔ `leads.email` (most recent send).
- **Classification** (`classifyMessage`):
  | Class | Detection | Lead effect |
  |---|---|---|
  | `bounce_hard` | mailer-daemon / DSN + 5.x.x codes, “user unknown”, “address rejected” | `bounced_at`, `bounce_type=hard`, suppression `bounce_hard` |
  | `bounce_soft` | quota/full/temporary/4.x.x/greylist | `bounced_at`, `bounce_type=soft`, **no** suppression |
  | `unsubscribe` | “unsubscribe”, “remove me”, “stop emailing”, “do not contact” | `unsubscribed_at`, `reply_type=unsubscribe`, suppression, approval revoked |
  | `out_of_office` | “out of office”, “annual leave”, “will be back”, `Auto-Submitted: auto-replied` | `reply_type=out_of_office`, follow-ups paused, **not** counted as a reply |
  | `auto_reply` | “automatic reply”, ticket bots, `Precedence: bulk/auto_reply` | `reply_type=auto_reply`, not counted as a reply |
  | `genuine` | everything else | `replied_at` (first time only), `reply_type=genuine` |

  **Sender-based bounce detection is agent-only.** `mailer-daemon`, `postmaster` and `bounce[s]`
  are bounce agents and classify immediately; `noreply@` / `do-not-reply@` are *not*, because
  auto-acknowledgement systems use them constantly. Those addresses need delivery-status
  evidence (a DSN subject such as “Delivery Status Notification”, “Undeliverable”, “Mail delivery
  failed”, or a DSN body marker such as `final-recipient`). Without this guard every “thanks for
  your email, we received your message” auto-acknowledgement from a `noreply@` address was
  recorded as a soft bounce, inflating the bounce rate and tripping the 3% alert.
- **Cadence**: the scheduler tick polls at most every 2 minutes. Manual poll:
  `POST /api/replies {"action":"sync"}`.
- **Suppression without a lead**: a hard bounce or unsubscribe for an address with no matching
  lead still suppresses the address.

---

## 6. Suppression & the Deleted-Lead Gate

### Suppression
- `src/lib/suppression.ts` exports `suppress`, `unsuppress`, `isSuppressed`, `filterSuppressed`,
  `listSuppressions`, `suppressionCounts`, `unsubscribeLead`.
- Write paths: hard bounce (reply poll), unsubscribe request (reply poll or footer link),
  manual entry in Settings. (Hunter no longer writes here — it cannot mark an address
  undeliverable because it no longer verifies.)
- Read paths: send stage, auto-sender, follow-up engine, manual import, discovery.

### Deleted-lead gate
- Every delete path (`DELETE /api/leads`, `DELETE /api/leads/[id]`) calls
  `rememberDeletedLead()` **before** removing the row.
- `filterDeletedLeads()` is consulted by manual import and discovery. It caches the
  tombstone sets for 30 s (`invalidateDeletedLeadCache()` after a delete).
- `POST /api/deleted-leads {id}` removes a tombstone to allow a legitimate re-import.

---

## 7. A/B Testing

- Definitions live in `settings.AB_VARIANTS` as JSON keyed by variant id (`A`, `B`, …):
  `{ id, name, instruction, subjectInstruction, subjectPrefix, enabled }`.
- Assignment: `assignVariantForLead()` → `pickBalancedVariant()` picks the arm with the fewest
  assigned leads; a coin flip breaks ties. The update is `WHERE variant_id IS NULL`, so the value
  is immutable once set.
- Application: the variant block is appended to the generation prompt; the subject prefix is
  prepended to the generated subject.
- Reporting: `variantPerformance()` returns assigned / sent / replied / bounced / reply rate per
  variant. The UI always shows the **“100+ sends per variant”** sample-size note.
- API: `GET /api/variants`, `POST /api/variants {action: "save" | "backfill"}`.

---

## 8. Analytics

`src/lib/analytics.ts` — all definitions are single-sourced here and repeated in the UI note.

| Metric | Definition |
|---|---|
| Open rate | unique leads with `opened_at` ÷ sends. Scanner/proxy opens excluded. |
| Possible opens | distinct tokens with `is_proxy = true` open events — displayed separately. |
| Click rate | `clicked_at` ÷ **sends** (matches the funnel stages; labelled “of sends”). |
| Reply rate | `replied_at` ÷ sends. Auto-replies and out-of-office are separate counters. |
| Bounce rate | `bounced_at` ÷ sends; the banner fires above 3% (`BOUNCE_ALERT_THRESHOLD`). |
| Unsubscribe rate | `unsubscribed_at` ÷ sends. |

- **Ranges** (`resolveRange`): `24h`, `7d`, `30d`, `90d`, `mtd`, `ytd`, `all`, `custom`.
  `custom` accepts `from`/`to` (a single day is `from=to`) or `month=YYYY-MM` for a whole month.
- **Niche chart** plots **reply rate** with send counts alongside.
- **Daily trend** is raw SQL with explicit `::int` casts on every aggregate.
- **Per-link clicks** join `tracking_events` to `tracking_links` on `(token, link_id)`; missing
  labels fall back to URL heuristics (`classifyLink`: `booking` for Calendly/Cal.com/demo/book,
  `website` for the main site, otherwise `other`).

---

## 9. Sending Hygiene (`src/lib/sending.ts`)

| Rule | Setting | Default | Enforced by |
|---|---|---|---|
| Daily limit | `SEND_DAILY_LIMIT` | 40 | `checkSendHygiene`, `runSend`, `autoSendTick` |
| Drip interval | `AUTO_SEND_INTERVAL_MIN` | 5 min | `checkSendHygiene` |
| Sending window | `AUTO_SEND_START_HOUR` / `AUTO_SEND_END_HOUR` | 9–17 | `checkSendHygiene` |
| Sender rotation | `SENDER_POOL`, `SENDER_ROTATION_ENABLED` | off | `pickSender` |
| Opt-out footer | `PUBLIC_APP_URL` | — | `applyFooter` |
| Suppression gate | — | — | `isSuppressed` |

`checkSendHygiene()` returns `{ ok, reason, message, sentToday, dailyLimit, remainingToday,
windowStart, windowEnd, intervalMin, msUntilNextAllowed }`. Reasons: `daily_limit`,
`outside_window`, `drip_interval`, `suppressed`.

---

## 10. Follow-ups

`src/lib/followups.ts`. Eligibility: `status = 'sent'`, no `replied_at`, no `unsubscribed_at`,
no `bounced_at`, `followup_count < FOLLOWUP_MAX_COUNT`, and
`coalesce(last_followup_at, sent_at) < now − FOLLOWUP_DELAY_DAYS`.

Sends via `sendThreadReply()` (same Gmail thread, `In-Reply-To` set), so the reply poller keeps
matching by thread id. Uses the same hygiene checks; stops the whole run at a global limit.
Default delay 4 days, max 2 follow-ups. Cadence: scheduler, at most every 15 minutes.

---

## 11. Hunter.io Email Finder

`src/lib/hunter.ts`. **Verification no longer exists** — v1.4 deleted it rather than disabling
it, because the user does their own manual lookups and does not want the app spending the
shared credits.

- `findEmailForLead(leadId)` — the only credit-consuming function in the app. It is reached
  from exactly one place: `POST /api/hunter/find`, which is called only by the **Find email**
  button on a lead page.
- `domainSearch(domain)` calls `GET https://api.hunter.io/v2/domain-search` (one credit,
  up to 10 addresses with confidence, name and position). **Domain Search** is used rather than
  Email Finder because that endpoint requires a first *and* last name, which YouTube channels do
  not supply.
- `deriveDomain(lead)` extracts a website domain from channel text/URLs, including scheme-less
  links and uncommon valid TLDs, including bare domains attached directly to labels/punctuation
  (for example, `Website:example.com`). YouTube/Facebook/Instagram redirect wrappers are unwrapped
  to their external destination. Platform, social, link-in-bio and free-mail hosts are blocked so
  Hunter is never queried for those; the Find email action reports `no_domain` without spending.
  No-domain messages distinguish an empty saved description, an unrecognized link format, or only
  blocked hosts so a missed website can be diagnosed without consuming a Hunter credit.
- `pickBestEmail()` prefers a personal address over a generic one (`info@`, `contact@`, …),
  then confidence, then a local part that matches the channel name.
- **Credit guards.** The function returns without contacting Hunter when the lead already has
  an email (`skipped: "has_email"`) or no domain can be derived (`skipped: "no_domain"`). A
  double-click therefore cannot double-spend. On success the address is saved to `lead.email`
  with `email_source = "hunter"`, an `email_required` lead is promoted to `ready`, activity is
  logged and a sheet sync is scheduled.
- `HUNTER_BASE_URL` overrides the API host for local testing, mirroring `GOOGLE_SHEETS_BASE_URL`.

---

## 12. Gmail Integration

`src/lib/gmail.ts` (OAuth, MIME, draft/send) and `src/lib/gmail-poll.ts` (read + thread reply).
- **Scopes**: `gmail.compose`, `gmail.send`, `gmail.readonly`.
- **Tokens**: stored in `settings.GMAIL_TOKENS` as JSON, refreshed automatically 60 s before
  expiry. The granted `scope` string is persisted for the reconnect check.
- **MIME**: plain text or multipart/alternative (plain + HTML) when open tracking is on. When a
  route-specific offer PDF is configured, messages use multipart/mixed around that body and include
  the PDF as a base64 attachment. Subjects are RFC 2047 base64-encoded.
- Podcast and standard YouTube PDFs are uploaded/replaced in Settings, stored as base64 in the
  Postgres `settings` table (8 MB maximum per PDF), and attached to both Gmail drafts and sends.
  The same per-lead podcast override/auto-classification used for email generation selects the file.
- **`sendMessage`** returns the message id only; the pipeline reads the message back once to
  capture `threadId` for reply matching.

---

## 13. Worker (Cloudflare)

`worker/src/index.ts` — **do not edit for app-side changes**.
- `GET /o/<token>.gif` — pixel; classifies automated traffic into `is_proxy`.
- `GET /c/<token>/<linkid>` — redirect, always resolves from `links` with a fallback URL.
- `GET /health`, `GET /api/events?after=&limit=`, `POST /api/links`, `POST /api/purge` — all
  bearer-authenticated.

`src/lib/tracking.ts` pulls events with a cursor (`TRACKING_SYNC_CURSOR`) and updates
`opened_at` / `clicked_at` (skipping proxy hits and hits < 30 s after the send). The click funnel
also counts distinct, non-automated click events from `tracking_events`, joined to sent leads, so
clicks inside that timestamp guard remain visible. Settings → “Test full click path” checks Worker
health, authenticated link registration, redirect target, and that the click event reaches Postgres;
it sends no email. Its `test_` canary events are excluded from prospect link analytics. Click
tracking applies only to new app sends while enabled and only wraps explicit HTTP(S) links; Gmail
manual sends and previously sent emails are not retrofitted. Send activity warns if configured click
tracking fails to wrap message URLs.

---

## 14. Automation & Scheduling

`src/lib/scheduler.ts`, armed by `src/instrumentation.ts` with a 60 s interval:
1. `syncTrackingEvents()` — Cloudflare events.
2. `syncReplies()` — at most every 2 minutes.
3. `runFollowups()` — at most every 15 minutes.
4. `autoSendTick()` — one approved email per tick, gated by `checkSendHygiene()`.
5. Daily job at `SCHEDULE_TIME` (`__reelityJobRunning` guard): sheet mirror → discovery → research
   → write → stop at the review gate.

---

## 15. Settings & Secrets

- `settings` table wins over `process.env` (`getSetting` falls back to env only when the row is
  empty). The UI states this on the page.
- Secrets are returned **masked** (`maskSecret`: first 4 + •••••••• + last 4). Posting a value
  containing `•` is treated as “unchanged”.
- `POST /api/settings` normalizes the tracking domain and the public app URL (forces `https://`,
  strips trailing slashes and paths).
- Keys: see `SETTING_KEYS` in `src/lib/settings.ts`.

---

## 16. Custom Tags

- Lead tags: `leads.tags` — JSON array string, max 12 per lead, 40 chars each.
- Vocabulary: `settings.CUSTOM_TAGS` — JSON array of tag names surfaced in the UI and the
  pipeline filter.
- Colours: `settings.TAG_COLORS` — JSON object of `{ "Tag": "#rrggbb" }` overrides, edited from
  Settings → Custom tags. A tag without an override gets a **deterministic** colour hashed from
  its name (`defaultTagColor`), so a brand-new tag is never colourless. Only validated `#rrggbb`
  strings are accepted; anything else is dropped, which makes CSS injection through a tag name
  impossible. Helpers live in `src/lib/tag-colors.ts` (pure, client-safe) with the DB read/write
  split into `src/lib/tag-colors-server.ts` so client components never import Postgres code.

### API
- `GET /api/tags` returns `{ custom, used, colors }`.
- `POST /api/tags` supports `add`, `remove`, `rename` (rename rewrites matching leads with a SQL
  `replace`) and `color` (`{ action: "color", tag, color }`; `color: null` restores the
  automatic colour).
- `POST /api/leads/tags` — **bulk tagging**: `{ leadIds, action: "add" | "remove" | "set",
  tag?, tags? }`. Applies one operation across a selection in a single request and mirrors the
  per-lead PATCH rules: trimmed, de-duplicated case-insensitively, capped at 12 tags. It is
  idempotent — re-adding a tag that is already present reports `updated: 0` — and rejects empty
  selections (max 1000 leads per call).

### UI reachability
| Surface | Tag capability |
|---|---|
| Pipeline (`/leads`) | tag chips are coloured; **bulk tag box** in the sticky action bar adds/removes a tag on every selected lead; click a chip to remove it |
| Lead page | add/remove tags, pick from the vocabulary, coloured chips |
| Settings → Custom tags | create/delete tags, ten-swatch colour picker per tag, "auto" reset |

---

## 16b. Find email (Hunter)

**The app never calls Hunter on its own.** v1.4 removed automatic verification entirely, at the
user's request: Hunter credits are shared with their own manual lookups, so the system must not
spend them. Finding an address is a deliberate, one-click action.

How the user reaches it: a lead whose channel exposed no address shows a **Find email** button
beside the email field. It calls `POST /api/hunter/find { leadId }`.

- **Credit guard.** The button is disabled when the lead already has an address, and the server
  independently returns `skipped: "has_email"` without contacting Hunter — so a double-click or a
  stale tab cannot spend anything. This guard is what makes the "one credit per press" promise
  true rather than aspirational.
- **Confirmation.** The button asks for confirmation and states that the press spends one credit.
- **No wasted queries.** `deriveDomain()` skips YouTube, social, link-in-bio and free-mail hosts,
  returning `skipped: "no_domain"` with an explanation instead of paying for an empty result.
- **Results are shown, and the user decides.** The lookup saves the best match but also lists the
  alternatives with their confidence and generic/personal type; clicking any of them replaces the
  address field so the user can override the automatic pick.
- `GET /api/hunter/find` reports `{ configured }` so the button can be disabled with a pointer to
  Settings rather than failing after a click. Neither the GET nor the Settings panel's
  **Check key is saved** button contacts Hunter.
- Failures (401, 429, transport) are reported inline, logged to the activity feed, and leave the
  lead untouched.

---

## 17. Unsubscribe Flow

- Footer link → `/u/<token>` (client page) → `POST /api/unsubscribe {token}`. A confirmation
  click is required so mail scanners cannot unsubscribe someone by prefetching.
- `GET /api/unsubscribe?token=…` exists for mail clients that issue a GET, and is idempotent.
- The handler sets `unsubscribed_at`, revokes approval, pauses follow-ups and suppresses the
  address.

---

## 18. Customization & Theming

- **Provider**: `src/components/theme-provider.tsx`
- **Mechanism**: derives a palette (hover, selection, RGB components) from a hex accent and injects
  `--color-accent` variables into `:root`.
- **Storage**: `accent`, `sidebarDensity`, `fontSize`, `borderRadius`, `showNoise` and `ambient`
  persist in `localStorage`.

### The glass surface system (v1.6)

Every page shares one material. Nothing paints its own surface treatment; the primitives do.

| Token / class | Purpose |
|---|---|
| `--glass-bg` / `--glass-bg-2` | Translucent fills for raised and nested surfaces |
| `--glass-edge` / `--glass-edge-soft` | 1px lit edge (bright at the top, fading down) |
| `--glass-shadow` | Ambient drop shadow + inner top highlight |
| `--glass-blur` | Backdrop blur radius |
| `.glass` | Raised surface: fill, lit edge (pseudo-element), shadow, blur, rounded |
| `.glass-2` | Nested/inset surface — **no blur**, because nesting blur is expensive and looks muddy |
| `.glass-bar` | Frosted bar that floats over content (bulk action bar) |
| `.glass-sheen` | Thin highlight along the top edge |
| `.glass-hover` | Hover lift |
| `.ambient-aurora` | The colour behind the glass, scaled by `--ambient-opacity` |
| `.ambient-vignette` | Edge darkening so the aurora does not wash out |

**Three rules that make it work:**

1. **Something must be behind the glass.** A translucent panel over pure black reads as a hole,
   not a pane. Hence the aurora and the lifted `#0a0c10` page base.
2. **Blur only at the top level.** Nested surfaces use a flat translucent fill instead; stacking
   `backdrop-filter` is costly and visually muddy.
3. **Radius is one scale.** `--radius-xs … --radius-xl` are set together from the Customize
   preset, and `.glass` reads `--glass-radius`. "Sharp" changes corners only — it does not
   revert the material.

Components that carry the styling: `Panel`, `PanelHeader`, `Btn`, `StatusPill`, `Toggle`,
`ProgressBar`, `PageHeader` (all in `src/components/ui.tsx`). Inputs are restyled through a
`:root`-level rule so the ~40 existing `<input>` call sites did not need touching.

> **Keep it consistent:** add new surfaces as `.glass` / `.glass-2`. Do not reintroduce
> `border border-line bg-panel` — those classes are no longer part of the visual language.

---

## 19. Debugging & Maintenance

### Logs
- **Live Ops Log** in the app for high-level logic errors. Stages: `research`, `generate`,
  `draft`, `send`, `replies`, `followup`, `suppression`, `hunter`, `ab-test`, `tags`.
- Server console for boot-time schema sync and fatal network errors.
- Arch Linux: `journalctl -u reelity -f`.

### Common issues
1. **Reply rate stuck at 0** — reply tracking off, or Gmail needs reconnecting for the
   `gmail.readonly` scope (see the red banner in Settings).
2. **Bounce rate 0 but bounces expected** — no poll has run yet; press “Poll Gmail now”.
3. **Rate limits** — lower `GEMINI_RPM` or `GEMINI_BATCH_SIZE` in Settings.
4. **Schema drift** — restart the app; `ensureSchema()` creates missing columns/tables.
5. **Database unreachable** — verify `DATABASE_URL`; errors surface via `src/lib/errors.ts`.
6. **OAuth failures** — the redirect URI must match `http://localhost:PORT/api/gmail/callback`.

---

## 20. Extending the Program
- **Adding a filter**: edit `passesVideo` / `passesChannel` in `src/lib/discovery.ts`.
- **Changing the prompt**: edit `DEFAULT_PROMPT_TEMPLATE` in `src/lib/settings.ts` (users can edit
  it in the UI).
- **Adding a pipeline stage**: add to `PIPELINE_STAGES` in `src/lib/constants.ts`, implement the
  handler in `src/lib/pipeline.ts`, and extend `stageWhere`.
- **Adding an analytics metric**: add it to the `Funnel` interface and the `computeAnalytics`
  query in `src/lib/analytics.ts`; cast counts with `::int`.
- **Adding a setting**: add a key to `SETTING_KEYS`, include it in the `GET`/`POST` handling of
  `src/app/api/settings/route.ts`, then surface it in the Settings page.
- **Do not edit** `worker/src/index.ts` or `src/lib/tracking.ts` — they are pinned by contract.

---

## 21. Google Sheets Mirror (v1.2)

**Direction reversed.** Up to v1.1 the spreadsheet was a *lead source*: the app
read rows and created leads from them. From v1.2 it is an *output*: Postgres is
the single source of truth and the sheet is a live, read-only view of it.

### Why the direction changed
The user wanted the sheet to act as their lead database/reporting surface, with
status and tracking data flowing to it automatically. Import created a second
source of truth that could silently disagree with the app; export removes that.

### What was removed
- `src/lib/sheet-import.ts` (deleted) — row mapping, dedupe, enrichment.
- `/api/sheets` `preview` and `import` actions.
- The **Import new rows** and **Test & preview** buttons on the Source page.
- The `SHEET_TAB` and `SHEET_ENRICH_YOUTUBE` settings keys, and the
  "reuse sheet research" mode that depended on them. Research always
  deep-enriches now.
- The sheet step inside `runFullAutomation` now *mirrors* instead of importing.

The deletion/suppression gates (`deleted_leads`, `suppressions`) are unaffected —
they were never sheet-specific.

### Tabs maintained
| Tab | Strategy | Contents |
|---|---|---|
| `Leads` | full snapshot (clear → write) | 27 columns: status, approved, channel, video, email, niche, score, variant, tags, subject, copy, sender, sent/opened/clicked/replied/bounced/unsubscribed timestamps, reply + bounce type, follow-up count, error, created/updated |
| `Activity` | append-only, cursor-driven | id, when, level, stage, lead id, message |
| `Suppressions` | full snapshot | email, reason, note, lead id, when |

**Snapshot, not append.** A status change or a deleted lead cannot be expressed
by appending rows, so `Leads` and `Suppressions` are cleared and rewritten each
sync. This is idempotent and self-healing. `Activity` is history, so it is
appended from a stored high-water mark (`SHEET_SYNC_ACTIVITY_CURSOR`); a forced
sync rewrites it so a manual "Sync now" always reconciles.

Tabs are created automatically (`addSheet`) when missing.

**Write parameter binding (v1.5 fix).** `majorDimension` is a field of
`ValueRange` / `AppendValuesRequestBody`, **not** a query parameter, for
`values.update` and `values.append` (it *is* valid in the query of `values.get`).
Sending it in the query string made Google reject every write with
`Invalid JSON payload received. Unknown name "majorDimension": Cannot bind query
parameter`, which broke the whole mirror. It now travels in the request body:

```
PUT  …/values/<range>?valueInputOption=RAW      body: { majorDimension: "ROWS", values }
POST …/values/<range>:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS
                                               body: { majorDimension: "ROWS", values }
```

### Triggers
1. **Event-driven (primary).** `scheduleSheetSync()` is called from every path
   that mutates a lead, a suppression or a variant assignment:

   | File | Hooks |
   |---|---|
   | `src/lib/pipeline.ts` | failure, suppressed-skip, successful send |
   | `src/lib/replies.ts` | reply / bounce / unsubscribe classification |
   | `src/lib/followups.ts` | follow-up sent |
   | `src/lib/hunter.ts` | successful find only (never on a skip) |
   | `src/lib/variants.ts` | variant assigned |
   | `src/lib/suppression.ts` | suppress, unsuppress |
   | `src/lib/discovery.ts` | new leads inserted |
   | `src/app/api/leads/route.ts` | manual import, bulk delete |
   | `src/app/api/leads/[id]/route.ts` | patch, delete |
   | `src/app/api/leads/requeue/route.ts` | requeue |
   | `src/app/api/unsubscribe/route.ts` | opt-out |

   `src/lib/tracking.ts` is **pinned by contract** and cannot be edited, so its
   open/click updates are bridged in `scheduler.ts`: the tick compares
   `TRACKING_SYNC_CURSOR` before and after `syncTrackingEvents()` and mirrors
   only when the cursor moved.

2. **Debounce.** Every call restarts an 8s timer, so a burst of changes becomes
   one write. A 60s ceiling (`MAX_DEFER_MS`) flushes anyway during long runs,
   so a busy pipeline cannot starve the sheet.
3. **Coalescing + serialization.** `syncToSheet()` keeps a single in-flight
   promise; concurrent callers set a `pending` flag and exactly one follow-up
   run is scheduled. Two syncs never interleave their clear/write pairs.
4. **Safety net.** `sheetSyncTick()` runs at most every 30 minutes from the
   scheduler, catching anything lost to a restart between debounce and write.

All triggers are fire-and-forget: a Sheets outage never fails a send, a reply
poll or a delete. Failures are written to `SHEET_SYNC_LAST_RESULT` and the
activity log with `stage: "sheets"`.

### Credentials — the part that bites
The OAuth scope is now `https://www.googleapis.com/auth/spreadsheets` (the old
`.readonly` scope makes every write 403). The spreadsheet must be shared with
the service-account email as **Editor**; Viewer is no longer sufficient. A 403
raises `SheetPermissionError`, whose message names both requirements instead of
surfacing a bare HTTP status.

Service-account tokens are cached in-process for 55 minutes (`tokenCache`).
Without this, one sync performed nine OAuth exchanges.

### Settings
| Key | Meaning |
|---|---|
| `SHEET_SYNC_ENABLED` | master toggle |
| `SHEET_SYNC_LAST_AT` / `SHEET_SYNC_LAST_RESULT` | status shown on the Source page |
| `SHEET_SYNC_ACTIVITY_CURSOR` | high-water mark for the append-only Activity tab |
| `GOOGLE_SERVICE_ACCOUNT_JSON` / `SHEET_ID` | connection (unchanged) |

`GOOGLE_OAUTH_BASE_URL` and `GOOGLE_SHEETS_BASE_URL` override the Google
endpoints so the sync path can be exercised against a local mock without
credentials. Both default to the real endpoints.

### API
`GET /api/sheets` → `{configured, enabled, serviceAccountEmail, sheetId, lastAt, lastResult, lastError, tabs}`
`POST /api/sheets` with `{action: "save" | "sync"}`.

### Limitations
- Gmail sends are not transactional with the sheet: a crash between a successful
  send and the debounced write leaves the sheet briefly stale until the next
  change or the 30-minute tick.
- Full snapshot rewrite costs one write request per tab per sync. At tens of
  thousands of leads this should move to incremental row updates.
- Edits made in the spreadsheet are **not** read back; the next sync overwrites
  them by design (one-way).

---

## 22. Verification Record

Last verified against a real PostgreSQL 18 instance (seeded leads, no third-party credentials).

### Gates
- `npx tsc --noEmit` — clean (TypeScript strict).
- `DATABASE_URL=… npm run build` — clean; route manifest includes every new API route and
  `/u/[token]`.
- No source file is empty (`find src worker -type f -size 0` returns nothing).
- `worker/src/index.ts` and `src/lib/tracking.ts` are byte-identical to the pinned baseline.

### Exercised at runtime
| Area | Check | Result |
|---|---|---|
| Schema | `ensureSchema` on a blank database | 11 tables created, incl. `deleted_leads`, `inbound_messages`, `tracking_links` |
| Routes | `/api/{health,stats,analytics,variants,suppressions,tags,deleted-leads,followups,replies}` | all 200 |
| Pages | `/`, `/leads`, `/leads/[id]`, `/analytics`, `/settings`, `/source`, `/discover`, `/customize`, `/u/[token]` | all 200 |
| Analytics | 6 sent / 3 opened / 2 replied / 1 bounced | open 50%, reply 33.3%, bounce 16.7%, `bounceAlert: true` |
| Proxy opens | 1 of 3 pixel hits flagged `is_proxy` | `possibleOpens: 1`, excluded from `opened` |
| Per-link | booking + website clicks | split 1 / 1, `clickShare` 50 each |
| Daily trend | `::int` casts | integers, not strings |
| Custom ranges | single day and whole month | “November 11, 2026” (2 sent), “November 2026” (6 sent) |
| Deleted gate | import 3 URLs (clean / tombstoned / suppressed) | `imported 1, deletedBlocked 1, suppressed 1` |
| Send hygiene | suppressed lead through the send stage | skipped, approval cleared, reason recorded |
| Unsubscribe | `POST /api/unsubscribe` by token | `unsubscribedAt` set, approval revoked, address suppressed |
| Settings | save `track.example.com/sub/path/` | stored as `https://track.example.com` |
| Tags / variants | save + read back through their APIs | round-tripped |
| Classifier | 6 fixtures + 7 footer/pool fixtures | 13/13 |

### Not exercised (needs live credentials)
Gmail read polling and threaded follow-up sends, Gemini generation, YouTube research, the Hunter
API, and Cloudflare Worker ingestion. Each is type-checked and fails closed: the UI shows the
error and the scheduler logs it without crashing.

### v1.2 — Sheet mirror
Exercised against PostgreSQL 18 plus a local mock of the Google OAuth + Sheets endpoints
(`GOOGLE_OAUTH_BASE_URL` / `GOOGLE_SHEETS_BASE_URL`), since the sandbox cannot reach Google:

| Check | Result |
|---|---|
| Full sync end-to-end | 2 leads / 4 activity rows / 1 suppression; created the 2 missing tabs |
| Column integrity | every emitted row matched its header count (27 / 6 / 5) |
| Deletion propagation | deleting a lead removed it from `Leads` on the next write |
| Coalescing | 8 changes over 8s → 1 sheet write; final cell matched the DB |
| Burst cap | debounce restarts per change, 60s ceiling flushes a long run |
| 403 handling | raised `SheetPermissionError` naming the Editor requirement |
| Token caching | 9 OAuth exchanges per sync → 1 |
| Disabled state | sync short-circuits without contacting Google |
| Trigger coverage | every file that mutates leads calls the hook except the pinned `tracking.ts`, which is bridged in `scheduler.ts` |

### v1.3 — UX fixes
| Check | Result |
|---|---|
| Scroll restore | v1.3 tested storage bookkeeping only (9/9) but missed that the restore was overwritten by the framework — see v1.5 and the v1.6 correction |
| Tag colours | 11/11 assertions: hex validation rejects injection, hash fallback deterministic, override precedence, chip style derivation |
| Colour API | set → persisted → invalid input rejected (unchanged) → `null` resets |
| Bulk tag add | 3 of 3 selected leads tagged, existing tags preserved |
| Bulk tag remove | 3 of 3 cleared; case-variant re-add correctly a no-op (`updated: 0`) |

### v1.6 — Liquid-glass visual system

Verified with a real headless Chromium (installed from inside an npm package, since the sandbox
cannot download a browser) against the running app with seeded data, not by inspection alone.

| Check | Result |
|---|---|
| All 8 pages render | 200 + screenshots reviewed; only console error is Google Fonts (unreachable here) |
| Glass material reads as raised | sampled and iterated: fill lifted to `rgba(255,255,255,0.055)`, page base `#0a0c10`, aurora strengthened until visible |
| Corner style | 6px / 18px / 26px applied live and persisted (verified via computed `border-radius`) |
| Ambient glow | Off = `opacity 0`, Subtle = 1, Strong = 1.7; screenshots confirm flat vs warm |
| Reset to defaults | restores accent, density, font, corners, noise, ambient |
| Toggle switch | was rendering 12.9px wide (flex-shrunk); now 36px with `shrink-0` |
| Scroll restore, deep offsets | **5/5** depths (0/25/50/75/95%) restored exactly — previously failed below ~15% |
| Scroll restore vs user input | mid-restore wheel scroll is respected, not overridden |
| No functional regression | all API routes 200; search filters; tabs, theming and navigation work |
| Protected files | `worker/src/index.ts` and `src/lib/tracking.ts` untouched |

---

### v1.22 — Routing review recovery

| Check | Result |
|---|---|
| Podcast generation prompt | A high-priority podcast-specific offer overrides generic YouTube-growth prompt wording |
| Routing validator | Checks podcast context plus at least one relevant production service; no verbatim pitch requirement or unrelated banned words |
| Retry prompt | Requests natural route-correct wording instead of exact canned copy |
| Manual review release | Saving non-empty edited copy clears `needs_review`, resets approval, and moves the lead to `ready` or `email_required` |

---

### v1.21 — Shared pipeline status and Stop

| Check | Result |
|---|---|
| Shared run state | Active stage, progress, errors, stop request, and timestamps are persisted in the shared settings database row |
| Cross-tab/device Stop | Any app view can request Stop; active clients see the same state and the runner ends after its current API batch |
| Concurrent starts | An advisory transaction lock prevents a second browser/device from starting a duplicate run |
| Abandoned client | Heartbeat expiry marks a disconnected run interrupted instead of leaving a permanent false-running state |

---

### v1.20 — Podcast routing evidence

| Check | Result |
|---|---|
| Discovery provenance | Search queries are context only and never decide routing; the configured AI classifies whether the channel itself produces a recurring show |
| Channel evidence | Detection also considers channel names/descriptions, qualifying video titles, recurring episode numbering, and repeated guest/interview formats |
| Lead detail transparency | Automatic mode shows the evidence that produced its classification |
| Manual routing override | Explicit per-lead podcast/standard selection continues to take precedence |
| Typecheck and production build | `npm run typecheck` and `npm run build` clean |

---

### v1.19 — Persistent pipeline controls across navigation

| Check | Result |
|---|---|
| Shared task state | Pipeline stage, progress, errors, and cooperative Stop state live in a client-side singleton rather than the mounted control component |
| In-app navigation | Leaving and returning to the Command Center reattaches controls to the existing run instead of showing a false idle state |
| Background batch refresh | Any mounted Command Center view is refreshed as batches complete; the task continues if no view is mounted |

---

### v1.18 — Undo delete and lead recovery history

| Check | Result |
|---|---|
| Delete undo | Single and bulk deletes expose an immediate Undo action and remain in Deleted / history |
| Version snapshots | New deletes archive the complete lead row and its researched videos before removal |
| Restore semantics | Restores saved rows/videos transactionally and keeps the archive entry with a restored timestamp |
| Existing tombstones | Older entries without full snapshots can be rebuilt from stored channel/video/email identity; these may require research again |
| Schema migration | `schema-check` adds nullable snapshot and restored timestamp columns on existing databases |

---

### v1.17 — Follow-up greeting and channel import robustness

| Check | Result |
|---|---|
| Follow-up recipient greeting | Uses a neutral greeting instead of assuming the channel title is a person's name |
| Channel URL parsing | Recognizes handle, channel-ID, and legacy username routes with common tab suffixes |
| Mixed channel import batch | A failed lookup is reported without cancelling successful channel lookups |
| Typecheck and production build | `npm run typecheck` and `npm run build` clean |

---

### v1.16 — Preserve Gmail account display name

| Check | Result |
|---|---|
| Primary account sends | Do not add an explicit From header for the connected primary address; Gmail applies the account display name as before |
| Alias sends | Keep the explicit From header for a rotated alias and its configured pool display name |
| Follow-ups | Omit From for the primary account, and reuse the configured alias name for verified alternate senders |
| Typecheck and production build | `npm run typecheck` and `npm run build` clean |

---

### v1.15 — Real Gmail sender rotation

| Check | Result |
|---|---|
| Sender identity selection | The least-used enabled pool entry is selected based on actual app sends in the trailing 24 hours; when disabled, the connected Gmail identity is used |
| Actual From header | Selected identity is put in MIME headers for Gmail drafts, app sends, and follow-up replies |
| Alias requirements | Addresses must be added and verified under the connected account's Gmail Send mail as settings; POP alone is incoming mail retrieval, not send-as authorization |
| Failure guidance | Gmail rejection of an unauthorized From address produces actionable configuration guidance instead of a raw API error |
| Typecheck and production build | `npm run typecheck` and `npm run build` clean |

---

### v1.14 — Open leads in a new tab

| Check | Result |
|---|---|
| Desktop lead list | A dedicated open-in-new-tab link is available on each lead row |
| Mobile/tablet lead cards | A separate new-tab action is available without triggering the card's current-tab navigation |
| Navigation behavior | New-tab links do not change the existing pipeline tab or scroll position |
| Typecheck and production build | `npm run typecheck` and `npm run build` clean |

---

### v1.13 — Manual podcast routing override

| Check | Result |
|---|---|
| Per-lead control | Lead detail offers Automatic detection, Podcast mode, and Standard mode |
| Persistence | Nullable `podcast_mode` is self-healed into existing databases; null means automatic, true/false means explicit override |
| Generation behavior | The selected mode controls prompt routing before placeholder filling; choosing a new mode then regenerating applies it to the email |
| API validation | Lead updates accept only `true`, `false`, or `null` for the override |
| Typecheck and production build | `npm run typecheck` and `npm run build` clean |

---

### v1.12 — Podcast classifier false-negative reduction

| Check | Result |
|---|---|
| Explicit podcast evidence | Podcast wording in a channel name or any recent video title routes directly to podcast mode |
| Episode patterns | Supports episode labels and season/episode numbering; three episode titles suffice even when other uploads or Shorts dilute the title ratio |
| Small samples | Two episode markers classify a small sample when they account for at least 40% of non-empty titles |
| Unnumbered formats | Consistent interview, conversation, roundtable, fireside-chat, guest, or named-guest titles can identify a show; a single interview title is insufficient |
| Metadata quality | Blank titles are ignored rather than counted against the title ratio |
| Classifier assertions | Seven positive/negative cases passed, covering explicit names/titles, mixed uploads, small samples, interview formats, isolated interviews, and empty titles |

---

### v1.11 — Unsafe prompt recovery

| Check | Result |
|---|---|
| Startup recovery | A saved prompt containing podcast wording outside `PODCAST_ONLY` markers reports a clear console error but no longer prevents the app or Settings page from opening |
| Generation safety | Prompt validation remains enforced in `runGenerate`; email generation stays blocked until the saved template is corrected |
| Typecheck and production build | `npx tsc --noEmit` and `npm run build` clean |

---

### v1.10 — Mobile and tablet experience

| Check | Result |
|---|---|
| Responsive navigation | Desktop sidebar remains on wide screens; phones and tablets get an accessible menu drawer with escape-to-close and background scroll locking |
| Page layout | Tablet/mobile main content uses the full viewport; small screens use narrower gutters and safe-area-aware header/footer spacing |
| Lead pipeline | Full table remains on larger screens; phones and narrow tablets use selectable cards with channel, status, metrics, editable email, and detail navigation |
| Forms and data grids | Touch scrolling is contained to wide data grids; phone inputs avoid iOS focus zoom; dense grids and lead filters reflow for small screens |
| Typecheck and production build | `npx tsc --noEmit` and `npm run build` clean |

---

### v1.9 — Podcast-aware prompt routing

| Check | Result |
|---|---|
| Podcast classification | Channel name match, four-episode minimum, 50% episode-title threshold, and description exclusion implemented |
| Prompt isolation | `[[PODCAST_ONLY]]` blocks are removed from non-podcast templates before placeholder replacement; podcast prompts remove only marker lines |
| Startup safety | Startup and generation both throw if the post-routing non-podcast template still contains the word `podcast` (case-insensitive) |
| Email validation | Podcast output must contain the exact pitch and avoid the listed banned terms outside the pitch; non-podcast output must not contain the pitch |
| Retry behavior | Invalid output is regenerated up to twice; final invalid output is saved as `needs_review`, not `ready`, so normal draft/send gates do not pick it up |
| Routing logs | Each generated lead writes `PODCAST` or `STANDARD` routing to console and activity log |
| Text checks | `textForWordChecks` excludes the fixed podcast pitch from podcast-mode banned-term checking |
| Typecheck and production build | `npx tsc --noEmit` and `npm run build` clean |
| Helper assertions | Confirmed non-podcast prompt has no `podcast` occurrence, podcast markers are stripped, episode threshold behaves as specified, pitch validation works, and startup assertion rejects unwrapped wording |

---

### v1.8 — Scraper imports, country exclusions, and channel uniqueness

| Check | Result |
|---|---|
| Import channel URLs | Added channel ID, `@handle`, and `/user/` URL parsing; channel metadata is resolved through the configured YouTube Data API key. The imported row is queued with its channel ID so normal research chooses the latest public upload |
| Import video URLs | Resolve video-to-channel identity and country before inserting, so cross-scraper duplicates and excluded countries are checked at import time |
| Duplicate prevention | Import batches and Discovery dedupe by channel ID, video ID, and normalized email (including repeated input lines); both recheck under the same PostgreSQL advisory transaction lock before insert; inserts ignore database uniqueness conflicts |
| One lead per channel | Discovery always retains the strongest candidate per channel; saved configurations with `uniqueChannels: false` are normalized to true. Verified `leads_channel_id_unique` creates a partial unique channel-ID index on a clean database; existing conflicting groups do not block startup |
| Country exclusions | Both import types check the Discovery `excludeCountries` setting against resolved channel country and skip matches before insert |
| Channel-only research | A channel URL import enters the normal research queue; the channel's latest public upload supplies its source video |
| Typecheck and production build | `npx tsc --noEmit` and `npm run build` clean |
| Mocked import integration | Repeated channel URL imported once; a later video-URL import for that channel reported 1 duplicate and inserted none; a PK channel was skipped by the configured `PK` exclusion list |
| API key guard | Import request without the YouTube Data API key returned HTTP 400 with a setup message |

---

### v1.7 — KPI dashboard corrections

| Check | Result |
|---|---|
| Niche reply-rate scale | Chromium measured the 50% bar at 287/574px, 25% at 144/574px, 20% at 115/574px, and 0% at 0px; bars now match the printed percentage on a fixed 100% track |
| Sent by niche | Visible volume chart added with counts and per-niche tooltips; verified against four niches (8, 6, 5, 4 sends) |
| Daily trend visibility | Previously every bar column measured 0px tall; now columns resolve to 120px and the chart visibly renders the sent/replied series |
| Daily trend totals | Each label/value pair is inline and 8px apart in the verified layout |
| Today range | `range=today` returns a one-day range and is selectable from the dashboard preset row |
| Typecheck and production build | `npx tsc --noEmit` and `npm run build` clean |

---

### v1.5 — Data-integrity and sheet fixes

**Cross-lead email contamination.** Reproduced first (a mock Gemini returning the right number
of objects in the wrong order produced 2 of 3 emails belonging to another lead), then fixed and
re-tested through the real `runGenerate`:

| Check | Result |
|---|---|
| Clean batch | 3/3 leads received their own copy |
| Correct `leadRef`s, shuffled order | repaired by sorting on `leadRef`; 3/3 correct |
| No `leadRef` at all | batch rejected, per-lead fallback; 3/3 correct |
| Duplicate refs `[1,1,3]` | batch rejected, per-lead fallback; 3/3 correct |
| Right refs, wrong content | rejected: *"the email written for X contains details belonging to Y"*; per-lead fallback gave 3/3 correct, and no cross-written copy was saved |
| Rejection logging | reason written to the activity log each time |

**Sheet write binding.** A mock enforcing Google's real parameter rules reproduced the user's
error verbatim with the old code — `Invalid JSON payload received. Unknown name
"majorDimension": Cannot bind query parameter` — and accepted the fixed code:

| Check | Result |
|---|---|
| `values.update` / `values.append` | succeed with `majorDimension` in the body |
| Full three-tab sync | 3 leads / 4 activity / 1 suppression, all three tabs auto-created, 27 columns |
| Repeat sync | no duplicate tabs, no errors, counts stable |
| Edit propagation | renaming a lead appeared in the sheet on the next sync |

**Scroll restoration.** Tested against a simulated environment where the framework resets
`scrollTo(0)` on a later frame (12/12):

| Check | Result |
|---|---|
| Basic restore | reaches the saved offset |
| Framework resets scroll after restore | **holds** — the frame-by-frame re-assert beats it (the actual bug) |
| Repeated hostile resets | still settles correctly |
| Page short while rows load | waits, then restores when the document grows |
| Unreachable target | times out **without** overwriting the stored offset with 0 (old bug) |
| User scrolls mid-restore | stops immediately, never fights the user |
| `onDone` | fires exactly once |
| Bulk tag validation | empty selection and missing tag name both rejected with a message |
| Find email route | `configured: false` + guidance when unkeyed; invalid `leadId` → 400; `has_email` and `no_domain` skip **without** contacting Hunter; exactly 1 Hunter request on a real find; double-click stays at 1 |
