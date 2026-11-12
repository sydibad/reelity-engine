# Reelity Outbound OS — Technical Manual (v1.0)

This document provides a low-level overview of the system architecture, data flow, and integration points for developers maintaining or extending the platform.

---

## 1. Technical Stack
- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript (Strict mode)
- **Styling**: Tailwind CSS v4 (using CSS variables for theming)
- **Database**: PostgreSQL
- **ORM**: Drizzle ORM
- **Icons**: Lucide React
- **Runtimes**: Node.js 20+

---

## 2. Directory Architecture

```text
src/
├── app/                  # Routes and UI Pages
│   ├── api/              # JSON Route Handlers (Pipeline, Leads, discovery, etc.)
│   ├── (pages)           # Dashboard, Leads, Discover, Source, Settings, Customize
│   ├── globals.css       # Tailwind entry + theme variable defaults
│   └── layout.tsx        # Root wrapper (ThemeProvider + Sidebar)
├── components/           # UI Components
│   ├── ui.tsx            # Atomic UI Kit (Btn, Panel, Toggle, StatusPill)
│   ├── theme-provider.tsx # Context for accent color / density / corners
│   ├── sidebar.tsx       # Navigation + Integration status polling
│   └── ...               # Stage-specific controls (RunControls, ActivityFeed)
├── lib/                  # Core Business Logic (The "Engine")
│   ├── youtube.ts        # YT Data API client + Shorts classification
│   ├── gemini.ts         # Google AI client (Batching + Retries)
│   ├── llm.ts            # Unified LLM abstraction (Cloud vs Local)
│   ├── pipeline.ts       # Orchestrator for the 4-stage outbound flow
│   ├── discovery.ts      # Native YouTube keyword search + ICP filtering
│   ├── sheet-import.ts   # Google Sheets mapping + deduplication
│   ├── scheduler.ts      # Unattended daily run logic (Global interval)
│   ├── schema-check.ts   # Self-healing database sync (DDL-on-boot)
│   └── analytics.ts      # Metrics computation (Long-form only)
├── db/                   # Database
│   ├── schema.ts         # Drizzle table definitions
│   └── index.ts          # Connection pool (node-postgres)
└── instrumentation.ts    # Server boot entry point (Starts scheduler + Auto-sync)
```

---

## 3. Database Schema

The database uses a **Self-Healing Layer** (`src/lib/schema-check.ts`). On every server boot, the app inspects `information_schema.columns` and executes `ALTER TABLE ... ADD COLUMN` or `CREATE TABLE` to match the code's expectations.

### Key Tables
- **`leads`**: Central prospect store. Tracks status (`new`, `researched`, `ready`, `failed`), contact info, computed metrics, and AI analysis results.
- **`lead_videos`**: The recent upload history for each channel (up to 20 per lead).
- **`settings`**: Persistent key-value store for API keys, prompt templates, and OAuth tokens.
- **`discovery_runs`**: Audit log for native YouTube search operations.
- **`activity_log`**: System-wide log used by the "Live Ops Log" UI.

---

## 4. The Outbound Pipeline

Logic resides in `src/lib/pipeline.ts`. The pipeline is designed to be **batch-processed** and **idempotent**.

### Stage 01: Research (YouTube)
- **Input**: Video URL.
- **Logic**: Resolves Video ID → Channel ID → Channel Data → Uploads Playlist → Last 20 Videos.
- **Optimization**: Uses a "Channel Cache" — if Lead B belongs to a channel already researched for Lead A, data is cloned locally without calling the YouTube API.
- **Shorts Detection**: Classified in `youtube.ts` using `classifyShorts`. It uses duration buckets (≤60s = Short, >180s = Long) and pings the `/shorts/` endpoint for the ambiguous middle band (61–180s) to avoid burning API quota.

### Stage 02: Generate (AI)
- **Unified Engine**: Switched in `src/lib/llm.ts` between Gemini (Cloud) and OpenAI-compatible (Local).
- **Batching (Gemini)**: Combines up to 8 leads into ONE API call to conserve free-tier quota and bypass rate limits.
- **Pacing**: Uses a global variable `__reelityGeminiNextAt` to maintain Requests-Per-Minute (RPM) spacing across separate HTTP requests from the dashboard.
- **Email Resolution**: Searches channel/video descriptions for emails. If found, status moves to `ready`; if not, `email_required` (the CAPTCHA queue).

### Stage 03 & 04: Draft & Send (Gmail)
- **Auth**: OAuth2 via `src/lib/gmail.ts`. Tokens are stored in `settings` and auto-refreshed.
- **Daily Limit**: Hard-stops sending once the configured `SEND_DAILY_LIMIT` is reached for the current UTC day.

---

## 5. Integrations & Security

### Google Sheets (`src/lib/google-sheets.ts`)
- Uses **Service Account (JWT)**.
- Pure REST implementation (no heavy SDK).
- Fuzzy column matching (`findColumn`): maps "Video Link", "URL", or "Video URL" to the same internal field.

### LLM Abstraction (`src/lib/llm.ts`)
- **Gemini**: Forced JSON response via `response_format`.
- **Local**: Supports LM Studio, Ollama, and koboldcpp.
- **Resilience**: `extractJsonObject` recovers JSON buried in markdown fences or prose (common with smaller 7B-8B local models).

---

## 6. Automation & Scheduling

### Unattended Run (`src/lib/scheduler.ts`)
- Initialized in `src/instrumentation.ts`.
- Runs a global `setInterval` (60s tick).
- Compares `localHHMM()` against `SCHEDULE_TIME`.
- **Workflow**: `Sync Sheet` → `Discover YT Leads` → `Research` → `Generate` → `Stop`.
- **Concurrency**: Guarded by `__reelityJobRunning` to prevent thundering herds.

---

## 7. Customization & Theming

- **Provider**: `src/components/theme-provider.tsx`
- **Mechanism**: Calculates a derived palette (hover, selection, RGB components) from a single Hex accent and injects them as `--color-accent` variables into `:root`.
- **Storage**: Preferences (`sidebarDensity`, `borderRadius`) persist in `localStorage`.

---

## 8. Debugging & Maintenance

### Logs
- Check the **Live Ops Log** in the app for high-level logic errors.
- Check the **Server Console** for boot-time schema sync actions or fatal network errors.
- Arch Linux: `journalctl -u reelity -f`.

### Common Issues
1. **Rate Limits**: Lower `GEMINI_RPM` or `GEMINI_BATCH_SIZE` in Settings.
2. **Schema Drift**: If a new column is added in code, simply restart the app — `ensureSchema()` in `instrumentation.ts` will create it.
3. **Database Unreachable**: Verify `DATABASE_URL` in `.env`. The app surfaces detailed PG errors via `src/lib/errors.ts`.
4. **OAuth Failures**: Redirect URIs must match exactly. The app expects `http://localhost:PORT/api/gmail/callback`.

---

## 9. Extending the Program
- **Adding a Filter**: Edit `passesVideo` or `passesChannel` in `src/lib/discovery.ts`.
- **Changing the Prompt**: Edit `DEFAULT_PROMPT_TEMPLATE` in `src/lib/settings.ts` (users can also edit this in the UI).
- **Adding a Pipeline Stage**: Add to `PIPELINE_STAGES` in `src/lib/constants.ts` and implement the handler in `src/lib/pipeline.ts`.
