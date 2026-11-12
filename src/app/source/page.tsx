"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlarmClock,
  CheckCircle2,
  CircleAlert,
  Copy,
  DownloadCloud,
  Eye,
  Loader2,
  PlayCircle,
  RefreshCcw,
  Save,
  Sheet as SheetIcon,
} from "lucide-react";
import { Btn, cx, Panel, PanelHeader, Toggle } from "@/components/ui";
import { ActivityFeed } from "@/components/activity-feed";

interface SheetConfig {
  configured: boolean;
  serviceAccountEmail: string | null;
  sheetId: string;
  sheetTab: string;
  enrichYoutube: boolean;
}

interface RunSummary {
  startedAt: string;
  finishedAt: string;
  trigger: string;
  imported: number;
  discovered?: number;
  researched: number;
  written: number;
  failed: number;
  error?: string;
}

interface AutoSendState {
  enabled: boolean;
  intervalMin: number;
  startHour: number;
  endHour: number;
}

interface ScheduleState {
  enabled: boolean;
  time: string;
  lastRunDay: string | null;
  ranToday: boolean;
  running: boolean;
  lastResult: RunSummary | null;
  serverTime: string;
  timezone: string;
  autoSend: AutoSendState;
}

interface PreviewData {
  headers: string[];
  totalRows: number;
  detected: { videoUrl: string | null; channelName: string | null; email: string | null };
  sample: Array<{ channel: string; video: string; email: string }>;
}

function Result({ result }: { result: { ok: boolean; text: string } | null }) {
  if (!result) return null;
  return (
    <div
      className={cx(
        "animate-fade-up mt-3 flex items-start gap-2 border px-3 py-2 font-mono text-[10px] leading-relaxed",
        result.ok
          ? "border-signal/40 bg-signal/5 text-signal"
          : "border-danger/40 bg-danger/5 text-danger"
      )}
    >
      {result.ok ? (
        <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0" />
      ) : (
        <CircleAlert className="mt-0.5 h-3 w-3 shrink-0" />
      )}
      <span className="whitespace-pre-wrap">{result.text}</span>
    </div>
  );
}

export default function SourcePage() {
  const [cfg, setCfg] = useState<SheetConfig | null>(null);
  const [sched, setSched] = useState<ScheduleState | null>(null);
  const [sa, setSa] = useState("");
  const [sheetId, setSheetId] = useState("");
  const [sheetTab, setSheetTab] = useState("");
  const [enrichYoutube, setEnrichYoutube] = useState(false);
  const [time, setTime] = useState("07:00");
  const [autoSend, setAutoSend] = useState<AutoSendState>({
    enabled: false,
    intervalMin: 5,
    startHour: 9,
    endHour: 17,
  });
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [preview, setPreview] = useState<PreviewData | null>(null);
  const [copied, setCopied] = useState(false);
  const [missingMetrics, setMissingMetrics] = useState(0);

  const load = useCallback(async () => {
    const [c, s] = await Promise.all([
      fetch("/api/sheets").then((r) => r.json()),
      fetch("/api/automation").then((r) => r.json()),
    ]);
    setCfg(c);
    setSheetId((v) => v || c.sheetId || "");
    setSheetTab((v) => v || c.sheetTab || "");
    setEnrichYoutube(Boolean(c.enrichYoutube));
    setSched(s);
    try {
      const m = await fetch("/api/leads/requeue").then((r) => r.json());
      setMissingMetrics(m.missingMetrics ?? 0);
    } catch {
      /* ignore */
    }
    setTime((v) => (v === "07:00" && s.time ? s.time : v));
    if (s.autoSend) setAutoSend(s.autoSend);
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(async () => {
      const s = await fetch("/api/automation").then((r) => r.json());
      setSched(s);
    }, 4000);
    return () => clearInterval(t);
  }, [load]);

  const post = async (url: string, body: Record<string, unknown>) => {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    return res.json();
  };

  const saveSheet = async () => {
    setBusy("save");
    setMsg(null);
    try {
      const d = await post("/api/sheets", {
        action: "save",
        serviceAccount: sa,
        sheetId,
        sheetTab,
        enrichYoutube,
      });
      if (d.error) setMsg({ ok: false, text: d.error });
      else {
        setMsg({
          ok: true,
          text: d.serviceAccountEmail
            ? `Saved. Service account: ${d.serviceAccountEmail}\nMake sure the sheet is shared with that address.`
            : "Saved.",
        });
        setSa("");
        await load();
      }
    } finally {
      setBusy(null);
    }
  };

  const testSheet = async () => {
    setBusy("preview");
    setMsg(null);
    try {
      const d = await post("/api/sheets", { action: "preview" });
      if (!d.ok) {
        setMsg({ ok: false, text: d.error });
        setPreview(null);
      } else {
        setPreview(d);
        setMsg({
          ok: true,
          text: `Connected — ${d.totalRows} data rows found. Matched "Video URL" → "${d.detected.videoUrl}".`,
        });
      }
    } finally {
      setBusy(null);
    }
  };

  const importNow = async () => {
    setBusy("import");
    setMsg(null);
    try {
      const d = await post("/api/sheets", { action: "import" });
      if (!d.ok) setMsg({ ok: false, text: d.error });
      else
        setMsg({
          ok: true,
          text:
            `Scanned ${d.scannedRows} rows → imported ${d.imported} new lead(s), ` +
            `${d.duplicates} already known, ${d.withEmail} arrived with an email, ` +
            `${d.reusedSheetResearch} reused existing research (0 duplicate YouTube units).`,
        });
    } finally {
      setBusy(null);
    }
  };

  const saveSchedule = async (enabled: boolean) => {
    setBusy("sched");
    try {
      const d = await post("/api/automation", { action: "save", enabled, time });
      setSched(d);
    } finally {
      setBusy(null);
    }
  };

  const backfill = async () => {
    setBusy("backfill");
    setMsg(null);
    try {
      const d = await post("/api/leads/requeue", { scope: "missing_metrics" });
      if (!d.ok) setMsg({ ok: false, text: d.error ?? "Requeue failed" });
      else {
        setMsg({
          ok: true,
          text:
            `${d.requeued} lead(s) requeued for YouTube enrichment. ` +
            `Press "Run now" (or wait for the daily run) to fetch median views, cadence, trend, and the Shorts split.`,
        });
        await load();
      }
    } finally {
      setBusy(null);
    }
  };

  const runNow = async () => {
    setBusy("run");
    setMsg(null);
    try {
      const d = await post("/api/automation", { action: "run" });
      if (!d.ok) setMsg({ ok: false, text: d.error ?? "Could not start" });
      else
        setMsg({
          ok: true,
          text: "Run started. Watch the live log below — you can leave this page.",
        });
    } finally {
      setBusy(null);
    }
  };

  const last = sched?.lastResult;

  return (
    <div className="px-6 py-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
        <div>
          <div className="font-mono text-[10px] tracking-[0.35em] text-zinc-600">
            REELITY / LEAD SOURCE
          </div>
          <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-white">
            Sheet &amp; Automation
          </h1>
        </div>
        <div className="flex items-center gap-3">
          {sched?.running ? (
            <span className="flex items-center gap-2 border border-accent/50 bg-accent/10 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-accent">
              <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-accent" /> Run in progress
            </span>
          ) : sched?.enabled ? (
            <span className="flex items-center gap-2 border border-signal/40 bg-signal/10 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-signal">
              <span className="h-1.5 w-1.5 rounded-full bg-signal" /> Armed for {sched.time}
            </span>
          ) : (
            <span className="border border-line2 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">
              Automation off
            </span>
          )}
          <Btn variant="accent" loading={busy === "run"} disabled={sched?.running} onClick={runNow}>
            <PlayCircle className="h-3.5 w-3.5" /> Run now
          </Btn>
        </div>
      </div>

      <Result result={msg} />

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Sheet connection */}
        <Panel>
          <PanelHeader
            title="01 · Google Sheet"
            right={
              cfg?.configured ? (
                <span className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.15em] text-signal">
                  <span className="h-1 w-1 rounded-full bg-signal" /> Connected
                </span>
              ) : (
                <span className="font-mono text-[9px] uppercase tracking-[0.15em] text-zinc-600">
                  Not set
                </span>
              )
            }
          />
          <div className="p-4">
            <div className="flex items-start gap-3 border border-line bg-panel2 px-3 py-2.5 font-mono text-[10px] leading-relaxed text-zinc-500">
              <SheetIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
              <span>
                Google Cloud → enable <span className="text-zinc-300">Google Sheets API</span> → IAM
                &amp; Admin → Service Accounts → create one → Keys → Add key → JSON. Paste the whole
                file below, then <span className="text-zinc-300">share your sheet</span> with the
                service account email (Viewer is enough).
              </span>
            </div>

            {cfg?.serviceAccountEmail && cfg.serviceAccountEmail !== "invalid" && (
              <div className="mt-3">
                <div className="mb-1 font-mono text-[9px] uppercase tracking-[0.22em] text-zinc-600">
                  Share your sheet with this address
                </div>
                <div className="flex items-stretch">
                  <div className="flex-1 select-all border border-line bg-void px-3 py-2 font-mono text-[11px] break-all text-accent">
                    {cfg.serviceAccountEmail}
                  </div>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(cfg.serviceAccountEmail ?? "");
                      setCopied(true);
                      setTimeout(() => setCopied(false), 1800);
                    }}
                    className="flex cursor-pointer items-center gap-1.5 border border-l-0 border-line px-3 font-mono text-[10px] text-zinc-400 hover:text-white"
                  >
                    <Copy className="h-3 w-3" /> {copied ? "Copied" : "Copy"}
                  </button>
                </div>
              </div>
            )}

            <div className="mt-3">
              <div className="mb-1 font-mono text-[9px] uppercase tracking-[0.22em] text-zinc-600">
                Service account JSON {cfg?.configured && <span className="text-zinc-700">· saved, paste again to replace</span>}
              </div>
              <textarea
                value={sa}
                onChange={(e) => setSa(e.target.value)}
                rows={5}
                placeholder='{ "type": "service_account", "project_id": "...", "private_key": "-----BEGIN PRIVATE KEY-----\n..." }'
                className="w-full resize-y border border-line bg-void px-3 py-2 font-mono text-[10px] leading-relaxed text-zinc-200 placeholder:text-zinc-700"
              />
            </div>

            <div className="mt-3">
              <div className="mb-1 font-mono text-[9px] uppercase tracking-[0.22em] text-zinc-600">
                Spreadsheet URL or ID
              </div>
              <input
                value={sheetId}
                onChange={(e) => setSheetId(e.target.value)}
                placeholder="https://docs.google.com/spreadsheets/d/1AbC.../edit"
                className="w-full border border-line bg-void px-3 py-2 font-mono text-[11px] text-zinc-200 placeholder:text-zinc-700"
              />
            </div>

            <div className="mt-3">
              <div className="mb-1 font-mono text-[9px] uppercase tracking-[0.22em] text-zinc-600">
                Tab name <span className="text-zinc-700">· optional, defaults to the first tab</span>
              </div>
              <input
                value={sheetTab}
                onChange={(e) => setSheetTab(e.target.value)}
                placeholder="Leads"
                className="w-full border border-line bg-void px-3 py-2 font-mono text-[11px] text-zinc-200 placeholder:text-zinc-700"
              />
            </div>

            <div className="mt-4 border border-line bg-panel2 px-4 py-3">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-[13px] font-medium text-zinc-200">
                    Enrich with latest 20 YouTube videos
                  </div>
                  <div className="mt-1 font-mono text-[10px] leading-relaxed text-zinc-600">
                    ON (recommended): per new lead, pull the last 20 videos from the YouTube API —
                    description, median views, uploads/week, trend, and a Shorts/long-form split.
                    ~4 units/lead. OFF: reuse only what the Sheet already has (thinner emails).
                  </div>
                </div>
                <Toggle checked={enrichYoutube} onChange={setEnrichYoutube} />
              </div>
              <div className="mt-2 font-mono text-[10px] uppercase tracking-[0.15em]">
                {enrichYoutube ? (
                  <span className="text-signal">Mode: deep enrichment · ~4 API units / lead · Shorts separated</span>
                ) : (
                  <span className="text-warn">Mode: reuse sheet research · thin data, weaker AI qualification</span>
                )}
              </div>
            </div>

            {missingMetrics > 0 && (
              <div className="mt-3 border border-warn/40 bg-warn/5 px-4 py-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-[13px] font-medium text-warn">
                      {missingMetrics} lead{missingMetrics === 1 ? "" : "s"} have no deep metrics
                    </div>
                    <div className="mt-1 font-mono text-[10px] leading-relaxed text-zinc-500">
                      Imported before enrichment was on, so they lack median views, uploads/week,
                      trend, and the Shorts split. Requeue them to backfill via the YouTube API.
                    </div>
                  </div>
                  <Btn variant="accent" loading={busy === "backfill"} onClick={backfill}>
                    <RefreshCcw className="h-3.5 w-3.5" /> Backfill
                  </Btn>
                </div>
              </div>
            )}

            <div className="mt-4 flex flex-wrap gap-2">
              <Btn variant="accent" loading={busy === "save"} onClick={saveSheet}>
                <Save className="h-3.5 w-3.5" /> Save
              </Btn>
              <Btn loading={busy === "preview"} onClick={testSheet} disabled={!cfg?.configured}>
                <Eye className="h-3.5 w-3.5" /> Test &amp; preview
              </Btn>
              <Btn variant="lime" loading={busy === "import"} onClick={importNow} disabled={!cfg?.configured}>
                <DownloadCloud className="h-3.5 w-3.5" /> Import new rows
              </Btn>
            </div>

            {preview && (
              <div className="mt-4 border border-line">
                <div className="border-b border-line bg-panel2 px-3 py-2 font-mono text-[9px] uppercase tracking-[0.22em] text-zinc-500">
                  Preview · first {preview.sample.length} of {preview.totalRows} rows
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left">
                    <thead>
                      <tr className="font-mono text-[9px] uppercase tracking-[0.15em] text-zinc-600">
                        <th className="px-3 py-2">Channel</th>
                        <th className="px-3 py-2">Video URL</th>
                        <th className="px-3 py-2">Email</th>
                      </tr>
                    </thead>
                    <tbody>
                      {preview.sample.map((r, i) => (
                        <tr key={i} className="border-t border-line/60 font-mono text-[10px]">
                          <td className="max-w-[140px] truncate px-3 py-2 text-zinc-300">{r.channel || "—"}</td>
                          <td className="max-w-[180px] truncate px-3 py-2 text-zinc-500">{r.video || "—"}</td>
                          <td className="max-w-[160px] truncate px-3 py-2 text-signal">{r.email || "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </Panel>

        {/* Schedule */}
        <Panel>
          <PanelHeader title="02 · Daily automation" right={<AlarmClock className="h-3.5 w-3.5 text-accent" />} />
          <div className="p-4">
            <div className="flex items-start gap-3 border border-line bg-panel2 px-3 py-2.5 font-mono text-[10px] leading-relaxed text-zinc-500">
              <span>
                At the chosen time each day the engine runs unattended:{" "}
                <span className="text-zinc-300">sync sheet → research every new lead → write every email</span>.
                It stops there. Nothing is drafted or sent without your approval.
              </span>
            </div>

            <div className="mt-4 flex items-center justify-between border border-line bg-panel2 px-4 py-3">
              <div>
                <div className="text-[13px] font-medium text-zinc-200">Run every day</div>
                <div className="mt-0.5 font-mono text-[10px] text-zinc-600">
                  Requires this app to be running at that time
                </div>
              </div>
              <Toggle
                checked={Boolean(sched?.enabled)}
                disabled={busy === "sched"}
                onChange={(v) => saveSchedule(v)}
              />
            </div>

            <div className="mt-3 flex items-end gap-3">
              <div>
                <div className="mb-1 font-mono text-[9px] uppercase tracking-[0.22em] text-zinc-600">
                  Time (24h)
                </div>
                <input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="border border-line bg-void px-3 py-2 font-mono text-[13px] text-zinc-100"
                />
              </div>
              <Btn loading={busy === "sched"} onClick={() => saveSchedule(Boolean(sched?.enabled))}>
                <Save className="h-3.5 w-3.5" /> Set time
              </Btn>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2">
              <div className="border border-line bg-panel2 px-3 py-2.5">
                <div className="font-mono text-[9px] uppercase tracking-[0.22em] text-zinc-600">
                  Machine clock
                </div>
                <div className="tnum mt-1 font-display text-lg font-bold text-white">
                  {sched?.serverTime ?? "—"}
                </div>
                <div className="truncate font-mono text-[9px] text-zinc-600">{sched?.timezone ?? ""}</div>
              </div>
              <div className="border border-line bg-panel2 px-3 py-2.5">
                <div className="font-mono text-[9px] uppercase tracking-[0.22em] text-zinc-600">
                  Last run
                </div>
                <div className="mt-1 font-display text-lg font-bold text-white">
                  {sched?.ranToday ? "Today" : (sched?.lastRunDay ?? "Never")}
                </div>
                <div className="font-mono text-[9px] text-zinc-600">
                  {last ? `${last.trigger} trigger` : "no history yet"}
                </div>
              </div>
            </div>

            {last && (
              <div className="mt-3 border border-line bg-void px-3.5 py-3">
                <div className="font-mono text-[9px] uppercase tracking-[0.22em] text-zinc-600">
                  Last run result
                </div>
                <div className="mt-2 grid grid-cols-5 gap-2 text-center">
                  {[
                    { l: "Sheet", v: last.imported },
                    { l: "Discovered", v: last.discovered ?? 0 },
                    { l: "Researched", v: last.researched },
                    { l: "Written", v: last.written },
                    { l: "Failed", v: last.failed },
                  ].map((s) => (
                    <div key={s.l}>
                      <div
                        className={cx(
                          "tnum font-display text-xl font-bold",
                          s.l === "Failed" && s.v > 0 ? "text-danger" : "text-white"
                        )}
                      >
                        {s.v}
                      </div>
                      <div className="font-mono text-[9px] uppercase tracking-[0.15em] text-zinc-600">
                        {s.l}
                      </div>
                    </div>
                  ))}
                </div>
                {last.error && (
                  <div className="mt-2 font-mono text-[10px] text-danger">{last.error}</div>
                )}
              </div>
            )}

            <div className="mt-4 border-t border-line pt-3 font-mono text-[10px] leading-relaxed text-zinc-600">
              <div className="text-zinc-500">KEEPING IT ALIVE</div>
              <p className="mt-1.5">
                The scheduler lives inside this app, so the terminal running{" "}
                <span className="text-zinc-400">npm start</span> must stay open (and the PC awake) at
                the scheduled time. Miss a day? Just hit <span className="text-zinc-400">Run now</span>.
              </p>
            </div>
          </div>
        </Panel>

        {/* Auto-send */}
        <Panel className="mt-6">
          <PanelHeader
            title="03 · Auto-send"
            right={
              autoSend.enabled ? (
                <span className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.15em] text-signal">
                  <span className="h-1 w-1 rounded-full bg-signal" /> Active
                </span>
              ) : (
                <span className="font-mono text-[9px] uppercase tracking-[0.15em] text-zinc-600">Off</span>
              )
            }
          />
          <div className="p-4">
            <div className="flex items-start gap-3 border border-line bg-panel2 px-3 py-2.5 font-mono text-[10px] leading-relaxed text-zinc-500">
              <span>
                Drip-sends approved emails one at a time, spaced by the interval you set, within the
                allowed hours. No bursts. Respects the daily send limit. Only sends leads with
                status <span className="text-zinc-300">ready</span> or <span className="text-zinc-300">drafted</span> that
                have <span className="text-zinc-300">Approved = ON</span>.
              </span>
            </div>

            <div className="mt-4 flex items-center justify-between border border-line bg-panel2 px-4 py-3">
              <div>
                <div className="text-[13px] font-medium text-zinc-200">
                  Enable auto-send
                </div>
                <div className="mt-0.5 font-mono text-[10px] text-zinc-600">
                  Sends one email every {autoSend.intervalMin} minute{autoSend.intervalMin !== 1 ? "s" : ""} between {autoSend.startHour}:00–{autoSend.endHour}:00
                </div>
              </div>
              <Toggle
                checked={autoSend.enabled}
                onChange={(v) => {
                  const next = { ...autoSend, enabled: v };
                  setAutoSend(next);
                  void post("/api/automation", { action: "saveAutoSend", ...next });
                }}
              />
            </div>

            <div className="mt-3 grid grid-cols-3 gap-3">
              <div>
                <div className="mb-1 font-mono text-[9px] uppercase tracking-[0.22em] text-zinc-600">
                  Interval (minutes)
                </div>
                <input
                  type="number"
                  min={1}
                  max={120}
                  value={autoSend.intervalMin}
                  onChange={(e) => setAutoSend((s) => ({ ...s, intervalMin: Math.max(1, parseInt(e.target.value) || 5) }))}
                  className="w-full border border-line bg-void px-3 py-2 font-mono text-[13px] text-zinc-100"
                />
                <div className="mt-1 font-mono text-[9px] text-zinc-700">minutes between each email</div>
              </div>
              <div>
                <div className="mb-1 font-mono text-[9px] uppercase tracking-[0.22em] text-zinc-600">
                  Start hour (24h)
                </div>
                <input
                  type="number"
                  min={0}
                  max={23}
                  value={autoSend.startHour}
                  onChange={(e) => setAutoSend((s) => ({ ...s, startHour: Math.min(23, Math.max(0, parseInt(e.target.value) || 9)) }))}
                  className="w-full border border-line bg-void px-3 py-2 font-mono text-[13px] text-zinc-100"
                />
              </div>
              <div>
                <div className="mb-1 font-mono text-[9px] uppercase tracking-[0.22em] text-zinc-600">
                  End hour (24h)
                </div>
                <input
                  type="number"
                  min={1}
                  max={24}
                  value={autoSend.endHour}
                  onChange={(e) => setAutoSend((s) => ({ ...s, endHour: Math.min(24, Math.max(1, parseInt(e.target.value) || 17)) }))}
                  className="w-full border border-line bg-void px-3 py-2 font-mono text-[13px] text-zinc-100"
                />
              </div>
            </div>
            <div className="mt-3">
              <Btn
                loading={busy === "sched"}
                onClick={async () => {
                  setBusy("sched");
                  try {
                    await post("/api/automation", { action: "saveAutoSend", ...autoSend });
                    setMsg({ ok: true, text: `Auto-send settings saved. ${autoSend.enabled ? `Sending one email every ${autoSend.intervalMin}m between ${autoSend.startHour}:00–${autoSend.endHour}:00.` : "Auto-send is off."}` });
                  } finally {
                    setBusy(null);
                  }
                }}
              >
                <Save className="h-3.5 w-3.5" /> Save auto-send settings
              </Btn>
            </div>

            <div className="mt-3 border border-warn/30 bg-warn/5 px-3 py-2.5 font-mono text-[10px] leading-relaxed text-warn/80">
              Only approved leads are sent. Nothing fires without your explicit approval toggle on
              each lead or bulk-approve in the pipeline. The daily limit, drip interval and sending
              window are enforced in code (<span className="text-warn">src/lib/sending.ts</span>) —
              suppressed addresses are skipped and every email carries an opt-out footer.
            </div>
            <div className="mt-3 font-mono text-[10px] leading-relaxed text-zinc-600">
              Multi-sender rotation, reply/bounce detection and follow-ups live on the{" "}
              <Link href="/settings" className="text-accent hover:text-white">
                Connections page
              </Link>
              .
            </div>
          </div>
        </Panel>
      </div>

      <Panel className="mt-6">
        <PanelHeader
          title="Live ops log"
          right={
            <span className="flex items-center gap-2 font-mono text-[9px] tracking-[0.25em] text-danger">
              <span className="h-1.5 w-1.5 animate-rec rounded-full bg-danger" /> REC
            </span>
          }
        />
        <ActivityFeed height="h-[300px]" />
      </Panel>

      {busy === null && cfg === null && (
        <div className="mt-6 flex items-center gap-2 font-mono text-[11px] text-zinc-600">
          <Loader2 className="h-3.5 w-3.5 animate-spin" /> Loading…
        </div>
      )}
    </div>
  );
}
