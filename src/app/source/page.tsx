"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlarmClock,
  CheckCircle2,
  CircleAlert,
  Loader2,
  PlayCircle,
  Save,
} from "lucide-react";
import { Btn, cx, Panel, PanelHeader, Toggle } from "@/components/ui";
import { ActivityFeed } from "@/components/activity-feed";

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
  const [sched, setSched] = useState<ScheduleState | null>(null);
  const [time, setTime] = useState("07:00");
  const [autoSend, setAutoSend] = useState<AutoSendState>({
    enabled: false,
    intervalMin: 5,
    startHour: 9,
    endHour: 17,
  });
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);


  const load = useCallback(async () => {
    const s = await fetch("/api/automation").then((r) => r.json());
    setSched(s);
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

  const saveSchedule = async (enabled: boolean) => {
    setBusy("sched");
    try {
      const d = await post("/api/automation", { action: "save", enabled, time });
      setSched(d);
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
    <div className="app-page px-6 py-8 lg:px-10 lg:py-9">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.07] pb-5">
        <div>
          <h1 className="mt-0 font-display text-4xl font-bold tracking-tight text-white">
            Scheduler &amp; Automation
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
            <span className="border border-white/[0.12] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">
              Automation off
            </span>
          )}
          <Btn variant="accent" loading={busy === "run"} disabled={sched?.running} onClick={runNow}>
            <PlayCircle className="h-3.5 w-3.5" /> Run now
          </Btn>
        </div>
      </div>

      <Result result={msg} />

      <div className="mt-6 grid grid-cols-1 gap-6">
        {/* Schedule */}
        <Panel>
          <PanelHeader title="02 · Daily automation" right={<AlarmClock className="h-3.5 w-3.5 text-accent" />} />
          <div className="p-4">
            <div className="flex items-start gap-3 glass-2 px-3 py-2.5 font-mono text-[10px] leading-relaxed text-zinc-500">
              <span>
                At the chosen time each day the engine runs unattended:{" "}
                <span className="text-zinc-300">research new leads → write personalized email copy</span>.
                It stops there. Nothing is drafted or sent without your approval.
              </span>
            </div>

            <div className="mt-4 flex items-center justify-between glass-2 px-4 py-3">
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
                <div className="flex items-center gap-1.5">
                  <select
                    aria-label="Schedule hour"
                    value={time.split(":")[0] ?? "07"}
                    onChange={(e) => setTime(`${e.target.value}:${time.split(":")[1] ?? "00"}`)}
                    className="border border-white/[0.09] bg-void px-2 py-2 font-mono text-[13px] text-zinc-100"
                  >
                    {Array.from({ length: 24 }, (_, hour) => String(hour).padStart(2, "0")).map((hour) => <option key={hour} value={hour}>{hour}</option>)}
                  </select>
                  <span className="font-mono text-zinc-500">:</span>
                  <select
                    aria-label="Schedule minute"
                    value={time.split(":")[1] ?? "00"}
                    onChange={(e) => setTime(`${time.split(":")[0] ?? "07"}:${e.target.value}`)}
                    className="border border-white/[0.09] bg-void px-2 py-2 font-mono text-[13px] text-zinc-100"
                  >
                    {Array.from({ length: 60 }, (_, minute) => String(minute).padStart(2, "0")).map((minute) => <option key={minute} value={minute}>{minute}</option>)}
                  </select>
                </div>
              </div>
              <Btn loading={busy === "sched"} onClick={() => saveSchedule(Boolean(sched?.enabled))}>
                <Save className="h-3.5 w-3.5" /> Set time
              </Btn>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2">
              <div className="glass-2 px-3 py-2.5">
                <div className="font-mono text-[9px] uppercase tracking-[0.22em] text-zinc-600">
                  Machine clock
                </div>
                <div className="tnum mt-1 font-display text-lg font-bold text-white">
                  {sched?.serverTime ?? "—"}
                </div>
                <div className="truncate font-mono text-[9px] text-zinc-600">{sched?.timezone ?? ""}</div>
              </div>
              <div className="glass-2 px-3 py-2.5">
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
              <div className="mt-3 border border-white/[0.09] bg-void px-3.5 py-3">
                <div className="font-mono text-[9px] uppercase tracking-[0.22em] text-zinc-600">
                  Last run result
                </div>
                <div className="mt-2 grid grid-cols-5 gap-2 text-center">
                  {[
                    { l: "Mirrored", v: 1 },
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

            <div className="mt-4 border-t border-white/[0.07] pt-3 font-mono text-[10px] leading-relaxed text-zinc-600">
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
            <div className="flex items-start gap-3 glass-2 px-3 py-2.5 font-mono text-[10px] leading-relaxed text-zinc-500">
              <span>
                Drip-sends approved emails one at a time, spaced by the interval you set, within the
                allowed hours. No bursts. Respects the daily send limit. Only sends leads with
                status <span className="text-zinc-300">ready</span> or <span className="text-zinc-300">drafted</span> that
                have <span className="text-zinc-300">Approved = ON</span>.
              </span>
            </div>

            <div className="mt-4 flex items-center justify-between glass-2 px-4 py-3">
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
                  className="w-full border border-white/[0.09] bg-void px-3 py-2 font-mono text-[13px] text-zinc-100"
                />
                <div className="mt-1 font-mono text-[9px] text-zinc-700">minutes between each email</div>
              </div>
              <div>
                <div className="mb-1 font-mono text-[9px] uppercase tracking-[0.22em] text-zinc-600">
                  Start hour (24h)
                </div>
                <select
                  value={autoSend.startHour}
                  onChange={(e) => setAutoSend((s) => ({ ...s, startHour: Number(e.target.value) }))}
                  className="w-full border border-white/[0.09] bg-void px-3 py-2 font-mono text-[13px] text-zinc-100"
                >
                  {Array.from({ length: 24 }, (_, hour) => <option key={hour} value={hour}>{String(hour).padStart(2, "0")}:00</option>)}
                </select>
              </div>
              <div>
                <div className="mb-1 font-mono text-[9px] uppercase tracking-[0.22em] text-zinc-600">
                  End hour (24h)
                </div>
                <select
                  value={autoSend.endHour}
                  onChange={(e) => setAutoSend((s) => ({ ...s, endHour: Number(e.target.value) }))}
                  className="w-full border border-white/[0.09] bg-void px-3 py-2 font-mono text-[13px] text-zinc-100"
                >
                  {Array.from({ length: 24 }, (_, index) => index + 1).map((hour) => <option key={hour} value={hour}>{String(hour).padStart(2, "0")}:00</option>)}
                </select>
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
              Connection settings are managed by administrators.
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

      {sched === null && (
        <div className="mt-6 flex items-center gap-2 font-mono text-[11px] text-zinc-600">
          <Loader2 className="h-3.5 w-3.5 animate-spin" /> Loading…
        </div>
      )}
    </div>
  );
}
