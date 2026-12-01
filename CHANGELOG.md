# Changelog — Reelity Outbound OS

All notable changes to this program are documented here.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versioning is
calendar-driven (`v1.0`, `v1.1`, …) because this is a locally-run application.

> **Maintenance rule:** every feature added or removed must land with (a) an entry in this
> file and (b) a matching update to `technical_manual.md`.

---

## [Unreleased] — 2026-11-12 (v1.27)

### Fixed — stop over-routing discovery results as podcasts
- Classify automatic podcast routing with the configured Gemini/local model using channel ownership evidence and confidence; podcast-search queries, one-off guest appearances, generic “episode/interview” wording, and numbered videos are not sufficient.
- Store the AI decision/reason for consistent prompt and attachment routing, surface AI vs manual routing on leads, and default to Standard when the classifier is unavailable or unsure.

---

## [Unreleased] — 2026-11-12 (v1.26)

### Improved — clarify click-tracking requirements and exclude canary clicks
- Exclude synthetic Settings test-link clicks from prospect link analytics and report whether the click-tracking toggle is enabled when testing the Worker path.
- Clarify that only new app sends with click tracking enabled and explicit HTTP(S) links are tracked; Gmail-manual sends and already-sent emails are not retrofitted.
- Recognize bare domains adjacent to labels or punctuation (for example, `Website:example.com`) and make Hunter's no-domain result distinguish an empty description, unrecognized URL text, or blocked hosts without spending a credit.

---

## [Unreleased] — 2026-11-12 (v1.25)

### Added — choose podcast email angles from channel data
- Calculate PACKAGING, BREAKOUT, CLIPS, or WORKLOAD angles in code from episode titles, mature-episode views, publishing recency, and Shorts count; prepend the chosen angle and evidence to podcast prompts.
- Log per-lead chosen angles and a per-generation-batch angle count to Activity and server logs.

---

## [Unreleased] — 2026-11-12 (v1.24)

### Fixed — Find email recognizes the website link on a channel
- Expand Hunter domain extraction to accept scheme-less links and any valid alphabetic TLD, and unwrap YouTube/Facebook/Instagram outbound redirect URLs before deciding there is no website.
- Keep known social, platform, and mail hosts blocked; domain lookup still runs only after the user clicks Find email.

---
## [Unreleased] — 2026-11-12 (v1.23)

### Added — replaceable route-specific email PDFs and click-tracking diagnostics
- Upload, replace, or remove podcast and standard YouTube offer PDFs from Settings; files persist in Postgres settings and are attached to matching Gmail drafts and sends using the existing route override/auto-classifier.
- Add a full click-path test in Settings that checks Worker health, link registration, redirect destination, and event ingestion without sending an email.
- Log send-time URL wrapping failures, and calculate the click funnel from stored non-automated Worker click events so early clicks are not lost to the protected 30-second timestamp guard.

---
## [Unreleased] — 2026-11-12 (v1.22)

### Fixed — prevent routing review from trapping edited leads
- Replace the brittle exact-sentence podcast validator with a semantic route check for podcast context plus a relevant production service; remove unrelated banned-word checks that generated false review flags.
- Add a highest-priority podcast offer override to the generation prompt and make retries request natural, relevant wording rather than a verbatim pitch.
- Saving the edited copy on a `needs_review` lead now records manual acceptance, clears the review error, returns it to the appropriate ready/email-needed state, and revokes approval so the user can review and approve it again.

---

## [Unreleased] — 2026-11-12 (v1.21)

### Added — shared pipeline status and Stop across devices
- Persist the active pipeline run and progress in the shared database; poll and display it across tabs/devices and all app pages.
- Stop requests are server-backed so any connected tab/device can request a cooperative stop after the current batch.
- Prevent concurrent pipeline starts and mark abandoned runs interrupted after heartbeat expiry.

---

## [Unreleased] — 2026-11-12 (v1.20)

### Improved — podcast routing uses discovery and channel evidence
- Route leads found by podcast-specific YouTube discovery queries to podcast mode, even when the channel brand and episode titles omit the word “podcast”.
- Preserve all queries that surfaced a channel and combine them with channel-description, qualifying-video, and repeated episode/interview patterns for automatic detection.
- Show the evidence behind automatic routing on each lead; manual per-lead overrides still take precedence.

---

## [Unreleased] — 2026-11-12 (v1.19)

### Fixed — keep pipeline controls alive across navigation
- Move pipeline run state, progress, and cooperative Stop handling into a shared client-side runner so unmounting the dashboard controls while navigating between app pages does not reset the running indicator or stop action.
- Re-mounted command controls reattach to the active task and refresh registered dashboard views as batches complete.

---

## [Unreleased] — 2026-11-12 (v1.18)

### Added — undo deletion and lead recovery history
- Add a time-limited Undo action after single or bulk deletion and a Deleted / history archive with per-lead restore controls.
- Save the complete lead row and researched videos before future deletes; retain deletion/restoration timestamps as version history.
- Allow legacy tombstones to be restored from their saved identity details so deleted leads can be recovered, while noting those older records may need research again.

---

## [Unreleased] — 2026-11-12 (v1.17)

### Fixed — safer follow-up greetings and resilient channel imports
- Follow-ups no longer treat a YouTube channel title as a recipient's personal name; use a neutral greeting instead.
- Accept common channel-tab URL suffixes such as `/videos` and `/about`, and let valid channel URLs import even when another URL in the same batch cannot be resolved. Show the first lookup error in the import result.

---

## [Unreleased] — 2026-11-12 (v1.16)

### Fixed — preserve the connected Gmail display name
- Omit a redundant From header when sending through the primary connected Gmail account so Gmail keeps its configured display name. Explicit alias headers still use the sender-pool display name.

---

## [Unreleased] — 2026-11-12 (v1.15)

### Fixed — sender rotation now changes the actual From address
- Use the selected, enabled Gmail Send mail as identity in drafts, app sends, and follow-ups. Explain that each alias must already be added and verified on the connected Gmail account; POP by itself only retrieves mail.
- Return actionable Gmail errors when an unverified or unauthorized From alias is rejected.

---

## [Unreleased] — 2026-11-12 (v1.14)

### Improved — open leads in a new tab
- Added an explicit new-tab action to lead rows and mobile lead cards, so reviewing details does not replace the current pipeline view or its scroll position.

---

## [Unreleased] — 2026-11-12 (v1.13)

### Added — per-lead podcast routing override
- Added an Automatic / Podcast mode / Standard mode selector to each lead's channel research panel. The setting persists per lead and the selected mode is used on regeneration; Automatic keeps using title-based detection.

---

## [Unreleased] — 2026-11-12 (v1.12)

### Fixed — podcast channel false negatives
- Improve podcast detection with explicit podcast wording in recent titles, broader episode-number formats, lower thresholds for consistent episode series, interview/conversation patterns, and repeated named-guest title formats. Empty titles no longer dilute the evidence.

---

## [Unreleased] — 2026-11-12 (v1.11)

### Fixed — unsafe saved prompt blocking application startup
- Prompt safety violations now log a clear startup error instead of preventing the app from opening, so users can repair the saved template in Settings. Email generation remains blocked until validation passes.

---

## [Unreleased] — 2026-11-12 (v1.10)

### Improved — mobile and tablet experience
- Added a touch-friendly responsive navigation drawer, safe-area-aware layout spacing, and more compact mobile page gutters.
- Replaced the wide lead table with scannable, selectable mobile lead cards on phones and narrow tablets; retained the full table on larger screens.
- Improved small-screen filters, form sizing, grid layouts, and contained horizontal scrolling for wide data tables.

---

## [Unreleased] — 2026-11-12 (v1.9)

### Added — podcast-aware email generation
- Detect podcast channels from channel names or episode-style recent video titles and strip `[[PODCAST_ONLY]]` blocks completely from other prompts before placeholder replacement.
- Validate generated emails against the podcast pitch rules; retry invalid output up to twice and park any remaining failure in **Needs review**, never as Ready.
- Validate the non-podcast prompt template at server startup and before generation; log the routing classification per lead in the server console and activity log.

---

## [Unreleased] — 2026-11-12 (v1.8)

### Added — scraper import coverage and deduplication
- Added a separate **Import channel URLs** action for channel IDs, `@handles`, and legacy `/user/` URLs. Optional comma-separated emails are retained.
- Video and channel imports resolve channel identity before insert, skip duplicate channels/videos/emails, honor deleted-lead and suppression gates, and apply the Discovery **Exclude countries** list.
- One lead per channel is now always enforced in Discovery as well as scraper imports; older saved settings that disabled it are normalized to enabled.
- Research can process a channel-URL import by selecting that channel's latest public upload as its source video.

---

## [Unreleased] — 2026-11-14 (v1.7)

### Fixed — KPI dashboard analytics
- Niche reply-rate bars now use an absolute 0–100% scale, so each bar matches the displayed percentage rather than the highest rate in the current sample.
- Added a **Sent by niche** volume chart alongside reply rates.
- Fixed the daily sending trend chart: its columns now have a resolved height so the percentage-height bars render visibly.
- Kept each daily trend total adjacent to its label instead of spreading each pair across a wide grid cell.
- Added a **Today** date-range preset for the current calendar day.

---

## [Unreleased] — 2026-11-14 (v1.6)

### Changed — "liquid glass" visual system
- **Every page now uses one frosted-glass surface language** instead of flat bordered boxes:
  translucent fills, a lit top edge, soft ambient shadows and rounded corners. Panels, metric
  cards, tables, forms, buttons, pills, toggles and progress bars all share it.
- **Ambient backdrop.** Glass needs something behind it to refract, so a very low-contrast
  aurora (warm accent bloom top-left, cool counterweight top-right) now sits behind the
  interface. The page base was lifted from `#08090b` to `#0a0c10` so panels read as *raised*
  rather than as holes — that contrast is what makes glass look like material.
- **Centralised, so it stays consistent.** `Panel`, `PanelHeader`, `Btn`, `StatusPill`,
  `Toggle`, `ProgressBar` and the new `PageHeader` carry the styling; ~55 inline panels were
  migrated to the same classes. Sidebar, seg-controls, filter tabs, bulk action bar, charts
  and the public unsubscribe page all follow.
- **Colour discipline kept.** No new hues. Still one accent, graphite surfaces and the existing
  status colours; the "premium" comes from edges and depth, not saturation.

### Added
- `Customize → Ambient glow` — **Off / Subtle / Strong**. Off gives the plain flat backdrop for
  anyone who prefers the previous look.
- `Customize → Corner style` now drives the whole glass radius scale (6px / 18px / 26px at the
  panel level). It changes corners only; the glass material stays either way.

### Fixed
- **Toggle switches rendered as two overlapping dots.** In a flex row the fixed 36px width was
  being shrunk to ~12px (`flex-shrink: 1`), so the thumb overflowed the track. Added `shrink-0`;
  the switch now renders as a proper pill.
- **Scroll restore still failed at deep offsets** (the v1.5 fix only held near the top). The
  scroll listener treated the restore's *own* scroll event as a user takeover, cancelled the
  restore and wrote `0` over the saved offset. Scroll events are now ignored while a restore
  runs; only a real input gesture (wheel / touch / key) hands control back. Verified 5/5 depths
  (0/25/50/75/95%) restore exactly, and a mid-restore wheel scroll is respected.

---

## [Unreleased] — 2026-11-14 (v1.5)

### Fixed
- **A generated email could contain another lead's details.** Confirmed and reproduced: when
  several prospects were batched into one Gemini request, the code checked only that the
  response was the right *length* — never that object *i* actually described brief *i*. A
  shuffled or cross-written response therefore passed validation and was written onto the wrong
  leads. Fixed on three levels:
  - the batch prompt now requires a `leadRef` (the brief number) on every object, and the
    schema enforces it;
  - results are verified to be a complete, duplicate-free 1…N permutation and are sorted by
    `leadRef`, so a misordered-but-correctly-labelled response is repaired instead of trusted;
  - a content check rejects the batch when one lead's copy names a *different* lead's channel,
    which catches a model that echoes the right number but writes the wrong copy.
  A rejected batch falls back to one request per lead, where mixing briefs is impossible.
  The reason is written to the activity log.
- **Sheet sync failed with `Unknown name "majorDimension": Cannot bind query parameter`.**
  `majorDimension` was in the query string of `values.update` and `values.append`, where Google
  does not accept it; it belongs in the request body. Both calls corrected. Reproduced exactly
  against a faithful mock before fixing, and the full three-tab sync now completes.
- **Scroll position still not restored** when returning from a lead page. Two causes: the
  previous retry loop gave up after ~2 s and then *saved the current position (0) over the
  stored one*, destroying the offset; and Next.js can reset scroll on a frame **after** the
  last restore attempt, so a restored position was silently undone. Restoration now runs
  through `src/lib/scroll-restore.ts`, which re-asserts the offset every frame until it holds
  across several consecutive frames, keeps the saved value on failure, and stops immediately
  if the user scrolls themselves. The offset is also captured at click time.

---

## [Unreleased] — 2026-11-12 (v1.4)

### Changed
- **Hunter is now a finder, not a verifier.** The app no longer verifies addresses at all, and
  it never contacts Hunter on its own. Hunter credits are shared with your own manual lookups,
  so the system must not spend them.
- `verifyEmail()` / `verifyLeadEmail()` are **deleted**, not disabled. `src/app/api/hunter/verify`
  is replaced by `src/app/api/hunter/find`.

### Added
- **Find email** button on a lead that has no address. One click spends exactly one credit and
  runs a Hunter *domain-search* against the channel's company domain; the best match is saved and
  every alternative is listed with its confidence so you can pick a different one.
  - Disabled when the lead already has an email, and the server refuses with
    `skipped: "has_email"` before contacting Hunter — a double-click cannot double-spend.
  - Channels that expose only YouTube/social/free-mail links are refused with
    `skipped: "no_domain"` rather than paying for an empty result.
  - The button confirms the credit cost before it runs.
- `HUNTER_BASE_URL` override for local testing, mirroring `GOOGLE_SHEETS_BASE_URL`.

### Removed
- **Automatic pre-send verification** in `src/lib/pipeline.ts`. Sending no longer waits on, or
  pays for, a Hunter request.
- **The credit-spending Settings probe.** "Test Hunter" (which verified `test@hunter.io` for a
  real credit) is now **Check key is saved** — it confirms a key is stored and calls nothing.
- The **Hunter** verify button on the lead page.

### Fixed
- Settings → Email enrichment described the old automatic verification. It now states plainly
  that only the Find email button spends a credit.

---

## [Unreleased] — 2026-11-12 (v1.3)

### Fixed
- **Pipeline scroll position.** Returning from a lead page always landed at the
  top of the list. Two causes: the persist effect wrote `window.scrollY` on
  unmount — by which time the browser had already reset it to 0 — and the
  restore loop ran before the rows had rendered, so the page was not yet tall
  enough to scroll to the saved offset. The saved offset is now captured into a
  ref, writes are suppressed while a restore is pending, and the restore waits
  for rows and keeps nudging until the target is reachable (capped at 40
  attempts) rather than guessing with a fixed retry count.

### Changed
- **Dashboard headline metric.** The first stat card showed "Leads today" as the
  big number with the total as a footnote, which inverted the emphasis. It now
  reads **Total leads** (large) with "*N* added today" beneath — the same shape
  as the Sent card.

### Added
- **Hunter lookup on the lead page.** There was no manual Hunter button
  anywhere: `verifyLeadEmail()` existed but was only reachable from the
  automatic pre-send path. Each lead now has a **Hunter** button beside its
  email field that returns the verdict (deliverable / risky / undeliverable)
  inline. It reuses `verifyLeadEmail()` so manual and automatic checks cannot
  diverge — an undeliverable address is suppressed and pulled from the send
  queue either way. When no key is configured the button explains where to add
  one instead of failing silently. New route: `GET/POST /api/hunter/verify`.
- **Tag colours.** Every tag gets a deterministic colour derived from its name,
  so new tags are never grey. Settings → Custom tags adds a ten-swatch picker
  per tag plus an "auto" reset, stored in `settings.TAG_COLORS` and applied to
  the pipeline, the lead page and the settings list. Only validated `#rrggbb`
  values are stored (anything else is dropped), so a tag colour can never carry
  CSS injection.
- **Bulk tagging from the pipeline.** Selecting leads now shows a tag box in the
  sticky action bar: type or pick a tag and press **Add** / **Remove** to apply
  it to the whole selection in one request. New route:
  `POST /api/leads/tags`, which mirrors the per-lead PATCH rules (trimmed,
  case-insensitive de-duplication, 12-tag cap) and is idempotent — re-adding a
  tag that is already present reports 0 changed.

### Verified
Against PostgreSQL 18: colour set / persist / reject-invalid / reset all
behave; bulk add preserved existing tags and updated 3 of 3 selected leads;
bulk remove cleared them; a case-variant re-add was correctly a no-op; empty
selections and missing tag names are rejected; the Hunter route reports
`configured: false` with guidance when unkeyed and fails open when Hunter is
unreachable. Scroll-restore assertions 9/9, colour logic 11/11.

## [Unreleased] — 2026-11-12 (v1.2)

The Google Sheets integration was **reversed**. It was a lead *source* (app read
rows, created leads); it is now an *output* (app writes a live mirror of its
database into the sheet). Postgres remains the only source of truth.

### Changed
- **Sheet direction: import → export.** Leads, activity and suppressions are
  now pushed to three tabs (`Leads`, `Activity`, `Suppressions`). Tabs are
  created automatically if missing.
- **OAuth scope widened** from `spreadsheets.readonly` to `spreadsheets`. The
  spreadsheet must be shared with the service-account email as **Editor**;
  Viewer now fails. A 403 is reported as a plain-language explanation naming
  both requirements rather than a bare HTTP status.
- **`Leads` and `Suppressions` use full snapshots** (clear → write), so status
  changes and deletions propagate. Append-only was rejected: it cannot express
  either.
- **`Activity` is append-only**, driven by a stored high-water mark, because it
  is history rather than state.
- **Sync fires after every lead change**, debounced 8s with a 60s ceiling, then
  coalesced and serialized so concurrent triggers never interleave writes.
- **30-minute reconciliation tick** as a safety net for writes lost to a restart
  between debounce and flush.
- Service-account tokens are cached for 55 minutes; a single sync previously
  performed nine OAuth exchanges.

### Removed
- `src/lib/sheet-import.ts` and the whole import direction (header fuzzy
  matching, row dedupe, sheet-based enrichment).
- `/api/sheets` `preview` and `import` actions; the **Import new rows** and
  **Test & preview** buttons on the Source page.
- `SHEET_TAB` and `SHEET_ENRICH_YOUTUBE` settings, and the "reuse sheet
  research" mode they controlled. Research always deep-enriches now.

### Added
- **Sync now** button, live last-sync status and inline error panel on the
  Source page.
- `SHEET_SYNC_ENABLED`, `SHEET_SYNC_LAST_AT`, `SHEET_SYNC_LAST_RESULT`,
  `SHEET_SYNC_ACTIVITY_CURSOR` settings.
- `GOOGLE_OAUTH_BASE_URL` / `GOOGLE_SHEETS_BASE_URL` overrides so the sync path
  is testable against a local mock.

### Fixed
- Network failures reaching Google now read "Could not reach Google … check the
  internet connection / proxy" instead of a bare `fetch failed`.

### Preserved
- `worker/src/index.ts` and `src/lib/tracking.ts` untouched. Because
  `tracking.ts` is pinned, its open/click updates are bridged in the scheduler
  by comparing the tracking cursor before and after ingestion.

### Verified
Against a live PostgreSQL 18 instance and a mock Google API:
- Full sync wrote 2 leads / 4 activity rows / 1 suppression and auto-created the
  two missing tabs.
- Every row emitted exactly as many cells as its header (27 / 6 / 5) — no
  column shifting.
- Deleting a lead removed it from the sheet on the next debounced write.
- 8 status changes over 8s produced **1** sheet write; the final cell matched
  the DB value.
- 403 correctly raised `SheetPermissionError` with Editor guidance.
- Token exchanges for one sync dropped from 9 to 1 after caching.

## [Unreleased] — 2026-11-12 (v1.1)

This release closes the outcome-tracking, analytics, sending-hygiene and pipeline-UX gaps
reported against v1.0. Nothing from the original program was removed.

### Added — reply, bounce & unsubscribe detection
- **Gmail reply polling** (`src/lib/replies.ts`, `src/lib/gmail-poll.ts`). Polls the existing
  Gmail OAuth connection for new inbound mail and writes `repliedAt`, `bouncedAt` and
  `unsubscribedAt`, which previously had no writer at all (so reply rate and the 3% bounce
  alert were always 0).
- **Incremental, idempotent cursor** stored in `settings.REPLY_SYNC_CURSOR`; each Gmail message
  id is recorded in the new `inbound_messages` table under a unique index, so a repeated poll
  skips work instead of double-counting.
- **Lead matching order**: thread id → `In-Reply-To` → `References` → sender address.
- **Classification**: genuine reply, auto-reply, out-of-office, hard bounce, soft bounce,
  unsubscribe request. Hard bounces and unsubscribes update the lead *and* the suppression list.
- **`gmail.readonly` scope** is explicitly requested by the OAuth flow, and the app now records
  the granted scopes. Installs connected before this release are told to **reconnect Gmail** in
  Settings and on the dashboard.
- New API: `GET/POST /api/replies` (status, manual poll, enable/disable).

### Added — suppression list
- Hard bounces, unsubscribe requests, Hunter failures and manual entries all write to
  `suppressions` (now with `note` + `lead_id`).
- The send stage, the auto-sender, the follow-up engine, the manual import, the sheet importer
  and YouTube discovery all skip suppressed addresses.
- New API + Settings panel: `/api/suppressions` (list, add, remove).
- One-click **unsubscribe landing page** at `/u/<token>` backed by `/api/unsubscribe`, and an
  opt-out footer on every outbound email.

### Added — A/B testing
- Variant definitions (`A`, `B`) with a **prompt instruction**, **subject instruction** and
  optional **subject prefix**, editable in Settings → A/B testing.
- Leads are assigned **50/50 at generation time** using a balance-aware picker; `variantId` is
  written through a single guarded path and can never change afterwards.
- Per-variant **sent / replied / reply rate** in Settings, the Command Center and the KPI
  dashboard, each with the “100+ sends per variant” sample-size note.
- Backfill action to assign variants to pre-existing leads.
- New API: `GET/POST /api/variants`.

### Added — multi-sender rotation & follow-ups
- **Sender rotation** (`src/lib/sending.ts`): a sender pool setting, least-used-in-24h
  selection, and `leads.sender_email` recorded on every send.
- **Follow-ups implemented** (previously a documented placeholder): replies in the original
  Gmail thread after a configurable delay, up to a max count, automatically stopped by a reply,
  bounce, unsubscribe or suppression.
- New API: `GET/POST /api/followups`.

### Added — custom tags
- Free-text tags per lead (`leads.tags`, JSON array) with a user-managed vocabulary
  (`settings.CUSTOM_TAGS`) so users can create tags like “Email not found”.
- New API: `GET/POST /api/tags` (add, remove, rename — rename rewrites existing leads).
- Tag editing on the lead detail page; tag chips and a tag filter in the pipeline.

### Added — deleted-lead gate
- Deletes now write a tombstone to `deleted_leads` (video id, channel id, channel URL, email).
- Manual import, sheet sync and native discovery all consult the gate, so no lead from a newer
  batch can match a previously deleted lead.
- New API: `GET/POST /api/deleted-leads` (list tombstones, restore one).

### Added — custom date ranges on the KPI dashboard
- Presets: 24h, 7d, 30d, 90d, month-to-date, year-to-date, all time.
- Custom pickers: a **single day** (e.g. 11 November), a **whole month** (e.g. November), or an
  arbitrary date range.

### Changed — analytics & dashboard correctness
- **Per-link click breakdown** (booking link vs website link) now joins the Worker’s `links`
  table through a local `tracking_links` mirror.
- **Scanner/proxy opens** are reported separately as “possible opens” and excluded from the
  main open rate.
- **Niche chart** now plots **reply rate** (with send counts alongside) instead of raw reply
  counts.
- **Click rate** is defined once as **clicks ÷ sends** and labelled that way in the UI and the
  funnel.
- **Daily trend raw SQL** casts every aggregate (`::int`) because Postgres returns counts as
  strings. Confirmed the project uses drizzle’s **node-postgres** driver, so
  `db.execute(...).rows` is correct.
- **“not opened” → “no open recorded”** in the pipeline table, because image blocking hides real
  opens.
- **Bounce banner** uses the true bounce rate (bounced ÷ sent) against the 3% threshold and only
  appears once bounce detection has produced data.
- `src/lib/analytics.ts` was split: prompt/research metrics moved to `src/lib/metrics.ts`, the
  outcome analytics live in `analytics.ts`.

### Changed — settings & sending hygiene
- Settings page states plainly that **saved values override `.env`**.
- **Tracking domain normalized on save** (forces `https://`, strips the trailing slash/path);
  secret fields are masked in the API response and never echoed back.
- **Daily limit (default 40), drip interval and sending window are enforced in code**
  (`src/lib/sending.ts`) for the manual send button, the send stage and the auto-sender.
- **HTML part**: the inline `style` attribute was removed so messages look like a plain
  personal email.
- **Hunter.io is now actually used**: addresses are verified before they enter the send queue
  (undeliverable → suppressed, risky → held), and sheet imports pre-verify.

### Changed — pipeline UX
- Returning from a lead page restores the pipeline tab, search, tag filter **and exact scroll
  position**.
- Search covers channel, email, video id, niche and tags; a tag filter was added.
- Approve / Requeue / Delete bulk actions are in a **sticky bar** that floats over the page.
- Delete is available per row and on the lead page.
- The lead page header (Approve, Re-send, Delete) is sticky.

### Fixed
- `repliedAt` / `bouncedAt` were declared but never written — the reply rate and bounce alert
  were permanently zero.
- `variantId` existed in the schema but nothing assigned or applied it.
- Reply-rate and bounce-rate KPIs now reflect real data end-to-end.
- **Bounce classification false positive.** Senders like `noreply@` / `do-not-reply@` are used
  for auto-acknowledgements as often as for bounces, so those addresses no longer classify as a
  bounce on the sender alone; they now require delivery-status evidence (a DSN subject/body).
  Only true bounce agents (`mailer-daemon`, `postmaster`, `bounce[s]`) classify on sender.
- `replyBreakdown` could report fewer genuine replies than the funnel when a lead carried
  `repliedAt` without an inbound row (manual edit, or a grant predating reply polling); the
  breakdown now never under-reports the funnel.

### Verified
Checked against a live PostgreSQL 18 instance with seeded leads, not just type-checking:

- Boot-time `ensureSchema` created all 11 tables on a blank database, including the new
  `deleted_leads`, `inbound_messages` and `tracking_links`.
- Every route responds: `/api/{health,stats,analytics,variants,suppressions,tags,deleted-leads,followups,replies}`.
- Every page renders 200: `/`, `/leads`, `/leads/[id]`, `/analytics`, `/settings`, `/source`,
  `/discover`, `/customize`, `/u/[token]`.
- Analytics with seeded data: 6 sent / 3 opened / 2 replied / 1 bounced produced openRate 50,
  replyRate 33.3, bounceRate 16.7 with `bounceAlert: true`; proxy open counted separately as
  `possibleOpens: 1`; per-link split booking 1 click / website 1 click at 50% share each;
  `::int` casts confirmed (no string counts in `dailyTrend`).
- Custom ranges: `?from=2026-11-11&to=2026-11-11` → “November 11, 2026” with 2 sent;
  `?month=2026-11` → “November 2026” with 6 sent.
- Import gate: pasting three URLs (one clean, one tombstoned email, one suppressed email)
  returned `imported: 1, deletedBlocked: 1, suppressed: 1`.
- Send stage: a suppressed lead was skipped with
  “Skipped — address is on the suppression list.”, and a clean lead reached Gmail and failed only
  on the absent OAuth grant.
- Unsubscribe: `POST /api/unsubscribe` set `unsubscribedAt`, forced `approved: false`, and added
  the address to the suppression list.
- Settings save normalized `track.example.com/sub/path/` → `https://track.example.com`.
- Variant save + tag vocabulary round-tripped through their APIs.
- Classification unit checks: genuine / auto-reply / out-of-office / hard bounce / soft bounce /
  unsubscribe — 6/6 after the bounce fix above.
- Footer/idempotency/sender-pool unit checks — 7/7.

Not exercised end-to-end because it needs live third-party credentials: the Gmail read/poll and
threaded follow-up *sends*, Gemini generation, YouTube research, the Hunter API, and the
Cloudflare Worker tracking ingestion (only its stored output was replayed). Those paths are
type-checked and fail closed with the messages shown above.

---

## [1.0.0] — Initial program (pre-changelog baseline)

Reconstructed from the v1.0 codebase; this section records the features that existed before
versioned changelogs were introduced.

### Core pipeline
- Import YouTube video URLs (paste, API, or an external lead generator) and dedupe by video id.
- **Stage 01 Research** via the YouTube Data API v3: channel, subscribers, last 20 uploads,
  median/average views, upload cadence, trend, and a separate Shorts vs long-form split.
- Channel research cache: a second lead on the same channel costs zero YouTube quota.
- **Stage 02 Analyze + Write**: Gemini (batched, RPM-paced) or any OpenAI-compatible local
  model. Produces qualification, opportunity, evidence, subject and a ≤110-word email.
- Public-email extraction from channel/video descriptions; CAPTCHA-gated emails land in the
  manual `email_required` queue by design.
- **Stage 03 Draft / Stage 04 Send** through Gmail OAuth (compose + send + readonly scopes,
  tokens auto-refreshed).
- Review gate: nothing is drafted or sent without an explicit approval toggle.

### Lead sources & automation
- Google Sheets importer with fuzzy column matching and a “reuse sheet research” mode
  (0 YouTube units) plus optional 20-video enrichment.
- Native YouTube discovery: keyword search, ICP filters (subscribers, views, recency, country,
  view/sub ratio), Shorts rejection, one lead per channel, provenance per run.
- Daily unattended run: sync sheet → discover → research → write → stop at the review gate.
- Auto-send: drip-sends approved emails one at a time inside a time window.

### Tracking & analytics
- Cloudflare Worker (`worker/`) serving a 1×1 open pixel, link redirector, event API and D1
  storage; events synced into Postgres with a cursor.
- Tracking toggles for opens and clicks; multipart/alternative email with a clean text part.
- KPI dashboard: funnel, open/click/reply rates, niche breakdown, A/B variant table, daily
  sending trend.
- Live ops log and activity feed; lead scoring and niche tagging.

### Platform
- Next.js 16 App Router + TypeScript strict, Tailwind v4, Drizzle ORM on PostgreSQL.
- Self-healing schema sync on boot (`ensureSchema`) so new columns do not need a manual push.
- Connections page for YouTube, Gemini/local LLM, Gmail, Sheets, tracking, sending rules and the
  personalisation prompt.
- Theme customizer (accent colour, density, corner radius) persisted in `localStorage`.
