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
│   │   ├── sheets/           # Sheet config + preview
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
│   ├── hunter.ts             # Email verification before the send queue
│   ├── metrics.ts            # Long-form vs Shorts research metrics (prompting)
│   ├── analytics.ts          # Outcome analytics: ranges, funnel, links
│   ├── discovery.ts          # Native YouTube keyword search + ICP filtering
│   ├── sheet-import.ts       # Google Sheets mapping + deduplication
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
- **Engine**: `src/lib/llm.ts` switches between Gemini (cloud, batched, RPM-paced) and any
  OpenAI-compatible local server.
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
   but **still honours the daily limit, the suppression list and Hunter**.
3. **Hunter verification** — when a Hunter key exists: `undeliverable` → suppressed, `risky` →
   held out of the queue, `deliverable` → continues.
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
- Write paths: hard bounce (reply poll), unsubscribe request (reply poll or footer link), Hunter
  undeliverable, manual entry in Settings.
- Read paths: send stage, auto-sender, follow-up engine, manual import, sheet import, discovery.

### Deleted-lead gate
- Every delete path (`DELETE /api/leads`, `DELETE /api/leads/[id]`) calls
  `rememberDeletedLead()` **before** removing the row.
- `filterDeletedLeads()` is consulted by manual import, sheet sync and discovery. It caches the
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

## 11. Hunter.io Verification

`src/lib/hunter.ts`.
- `verifyEmail()` calls `GET https://api.hunter.io/v2/email-verifier`. Statuses map to
  `deliverable | risky | undeliverable | unknown`; a deliverable result with score < 50 or
  `accept_all` is downgraded to `risky`.
- `verifyLeadEmail()` is called by the send stage: undeliverable → lead failed + suppressed;
  risky → held (error explains why); unknown/transport error → fails open with a logged warning.
- Sheet import pre-verifies up to 25 emails per run when a key is configured.
- Without a key, nothing changes (verification is skipped and logged).

---

## 12. Gmail Integration

`src/lib/gmail.ts` (OAuth, MIME, draft/send) and `src/lib/gmail-poll.ts` (read + thread reply).
- **Scopes**: `gmail.compose`, `gmail.send`, `gmail.readonly`.
- **Tokens**: stored in `settings.GMAIL_TOKENS` as JSON, refreshed automatically 60 s before
  expiry. The granted `scope` string is persisted for the reconnect check.
- **MIME**: multipart/alternative (plain + HTML) when open tracking is on; plain text otherwise.
  Subjects are RFC 2047 base64-encoded.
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
`opened_at` / `clicked_at` (skipping proxy hits and hits < 30 s after the send).

---

## 14. Automation & Scheduling

`src/lib/scheduler.ts`, armed by `src/instrumentation.ts` with a 60 s interval:
1. `syncTrackingEvents()` — Cloudflare events.
2. `syncReplies()` — at most every 2 minutes.
3. `runFollowups()` — at most every 15 minutes.
4. `autoSendTick()` — one approved email per tick, gated by `checkSendHygiene()`.
5. Daily job at `SCHEDULE_TIME` (`__reelityJobRunning` guard): sheet sync → discovery → research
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
- `GET /api/tags` returns `{ custom, used }`; `POST /api/tags` supports `add`, `remove`,
  `rename` (rename rewrites matching leads with a SQL `replace`).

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
- **Storage**: `sidebarDensity`, `borderRadius` persist in `localStorage`.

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

## 21. Verification Record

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
