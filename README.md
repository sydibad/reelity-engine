# Reelity Outbound OS — Setup

Your team command center for YouTube outreach: video URL → research (YouTube Data API) → qualification + personalized copy (Gemini) → Gmail drafts/sends. No Zapier, no Make, no Clay — connect your tools and get started.

---

## 1. Prerequisites (one time)

**Node.js 20+** — https://nodejs.org (LTS version). Verify:
```bash
node -v
```

**PostgreSQL** — pick ONE:

- **Easiest — Docker** (https://docker.com/products/docker-desktop):
  ```bash
  docker run --name reelity-db -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=app_db -p 5432:5432 -d postgres:16
  ```
  (After reboots: `docker start reelity-db`)
- **Mac — Postgres.app**: https://postgresapp.com → start server → run:
  ```bash
  createdb app_db
  ```
- **Windows**: Postgres installer → https://www.postgresql.org/download/windows → remember the password you set → create a database named `app_db` (pgAdmin makes this two clicks).

## 2. Configure

In the project folder, create a file named `.env` (or replace the template one):

```
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/app_db
```

Format is `postgresql://USERNAME:PASSWORD@HOST:PORT/DATABASE` — use the exact password you set when installing Postgres. If the connection string is wrong, `drizzle-kit push` hangs after "Using 'pg' driver..." and the app shows "API unreachable" — that always means: check this line first.

**Custom port** (if 3000 is taken by another app, e.g. your lead generator):

```bash
npm start -- -p 4000
# or permanently: edit package.json → "start": "next start -p 4000"
```

Then use http://localhost:4000 everywhere, including the Gmail redirect URI: `http://localhost:4000/api/gmail/callback` (the Settings page always displays the correct one for your port).

**After any `.env` change you must restart the app** — it's only read at startup.

## 3. Install + build

```bash
npm install
npx drizzle-kit push --force
npm run build
npm start
```

Open **http://localhost:3000** — you'll see the Command Center.

For development mode with hot reload instead of `npm run build && npm start`:
```bash
npm run dev
```

## 4. Wire the connections (in the app → Connections page)

1. **YouTube Data API v3** — console.cloud.google.com → create project → enable "YouTube Data API v3" → Credentials → API Key. Paste it, press Test. (~10,000 free units/day ≈ 2,500 researched leads)
2. **Gemini API** — aistudio.google.com → Get API key. Paste, Test. Free tier works.
3. **Gmail OAuth** — in the same Google Cloud project: enable "Gmail API" → Credentials → Create OAuth client ID → type **Web application** → add the Authorized redirect URI shown on the Settings page (`http://localhost:3000/api/gmail/callback`) → paste client ID + secret → Save → **Connect Gmail** → approve as reelity.io@gmail.com.
4. Set your **sender name** and **daily send limit** (start at 30–40 while warming up the address).

## 4b. Connect your Google Sheet (Sheet & Schedule page)

The sheet is now an **output**, not an input: the app mirrors its database into
it, so you get a live spreadsheet of every lead, its status and its tracking
data. Nothing is imported from the sheet any more.

1. Google Cloud (same project) → enable **Google Sheets API**.
2. IAM & Admin → **Service Accounts** → Create → name it `reelity-outbound` → Done.
3. Open it → **Keys** → Add key → Create new key → **JSON** → downloads a file.
4. In the app → **Sheet & Schedule** → paste the entire JSON file contents → paste your spreadsheet URL → **Save**.
5. The page then shows the service account email (`...iam.gserviceaccount.com`). Copy it → open your Google Sheet → **Share** → paste → **Editor** → Send.

   > **Editor, not Viewer.** The app writes to the sheet now. Viewer access
   > fails with a permission error.

6. Flip **Mirror leads into this spreadsheet** on → **Save** → **Sync now**.

The app maintains three tabs in that spreadsheet, creating them if missing:

| Tab | Contents |
|---|---|
| `Leads` | every lead: status, approved, channel, video, email, niche, score, variant, tags, subject, copy, sender, and all sent/opened/clicked/replied/bounced/unsubscribed timestamps |
| `Activity` | the running activity log (appended, never rewritten) |
| `Suppressions` | bounced and unsubscribed addresses |

The mirror updates **after every lead change**, debounced so a burst of changes
becomes one write, with a 30-minute reconciliation pass as a safety net.

**Edits made in the spreadsheet are not read back.** The app overwrites those
tabs on every sync, so treat the sheet as read-only. Use it for filtering,
sharing and reporting — change leads in the app.

## 4c. Turn on the daily automation

On the same page: set a time (24h), flip **Run every day** on. At that time the engine runs unattended:

```
mirror sheet → research every new lead → write every email → stop
```

It deliberately stops at the review gate — nothing is drafted or sent without your approval. **Run now** triggers the same sequence on demand.

The scheduler lives inside the app, so the `npm start` terminal must be open and the PC awake at that time. If a run is missed, just press Run now.

## 4d. Native YouTube lead discovery (no external lead generator required)

Open **YouTube Discovery** in the sidebar:

1. Enter one niche/buyer-intent query per line (for example: `saas founder`, `financial coach`, `real estate investor`).
2. Set your ICP: subscriber range, minimum source-video views, publication recency, allowed countries, and minimum view/subscriber ratio.
3. Leave **Exclude YouTube Shorts** and **One lead per channel** on.
4. Review the quota estimate. Current YouTube documentation allows 50 search results/page and meters search in a separate 100-calls/day Search Queries bucket; video/channel lookups are cheap batched reads.
5. **Discover & queue** creates qualified `new` leads for later processing. **Discover + write copies** continues automatically through recent-video research and batched Gemini copy.
6. Turn **Include in daily automation** on to run these saved queries at the time configured under Sheet & Schedule.

Discovery deduplicates by video ID, channel ID, custom channel URL, and canonical `/channel/ID` URL. It searches first, batch-loads video/channel statistics, rejects Shorts before scoring, applies your ICP filters, keeps the strongest qualifying source video per channel, then hands winners to the existing pipeline. It never drafts or sends without approval.

## 5. Daily workflow

```
Lead generator → Import URLs → Run "Full pipeline" → fill CAPTCHA-gated emails
→ review copy → approve → Create drafts / Send
```

## 6. Bonus: pipe your lead generator straight in

When both processes run on the same machine, skip copy-paste entirely — your Python lead generator can push leads directly into the app API:

```python
import requests

def submit_leads(video_urls: list[str]):
    requests.post(
        "http://localhost:3000/api/leads",
        json={"text": "\n".join(video_urls)},
        timeout=10,
    )
```

One URL per line; `url, email@domain.com` also works if your tool already has the email. Duplicates are skipped automatically.

## Troubleshooting

**Docker error: "read-only file system" / "commit failed"**
Docker Desktop's internal VM disk is corrupted — not your command. Fix in order:
1. Quit Docker Desktop completely (menu bar/tray icon → Quit) → reopen → retry.
2. Check your computer has free disk space (Docker VMs go read-only when the host disk is full).
3. Docker Desktop → troubleshoot/bug icon → "Clean / Purge data" → retry.
4. Same menu → "Reset to factory defaults" → retry.
5. Still broken? You don't need Docker at all — install Postgres directly (Postgres.app / Homebrew on Mac, the installer on Windows) and skip the docker command.

## Notes

- All data lives in your configured PostgreSQL database (`leads`, `lead_videos`, `settings`, `activity_log` tables). Delete `app_db` to factory-reset.
- Keep the terminal window open while using it, or run it in the background — Windows: a `.bat` with `cd C:\path\to\project && npm start`; Mac/Linux: `nohup npm start &` or pm2.
- The app never attempts YouTube's CAPTCHA email gate — those leads land in the amber "Needs email" queue for you to fill manually.
- Never commit `.env` or share your Settings page secrets.
