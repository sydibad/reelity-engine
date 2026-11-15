"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowDownToLine,
  SearchCheck,
  PenLine,
  MailWarning,
  MailPlus,
  Send,
  TriangleAlert,
  ArrowUpRight,
  KeyRound,
  MessageSquare,
  TrendingUp,
  AlertCircle,
  ShieldAlert,
} from "lucide-react";
import { Panel, PanelHeader, StatusPill, cx } from "@/components/ui";
import { RunControls } from "@/components/run-controls";
import { ActivityFeed } from "@/components/activity-feed";
import type { StatsPayload } from "@/lib/constants";

function Stat({
  label,
  value,
  sub,
  icon,
  accent,
}: {
  label: string;
  value: string | number;
  sub?: string;
  icon: React.ReactNode;
  accent?: boolean;
}) {
  return (
    <div className="glass glass-sheen glass-hover group p-4">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[9px] uppercase tracking-[0.28em] text-zinc-500">
          {label}
        </span>
        <span
          className={
            accent
              ? "text-accent"
              : "text-zinc-600 transition-colors group-hover:text-zinc-400"
          }
        >
          {icon}
        </span>
      </div>
      <div
        className={`tnum mt-3 font-display text-[32px] font-bold leading-none ${
          accent ? "text-accent" : "text-white"
        }`}
      >
        {value}
      </div>
      {sub && <div className="mt-2 font-mono text-[10px] text-zinc-600">{sub}</div>}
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
    <div className="app-page px-6 py-8 lg:px-10 lg:py-9">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.07] pb-5">
        <div>
          <div className="font-mono text-[10px] tracking-[0.35em] text-zinc-600">
            REELITY / OUTBOUND ENGINE
          </div>
          <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-white">
            Command Center
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500">
            {today}
          </span>
          {sched?.running ? (
            <Link
              href="/source"
              className="flex items-center gap-2 border border-accent/50 bg-accent/10 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-accent"
            >
              <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-accent" /> Auto-run active
            </Link>
          ) : sched?.enabled ? (
            <Link
              href="/source"
              className="flex items-center gap-2 border border-white/[0.12] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-400 hover:text-white"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-signal" /> Daily {sched.time}
              {sched.ranToday && <span className="text-zinc-600">· done</span>}
            </Link>
          ) : null}
          {stats?.integrations && (
            <span className="border border-white/[0.12] bg-panel px-3 py-1.5 font-mono text-[11px] text-zinc-300">
              <span className="tnum text-accent">{stats.sentToday}</span>
              <span className="text-zinc-600"> / {stats.integrations.sendDailyLimit} sent today</span>
            </span>
          )}
          {stats && drift.length === 0 && missingSetup.length === 0 ? (
            <span className="flex items-center gap-2 border border-signal/40 bg-signal/10 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-signal">
              <span className="h-1.5 w-1.5 rounded-full bg-signal" /> Operational
            </span>
          ) : (
            <span className="flex items-center gap-2 border border-warn/40 bg-warn/10 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-warn">
              <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-warn" /> Setup required
            </span>
          )}
        </div>
      </div>

      {loadError && (
        <div className="mt-4 border border-danger/40 bg-danger/10 px-4 py-3 font-mono text-[11px] text-danger">
          {loadError}
        </div>
      )}

      {/* Schema drift banner */}
      {drift.length > 0 && (
        <div className="animate-fade-up mt-5 border border-danger/60 bg-danger/10 px-5 py-4">
          <div className="flex items-center gap-3">
            <TriangleAlert className="h-5 w-5 shrink-0 text-danger" />
            <div className="font-display text-sm font-semibold text-white">
              Your database is behind the app code
            </div>
          </div>
          <p className="mt-2 font-mono text-[11px] leading-relaxed text-danger/90">
            Missing: {drift.join(", ")}
          </p>
          <div className="mt-3 border border-danger/40 bg-void px-3 py-2.5 font-mono text-[11px] leading-relaxed text-zinc-300">
            npx drizzle-kit push --force
            <br />
            npm run build
            <br />
            <span className="text-zinc-500">then restart the app</span>
          </div>
        </div>
      )}

      {/* Setup banner */}
      {stats && missingSetup.length > 0 && (
        <div className="animate-fade-up mt-5 flex flex-wrap items-center gap-4 border border-accent/50 bg-accent/5 px-5 py-4">
          <KeyRound className="h-5 w-5 text-accent" />
          <div className="flex-1">
            <div className="font-display text-sm font-semibold text-white">
              Wire up your connections to go live
            </div>
            <div className="mt-0.5 font-mono text-[11px] text-zinc-500">
              Missing: {missingSetup.join(" · ")} — each takes ~2 minutes in Google Cloud / AI Studio.
            </div>
          </div>
          <Link
            href="/settings"
            className="flex items-center gap-2 border border-accent bg-accent px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.15em] text-white transition-colors hover:bg-[#ff6040]"
          >
            Open Connections <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* Stats */}
      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {/* Total is the headline figure; today's intake is the sub-line, the
            same shape the Sent card uses (big total, "N today" beneath). */}
        <Stat
          label="Total leads"
          value={stats?.total ?? "—"}
          sub={`${stats?.createdToday ?? 0} added today`}
          icon={<ArrowDownToLine className="h-4 w-4" />}
        />
        <Stat label="Researched" value={c.researched ?? "—"} sub="awaiting AI analysis" icon={<SearchCheck className="h-4 w-4" />} />
        <Stat label="Emails written" value={written || "—"} sub="qualified by the selected AI engine" icon={<PenLine className="h-4 w-4" />} />
        <Stat label="Missing email" value={c.email_required ?? "—"} sub="manual lookup queue" icon={<MailWarning className="h-4 w-4" />} accent={(c.email_required ?? 0) > 0} />
        <Stat label="Drafted" value={c.drafted ?? "—"} sub="waiting in Gmail" icon={<MailPlus className="h-4 w-4" />} />
        <Stat label="Sent" value={c.sent ?? "—"} sub={`${stats?.sentToday ?? 0} today`} icon={<Send className="h-4 w-4" />} accent />
      </div>

      {/* Outcome health */}
      {stats?.outcomes && (
        <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-4">
          <div className="glass p-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[9px] uppercase tracking-[0.28em] text-zinc-500">
                Reply rate
              </span>
              <MessageSquare className="h-4 w-4 text-[var(--color-accent)]" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="tnum font-display text-[30px] font-bold leading-none text-white">
                {stats.outcomes.replyRate.toFixed(1)}%
              </span>
              <span className="font-mono text-[10px] text-zinc-600">
                {stats.outcomes.replied}/{stats.outcomes.sent} sent
              </span>
            </div>
          </div>
          <div className="glass p-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[9px] uppercase tracking-[0.28em] text-zinc-500">
                Bounce rate
              </span>
              <AlertCircle
                className={cx(
                  "h-4 w-4",
                  stats.outcomes.bounceAlert ? "text-danger" : "text-zinc-600"
                )}
              />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span
                className={cx(
                  "tnum font-display text-[30px] font-bold leading-none",
                  stats.outcomes.bounceAlert ? "text-danger" : "text-white"
                )}
              >
                {stats.outcomes.bounceRate.toFixed(1)}%
              </span>
              <span className="font-mono text-[10px] text-zinc-600">
                {stats.outcomes.bounced}/{stats.outcomes.sent} · alarm {stats.outcomes.bounceThreshold}%
              </span>
            </div>
          </div>
          <div className="glass p-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[9px] uppercase tracking-[0.28em] text-zinc-500">
                Follow-ups due
              </span>
              <TrendingUp className="h-4 w-4 text-zinc-600" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="tnum font-display text-[30px] font-bold leading-none text-white">
                {stats.followups?.due ?? 0}
              </span>
              <span className="font-mono text-[10px] text-zinc-600">
                {stats.followups?.enabled
                  ? `${stats.followups.eligible} eligible · ${stats.followups.delayDays}d delay`
                  : "follow-ups off"}
              </span>
            </div>
          </div>
          <div className="glass p-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[9px] uppercase tracking-[0.28em] text-zinc-500">
                Suppressed
              </span>
              <ShieldAlert className="h-4 w-4 text-zinc-600" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="tnum font-display text-[30px] font-bold leading-none text-white">
                {stats.outcomes.unsubscribed}
              </span>
              <span className="font-mono text-[10px] text-zinc-600">
                unsubscribed · bounces auto-suppress
              </span>
            </div>
          </div>
        </div>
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
            right={
              <Link
                href="/settings#ab-testing"
                className="font-mono text-[10px] text-accent hover:text-white"
              >
                Configure variants →
              </Link>
            }
          />
          <div className="grid grid-cols-1 gap-3 p-4 md:grid-cols-2">
            {stats.variants.map((v) => (
              <div key={v.variant} className="glass-2 p-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-300">
                    Variant {v.variant}
                  </span>
                  {v.sent < (stats.outcomes?.sampleMin ?? 100) && (
                    <span className="font-mono text-[9px] text-warn">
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
          title="Pipeline"
          right={
            <span className="font-mono text-[10px] text-zinc-600">
              URL → RESEARCH → WRITE → APPROVE → SEND
            </span>
          }
        />
        <RunControls stats={stats} onRefresh={refresh} />
      </Panel>

      {/* Activity + attention */}
      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Panel className="xl:col-span-2">
          <PanelHeader
            title="Live ops log"
            right={
              <span className="flex items-center gap-2 font-mono text-[9px] tracking-[0.25em] text-danger">
                <span className="h-1.5 w-1.5 animate-rec rounded-full bg-danger" /> REC
              </span>
            }
          />
          <ActivityFeed />
        </Panel>

        <Panel>
          <PanelHeader title="Needs your hands" />
          <div className="p-4">
            <Link
              href="/leads?status=email_required"
              className="group flex items-center justify-between border border-warn/30 bg-warn/5 px-4 py-3 transition-colors hover:bg-warn/10"
            >
              <div className="flex items-center gap-3">
                <MailWarning className="h-4 w-4 text-warn" />
                <div>
                  <div className="text-[13px] font-medium text-zinc-200">
                    Manual email lookups
                  </div>
                  <div className="font-mono text-[10px] text-zinc-600">
                    YouTube CAPTCHA gate — by design, you do these
                  </div>
                </div>
              </div>
              <span className="tnum font-display text-2xl font-bold text-warn">
                {c.email_required ?? 0}
              </span>
            </Link>

            <div className="mt-4">
              <div className="mb-2 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">
                <TriangleAlert className="h-3 w-3 text-danger" /> Recent failures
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
                <div className="glass-2 px-3 py-3 font-mono text-[10px] text-zinc-600">
                  Zero failures. Clean run.
                </div>
              )}
            </div>

            <div className="mt-5 border-t border-white/[0.07] pt-4 font-mono text-[10px] leading-relaxed text-zinc-600">
              <div className="text-zinc-500">OPERATING RULES</div>
              <ul className="mt-2 space-y-1.5">
                <li>— Review copy before approving. You are the quality gate.</li>
                <li>— Stay under the daily send limit while warming up.</li>
                <li>— The system never touches YouTube&apos;s CAPTCHA.</li>
              </ul>
            </div>
          </div>
        </Panel>
      </div>
    </div>
  );
}
