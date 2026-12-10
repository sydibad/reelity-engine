"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  MailWarning,
  TriangleAlert,
  ArrowUpRight,
  KeyRound,
  AlertCircle,
  Users,
  SearchCheck,
  MailCheck,
  FilePenLine,
  Send,
} from "lucide-react";
import { Panel, PanelHeader, StatusPill, cx } from "@/components/ui";
import { RunControls } from "@/components/run-controls";
import { ActivityFeed } from "@/components/activity-feed";
import type { StatsPayload } from "@/lib/constants";

function Stat({
  label,
  value,
  sub,
  accent,
  className,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  sub?: string;
  accent?: boolean;
  className?: string;
  icon: typeof Users;
}) {
  return (
    <div className={`dashboard-stat relative min-w-0 overflow-hidden p-4 ${className ?? ""}`}>
      <Icon aria-hidden="true" className="pointer-events-none absolute right-4 top-4 h-8 w-8 text-white/[0.07]" strokeWidth={1.35} />
      <div className="relative z-10 dashboard-stat-label">{label}</div>
      <div className={`relative z-10 tnum mt-3 font-display text-[30px] font-medium leading-none ${accent ? "text-accent" : "text-white"}`}>
        {value}
      </div>
      {sub && <div className="relative z-10 mt-2 text-[11px] leading-snug text-zinc-500">{sub}</div>}
    </div>
  );
}

interface SchedState {
  enabled: boolean;
  time: string;
  running: boolean;
  ranToday: boolean;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<StatsPayload | null>(null);
  const [sched, setSched] = useState<SchedState | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/stats");
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error ?? "stats failed");
      setStats(data);
      setLoadError(null);
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : "Cannot reach the API");
    }
    try {
      const s = await fetch("/api/automation").then((r) => r.json());
      if (!s?.error) setSched(s);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    refresh();
    const t = setInterval(refresh, 5000);
    return () => clearInterval(t);
  }, [refresh]);

  const c = stats?.counts ?? {};
  const written =
    (c.ready ?? 0) + (c.email_required ?? 0) + (c.drafted ?? 0) + (c.sent ?? 0);
  const drift = stats?.schemaDrift ?? [];
  const missingSetup: string[] = [];
  if (stats?.integrations && drift.length === 0) {
    // v1.2: the sheet is no longer a research source, so YouTube is required.
    if (!stats.integrations.youtube) missingSetup.push("YouTube API key");
    if (!stats.integrations.gemini) missingSetup.push("Gemini API key");
    if (!stats.integrations.gmail) missingSetup.push("Gmail connection");
  }

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  return (
    <div className="app-page command-center-page px-6 py-8 lg:px-8 lg:py-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.08] pb-5">
        <div>
          <div className="text-[11px] font-medium uppercase tracking-[0.2em] text-zinc-500">REELITY / COMMAND CENTER</div>
          <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight text-white">
            Command Center
          </h1>
          <p className="mt-1 text-sm text-zinc-500">YouTube outreach overview</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-[12px] text-zinc-500">{today}</span>
          {sched?.running ? (
            <Link
              href="/source"
              className="flex items-center gap-2 border border-accent/30 bg-panel2 px-3 py-2 text-[12px] text-zinc-200"
            >
              <span className="h-2 w-2 rounded-full bg-accent" /> Automation running
            </Link>
          ) : sched?.enabled ? (
            <Link
              href="/source"
              className="flex items-center gap-2 border border-white/[0.08] px-3 py-2 text-[12px] text-zinc-400 transition-colors hover:text-white"
            >
              <span className="h-2 w-2 rounded-full bg-signal" /> Daily run · {sched.time}
              {sched.ranToday && <span className="text-zinc-500">· complete</span>}
            </Link>
          ) : null}
          {stats?.integrations && (
              <span className="border border-white/[0.08] bg-panel2 px-3 py-2 text-[12px] text-zinc-300">
              <span className="tnum text-accent">{stats.sentToday}</span>
              <span className="text-zinc-500"> / {stats.integrations.sendDailyLimit} sent today</span>
            </span>
          )}
          {!stats ? (
            <span className="border border-white/[0.08] bg-panel2 px-3 py-2 text-[12px] text-zinc-500">Checking status</span>
          ) : drift.length === 0 && missingSetup.length === 0 ? (
            <span className="flex items-center gap-2 border border-signal/25 bg-panel2 px-3 py-2 text-[12px] text-zinc-300">
              <span className="h-2 w-2 rounded-full bg-signal" /> Ready
            </span>
          ) : (
            <span className="flex items-center gap-2 border border-warn/25 bg-panel2 px-3 py-2 text-[12px] text-zinc-300">
              <span className="h-2 w-2 rounded-full bg-warn" /> Setup needed
            </span>
          )}
        </div>
      </div>

      {loadError && (
        <div className="mt-4 border border-danger/30 bg-panel2 px-4 py-3 text-[12px] text-danger">
          {loadError}
        </div>
      )}

      {/* Schema drift banner */}
      {drift.length > 0 && (
        <div className="mt-5 border border-danger/30 bg-panel2 px-5 py-4">
          <div className="flex items-center gap-3">
            <TriangleAlert className="h-4 w-4 shrink-0 text-danger" />
            <div className="text-[14px] font-medium text-white">Database schema needs updating</div>
          </div>
          <p className="mt-2 text-[12px] leading-relaxed text-zinc-400">Missing: {drift.join(", ")}</p>
          <div className="mt-3 border border-white/[0.08] bg-void px-3 py-3 font-mono text-[11px] leading-relaxed text-zinc-300">
            npx drizzle-kit push --force<br />
            npm run build<br />
            <span className="text-zinc-500">Then restart the app</span>
          </div>
        </div>
      )}

      {/* Setup banner */}
      {stats && missingSetup.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center gap-4 border border-warn/25 bg-panel2 px-5 py-4">
          <KeyRound className="h-4 w-4 shrink-0 text-zinc-400" />
          <div className="min-w-0 flex-1">
            <div className="text-[14px] font-medium text-white">Connections needed</div>
            <div className="mt-1 text-[12px] text-zinc-500">Missing: {missingSetup.join(" · ")}</div>
          </div>
          <Link
            href="/settings"
            className="flex items-center gap-2 border border-white/[0.1] bg-panel px-4 py-2.5 text-[12px] text-zinc-200 transition-colors hover:bg-panel3"
          >
            Open connections <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      )}

      {/* Pipeline totals and queues */}
      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-7">
        <Stat
          className="xl:col-span-2"
          icon={Users}
          label="Total leads"
          value={stats?.total ?? "—"}
          sub={`${stats?.createdToday ?? 0} added today`}
        />
        <Stat icon={SearchCheck} label="Researched" value={c.researched ?? "—"} sub="Ready for writing" />
        <Stat icon={MailCheck} label="Emails written" value={written || "—"} sub="In the pipeline" />
        <Stat icon={MailWarning}
          label="Needs an email" value={c.email_required ?? "—"} sub="Manual lookup queue" accent={(c.email_required ?? 0) > 0} />
        <Stat icon={FilePenLine} label="Drafted" value={c.drafted ?? "—"} sub="Waiting in Gmail" />
        <Stat icon={Send} label="Sent" value={c.sent ?? "—"} sub={`${stats?.sentToday ?? 0} today`} accent />
      </div>

      {/* Outcome health */}
      {stats?.outcomes && (
        <section className="dashboard-outcomes mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4" aria-label="Email outcomes">
          <div className="dashboard-outcome-cell">
            <div className="dashboard-stat-label">Reply rate</div>
            <div className="dashboard-outcome-value tnum">
              {stats.outcomes.replyRate.toFixed(1)}%
            </div>
            <div className="dashboard-outcome-detail">
              {stats.outcomes.replied} replies from {stats.outcomes.sent} sent emails
            </div>
          </div>
          <div className="dashboard-outcome-cell">
            <div className="dashboard-stat-label">Bounce rate</div>
            <div className={cx("dashboard-outcome-value tnum", stats.outcomes.bounceAlert ? "text-danger" : "text-white")}>
              {stats.outcomes.bounceRate.toFixed(1)}%
            </div>
            <div className="dashboard-outcome-detail">
              {stats.outcomes.bounced} of {stats.outcomes.sent} · alert at {stats.outcomes.bounceThreshold}%
            </div>
          </div>
          <div className="dashboard-outcome-cell">
            <div className="dashboard-stat-label">Follow-ups due</div>
            <div className="dashboard-outcome-value tnum">{stats.followups?.due ?? 0}</div>
            <div className="dashboard-outcome-detail">
              {stats.followups?.enabled
                ? `${stats.followups.eligible} eligible · ${stats.followups.delayDays} day delay`
                : "Follow-ups are off"}
            </div>
          </div>
          <div className="dashboard-outcome-cell">
            <div className="dashboard-stat-label">Suppressed</div>
            <div className="dashboard-outcome-value tnum">{stats.outcomes.unsubscribed}</div>
            <div className="dashboard-outcome-detail">Unsubscribes · bounces auto-suppress</div>
          </div>
        </section>
      )}

      {/* Bounce banner — real rate (bounced/sent), 3% threshold */}
      {stats?.outcomes?.bounceAlert && (
        <div className="mt-4 flex items-center gap-3 border border-danger/40 bg-danger/10 px-5 py-3">
          <AlertCircle className="h-5 w-5 shrink-0 text-danger" />
          <div>
            <div className="font-display text-sm font-semibold text-white">
              Bounce rate above {stats.outcomes.bounceThreshold}%
            </div>
            <div className="mt-0.5 font-mono text-[10px] text-zinc-400">
              {stats.outcomes.bounced} of {stats.outcomes.sent} sends bounced (
              {stats.outcomes.bounceRate.toFixed(1)}%). Bounced addresses are suppressed
              automatically — check lead quality before the next batch.
            </div>
          </div>
        </div>
      )}

      {/* A/B quick view */}
      {stats?.variants && stats.variants.length > 0 && (
        <Panel className="mt-6">
          <PanelHeader
            title="A/B variant performance"
            className="dashboard-panel-header"
            right={
              <Link
                href="/settings#ab-testing"
                className="text-[12px] text-zinc-400 transition-colors hover:text-white"
              >
                Configure variants →
              </Link>
            }
          />
          <div className="grid grid-cols-1 gap-3 p-4 md:grid-cols-2">
            {stats.variants.map((v) => (
              <div key={v.variant} className="glass-2 p-3">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] text-zinc-300">
                    Variant {v.variant}
                  </span>
                  {v.sent < (stats.outcomes?.sampleMin ?? 100) && (
                    <span className="text-[11px] text-warn">
                      small sample ({v.sent}/{stats.outcomes?.sampleMin ?? 100})
                    </span>
                  )}
                </div>
                <div className="tnum mt-2 flex items-baseline gap-3 font-mono text-[11px]">
                  <span className="text-zinc-300">{v.sent} sent</span>
                  <span className="text-zinc-700">·</span>
                  <span className="text-signal">{v.replied} replied</span>
                  <span className="text-zinc-700">·</span>
                  <span className="font-semibold text-white">{v.replyRate.toFixed(1)}%</span>
                </div>
                <div className="mt-2 h-[6px] overflow-hidden rounded-full bg-white/[0.07]">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.min(100, v.replyRate)}%`,
                      background: "var(--color-accent)",
                    }}
                  />
                </div>
              </div>
            ))}
            <div className="md:col-span-2 border border-white/[0.09] bg-void px-3 py-2 font-mono text-[9px] leading-relaxed text-zinc-600">
              A variant result is only meaningful after {stats.outcomes?.sampleMin ?? 100}+ sends per
              variant. Assignment happens once, at generation time.
            </div>
          </div>
        </Panel>
      )}

      {/* Pipeline */}
      <Panel className="mt-6">
        <PanelHeader
          title="Pipeline stages"
          className="dashboard-panel-header"
          right={
            <span className="text-[11px] text-zinc-500">
              Discover → research → write → review → send
            </span>
          }
        />
        <RunControls stats={stats} onRefresh={refresh} />
      </Panel>

      {/* Activity + attention */}
      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Panel className="xl:col-span-2">
          <PanelHeader
            title="Recent activity"
            className="dashboard-panel-header"
            right={
              <span className="flex items-center gap-2 text-[11px] text-zinc-500">
                <span className="h-2 w-2 rounded-full bg-signal" /> Live · updates automatically
              </span>
            }
          />
          <ActivityFeed className="command-activity-feed" />
        </Panel>

        <Panel>
          <PanelHeader title="Needs attention" className="dashboard-panel-header" />
          <div className="p-4">
            <Link
              href="/leads?status=email_required"
              className="group flex items-center justify-between border border-warn/30 bg-warn/5 px-4 py-3 transition-colors hover:bg-warn/10"
            >
              <div className="flex items-center gap-3">
                <MailWarning className="h-4 w-4 text-warn" />
                <div>
                  <div className="text-[13px] font-medium text-zinc-200">
                    Find a contact email
                  </div>
                  <div className="text-[11px] text-zinc-500">
                    Add an address before outreach
                  </div>
                </div>
              </div>
              <span className="tnum font-display text-2xl font-bold text-warn">
                {c.email_required ?? 0}
              </span>
            </Link>

            <div className="mt-4">
              <div className="mb-2 flex items-center gap-2 text-[12px] text-zinc-400">
                <TriangleAlert className="h-4 w-4 text-zinc-500" /> Recent failures
              </div>
              {stats?.failedRecent?.length ? (
                <div className="space-y-2">
                  {stats.failedRecent.map((f) => (
                    <Link
                      key={f.id}
                      href={`/leads/${f.id}`}
                      className="block glass-2 px-3 py-2 transition-colors hover:border-white/[0.2]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-[12px] text-zinc-300">
                          {f.channelName ?? f.videoUrl}
                        </span>
                        <StatusPill status="failed" />
                      </div>
                      <div className="mt-1 truncate font-mono text-[10px] text-danger/70">
                        {f.error}
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="glass-2 px-3 py-3 text-[12px] text-zinc-500">
                  No recent failures
                </div>
              )}
            </div>

            <div className="mt-5 border-t border-white/[0.08] pt-4 text-[11px] leading-relaxed text-zinc-500">
              <div className="text-[12px] text-zinc-400">Before sending</div>
              <ul className="mt-2 space-y-2">
                <li>Review each email before approving it</li>
                <li>Keep sends within the daily limit</li>
                <li>Find a contact email before outreach</li>
              </ul>
            </div>
          </div>
        </Panel>
      </div>
    </div>
  );
}
