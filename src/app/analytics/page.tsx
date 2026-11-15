"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  MousePointer2,
  Mail,
  MessageSquare,
  AlertCircle,
  Target,
  TrendingUp,
  Users,
  Send,
  Eye,
  Zap,
  Link2,
  CalendarRange,
  Info,
  ShieldAlert,
} from "lucide-react";
import { Btn, Panel, PanelHeader, cx } from "@/components/ui";

interface Funnel {
  sent: number;
  opened: number;
  clicked: number;
  replied: number;
  bounced: number;
  unsubscribed: number;
  autoReplies: number;
  outOfOffice: number;
  possibleOpens: number;
  openRate: number;
  clickRate: number;
  replyRate: number;
  bounceRate: number;
  unsubscribeRate: number;
}

interface NicheRow {
  niche: string;
  sent: number;
  replied: number;
  replyRate: number;
}

interface VariantRow {
  variant: string;
  sent: number;
  replied: number;
  replyRate: number;
}

interface LinkRow {
  linkId: string;
  label: string;
  url: string;
  clicks: number;
  uniqueLeads: number;
  clickShare: number;
}

interface DayRow {
  day: string;
  sent: number;
  replied: number;
  bounced: number;
  opened: number;
  possibleOpens: number;
}

interface AnalyticsPayload {
  range: { from: string; to: string; label: string; preset: string; days: number };
  funnel: Funnel;
  niches: NicheRow[];
  variants: VariantRow[];
  dailyTrend: DayRow[];
  links: LinkRow[];
  bounce: { count: number; rate: number; threshold: number; alert: boolean };
  suppression: { total: number; bounceHard: number; unsubscribe: number; manual: number };
  replyBreakdown: { genuine: number; auto: number; ooo: number; hard: number; soft: number; unsubscribe: number };
}

const EMPTY_FUNNEL: Funnel = {
  sent: 0,
  opened: 0,
  clicked: 0,
  replied: 0,
  bounced: 0,
  unsubscribed: 0,
  autoReplies: 0,
  outOfOffice: 0,
  possibleOpens: 0,
  openRate: 0,
  clickRate: 0,
  replyRate: 0,
  bounceRate: 0,
  unsubscribeRate: 0,
};

function todayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function monthIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function KpiCard({
  label,
  value,
  rate,
  icon,
  sub,
  accent,
  hint,
}: {
  label: string;
  value: number;
  rate?: number;
  icon: React.ReactNode;
  sub?: string;
  accent?: boolean;
  hint?: string;
}) {
  return (
    <div className="glass p-5" title={hint}>
      <div className="flex items-center justify-between">
        <span className="font-mono text-[9px] uppercase tracking-[0.28em] text-zinc-500">{label}</span>
        <span className={accent ? "text-[var(--color-accent)]" : "text-zinc-600"}>{icon}</span>
      </div>
      <div className="mt-3 flex items-baseline gap-3">
        <span
          className={cx(
            "tnum font-display text-[36px] font-bold leading-none",
            accent ? "text-[var(--color-accent)]" : "text-white"
          )}
        >
          {value}
        </span>
        {rate !== undefined && (
          <span
            className={cx(
              "font-mono text-[14px] font-semibold",
              rate > 5 ? "text-signal" : rate > 0 ? "text-zinc-300" : "text-zinc-600"
            )}
          >
            {rate.toFixed(1)}%
          </span>
        )}
      </div>
      {sub && <div className="mt-2 font-mono text-[10px] text-zinc-600">{sub}</div>}
    </div>
  );
}

function FunnelBar({
  label,
  value,
  total,
  color,
}: {
  label: string;
  value: number;
  total: number;
  color: string;
}) {
  const pct = total > 0 ? (value / total) * 100 : 0;
  return (
    <div className="flex-1 text-center">
      <div className="tnum font-display text-xl font-bold text-white">{value}</div>
      <div className="mt-1 font-mono text-[9px] uppercase tracking-[0.15em] text-zinc-500">{label}</div>
      <div className="mx-auto mt-2 h-[60px] w-[60px]" style={{ position: "relative" }}>
        <div
          className="absolute bottom-0 left-0 right-0 transition-all duration-700"
          style={{
            height: `${Math.max(8, pct)}%`,
            background: color,
            borderRadius: "8px 8px 3px 3px",
            boxShadow: `0 0 18px -6px ${color}`,
          }}
        />
      </div>
      <div className="mt-1 font-mono text-[10px] font-semibold" style={{ color }}>
        {pct.toFixed(1)}%
      </div>
    </div>
  );
}

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [preset, setPreset] = useState("30d");
  const [from, setFrom] = useState(todayIso());
  const [to, setTo] = useState(todayIso());
  const [month, setMonth] = useState(monthIso());
  const [customMode, setCustomMode] = useState<"day" | "month" | "range">("day");

  const query = useMemo(() => {
    if (preset !== "custom") return `range=${preset}`;
    if (customMode === "month") return `range=custom&month=${month}`;
    if (customMode === "day") return `range=custom&from=${from}&to=${from}`;
    return `range=custom&from=${from}&to=${to}`;
  }, [preset, customMode, from, to, month]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/analytics?${query}`);
      const d = await res.json();
      setData(d.error ? null : d);
    } catch {
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [query]);

  useEffect(() => {
    load();
  }, [load]);

  const f = data?.funnel ?? EMPTY_FUNNEL;
  const niches = data?.niches ?? [];
  const variants = data?.variants ?? [];
  const links = data?.links ?? [];
  const trend = data?.dailyTrend ?? [];

  // Niche bars are absolute against 100%, not scaled to the best performer:
  // a 50% niche must read as half a bar, not a full one.
  const maxNicheSent = Math.max(1, ...niches.map((n) => n.sent));
  const maxSent = Math.max(1, ...trend.map((d) => d.sent));

  const PRESETS = [
    { id: "today", label: "Today" },
    { id: "24h", label: "24h" },
    { id: "7d", label: "7d" },
    { id: "30d", label: "30d" },
    { id: "90d", label: "90d" },
    { id: "mtd", label: "This month" },
    { id: "ytd", label: "This year" },
    { id: "all", label: "All" },
    { id: "custom", label: "Custom" },
  ];

  return (
    <div className="app-page px-6 py-8 lg:px-10 lg:py-9">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.07] pb-5">
        <div>
          <div className="font-mono text-[10px] tracking-[0.35em] text-zinc-600">
            REELITY / ANALYTICS
          </div>
          <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-white">
            KPI Dashboard
          </h1>
          <div className="mt-1 font-mono text-[10px] text-zinc-500">
            {data?.range.label ?? "…"}
            {data ? ` · ${data.range.days} day${data.range.days === 1 ? "" : "s"}` : ""}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {PRESETS.map((r) => (
            <button
              key={r.id}
              onClick={() => setPreset(r.id)}
              className={cx(
                "cursor-pointer rounded-full border px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors",
                preset === r.id
                  ? "border-[var(--color-accent)]/40 bg-[var(--color-accent)]/12 text-[var(--color-accent)]"
                  : "border-white/[0.08] bg-white/[0.03] text-zinc-500 hover:bg-white/[0.06] hover:text-zinc-300"
              )}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* Custom range picker */}
      {preset === "custom" && (
        <Panel className="mt-4">
          <PanelHeader
            title="Custom date range"
            right={<CalendarRange className="h-3.5 w-3.5 text-zinc-600" />}
          />
          <div className="flex flex-wrap items-end gap-4 p-4">
            <div className="flex gap-2">
              {(
                [
                  ["day", "Single day"],
                  ["month", "Whole month"],
                  ["range", "Date range"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  onClick={() => setCustomMode(id)}
                  className={cx(
                    "cursor-pointer border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em]",
                    customMode === id
                      ? "border-accent/35 bg-accent/12 text-white"
                      : "border-white/[0.08] text-zinc-500 hover:text-zinc-300"
                  )}
                >
                  {label}
                </button>
              ))}
            </div>

            {customMode === "day" && (
              <label className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-500">
                <span className="mb-1 block">Date</span>
                <input
                  type="date"
                  value={from}
                  onChange={(e) => setFrom(e.target.value)}
                  className="border border-white/[0.09] bg-void px-3 py-2 font-mono text-[12px] text-zinc-200"
                />
              </label>
            )}

            {customMode === "month" && (
              <label className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-500">
                <span className="mb-1 block">Month</span>
                <input
                  type="month"
                  value={month}
                  onChange={(e) => setMonth(e.target.value)}
                  className="border border-white/[0.09] bg-void px-3 py-2 font-mono text-[12px] text-zinc-200"
                />
              </label>
            )}

            {customMode === "range" && (
              <>
                <label className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-500">
                  <span className="mb-1 block">From</span>
                  <input
                    type="date"
                    value={from}
                    onChange={(e) => setFrom(e.target.value)}
                    className="border border-white/[0.09] bg-void px-3 py-2 font-mono text-[12px] text-zinc-200"
                  />
                </label>
                <label className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-500">
                  <span className="mb-1 block">To</span>
                  <input
                    type="date"
                    value={to}
                    onChange={(e) => setTo(e.target.value)}
                    className="border border-white/[0.09] bg-void px-3 py-2 font-mono text-[12px] text-zinc-200"
                  />
                </label>
              </>
            )}

            <Btn variant="accent" onClick={load} loading={loading}>
              Apply
            </Btn>
          </div>
        </Panel>
      )}

      {loading && (
        <div className="mt-8 text-center font-mono text-[11px] text-zinc-600">Loading metrics…</div>
      )}

      {!loading && (
        <>
          {/* Definition note */}
          <div className="mt-4 flex items-start gap-2 glass-2 px-3.5 py-2.5 font-mono text-[10px] leading-relaxed text-zinc-500">
            <Info className="mt-0.5 h-3 w-3 shrink-0 text-zinc-600" />
            <span>
              Open rate = unique opens ÷ sends (scanner/proxy opens excluded). Click rate{" "}
              <span className="text-zinc-300">= clicks ÷ sends</span>. Reply rate = genuine replies ÷
              sends (auto-replies and out-of-office excluded). Bounce rate = bounced ÷ sends, alarm
              at {data?.bounce.threshold ?? 3}%.
            </span>
          </div>

          {/* KPI Cards */}
          <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
            <KpiCard
              label="Sent"
              value={f.sent}
              icon={<Send className="h-4 w-4" />}
              sub={data?.range.label ?? ""}
            />
            <KpiCard
              label="Opened"
              value={f.opened}
              rate={f.openRate}
              icon={<Eye className="h-4 w-4" />}
              sub="unique · of sends"
              hint="Counts only unique leads with a recorded open. Scanner/proxy hits are listed separately below."
            />
            <KpiCard
              label="Clicked"
              value={f.clicked}
              rate={f.clickRate}
              icon={<MousePointer2 className="h-4 w-4" />}
              sub="of sends"
              hint="Click rate is clicks ÷ sends, matching the funnel stages."
            />
            <KpiCard
              label="Replied"
              value={f.replied}
              rate={f.replyRate}
              icon={<MessageSquare className="h-4 w-4" />}
              accent
              sub="genuine · of sends"
            />
            <KpiCard
              label="Bounced"
              value={f.bounced}
              rate={f.bounceRate}
              icon={<AlertCircle className="h-4 w-4" />}
              sub={
                f.sent > 0
                  ? f.bounceRate > (data?.bounce.threshold ?? 3)
                    ? "⚠ above 3%"
                    : "healthy"
                  : "no sends yet"
              }
            />
            <KpiCard
              label="Unsubscribed"
              value={f.unsubscribed}
              rate={f.unsubscribeRate}
              icon={<ShieldAlert className="h-4 w-4" />}
              sub="of sends · suppressed"
            />
          </div>

          {/* Secondary counters */}
          <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
            <div className="flex items-center justify-between glass px-4 py-3">
              <div>
                <div className="font-mono text-[9px] uppercase tracking-[0.22em] text-zinc-500">
                  Possible opens
                </div>
                <div className="mt-0.5 font-mono text-[9px] text-zinc-600">
                  scanner / proxy — excluded
                </div>
              </div>
              <span className="tnum font-display text-2xl font-bold text-warn">{f.possibleOpens}</span>
            </div>
            <div className="flex items-center justify-between glass px-4 py-3">
              <div>
                <div className="font-mono text-[9px] uppercase tracking-[0.22em] text-zinc-500">
                  Auto-replies
                </div>
                <div className="mt-0.5 font-mono text-[9px] text-zinc-600">not counted as replies</div>
              </div>
              <span className="tnum font-display text-2xl font-bold text-zinc-300">
                {f.autoReplies}
              </span>
            </div>
            <div className="flex items-center justify-between glass px-4 py-3">
              <div>
                <div className="font-mono text-[9px] uppercase tracking-[0.22em] text-zinc-500">
                  Out of office
                </div>
                <div className="mt-0.5 font-mono text-[9px] text-zinc-600">not counted as replies</div>
              </div>
              <span className="tnum font-display text-2xl font-bold text-zinc-300">
                {f.outOfOffice}
              </span>
            </div>
            <div className="flex items-center justify-between glass px-4 py-3">
              <div>
                <div className="font-mono text-[9px] uppercase tracking-[0.22em] text-zinc-500">
                  Suppressed
                </div>
                <div className="mt-0.5 font-mono text-[9px] text-zinc-600">
                  {data?.suppression.bounceHard ?? 0} bounce ·{" "}
                  {data?.suppression.unsubscribe ?? 0} unsub
                </div>
              </div>
              <span className="tnum font-display text-2xl font-bold text-danger">
                {data?.suppression.total ?? 0}
              </span>
            </div>
          </div>

          {/* Visual Funnel */}
          <Panel className="mt-6">
            <PanelHeader
              title="Conversion funnel"
              right={
                <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-zinc-600">
                  every stage is % of sends
                </span>
              }
            />
            <div className="flex items-end gap-1 p-6">
              <FunnelBar label="Sent" value={f.sent} total={f.sent} color="var(--color-accent)" />
              <div className="pb-8 font-mono text-[10px] text-zinc-700">→</div>
              <FunnelBar label="Opened" value={f.opened} total={f.sent} color="#3b82f6" />
              <div className="pb-8 font-mono text-[10px] text-zinc-700">→</div>
              <FunnelBar label="Clicked" value={f.clicked} total={f.sent} color="#06b6d4" />
              <div className="pb-8 font-mono text-[10px] text-zinc-700">→</div>
              <FunnelBar label="Replied" value={f.replied} total={f.sent} color="#a3e635" />
            </div>
          </Panel>

          <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
            {/* By Niche — REPLY RATE + SEND VOLUME */}
            <Panel>
              <PanelHeader
                title="Reply rate by niche"
                right={<Users className="h-3.5 w-3.5 text-zinc-600" />}
              />
              <div className="p-4">
                {niches.length === 0 && (
                  <div className="py-6 text-center font-mono text-[10px] text-zinc-600">
                    No niche data yet — run the pipeline to auto-tag leads.
                  </div>
                )}
                {niches.map((n) => (
                  <div key={n.niche} className="py-2.5">
                    <div className="flex items-center justify-between font-mono text-[10px]">
                      <span className="text-zinc-300">{n.niche}</span>
                      <span className="tnum text-zinc-400">
                        <span className="font-semibold text-white">{n.replyRate.toFixed(1)}%</span>
                        <span className="text-zinc-600">
                          {" "}
                          · {n.replied} of {n.sent} sent
                        </span>
                      </span>
                    </div>
                    {/* Absolute scale: 100% = the full track. */}
                    <div className="mt-1.5 h-[6px] overflow-hidden rounded-full bg-white/[0.07]">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${Math.min(100, n.replyRate)}%`,
                          background: "var(--color-accent)",
                        }}
                      />
                    </div>
                  </div>
                ))}
                {niches.length > 0 && (
                  <div className="mt-1 flex justify-between font-mono text-[8px] text-zinc-700">
                    <span>0%</span>
                    <span>reply rate · full bar = 100%</span>
                    <span>100%</span>
                  </div>
                )}
              </div>

              {/* Sent by niche — volume, which reply rate alone hides */}
              {niches.length > 0 && (
                <div className="border-t border-white/[0.06] p-4">
                  <div className="mb-3 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.2em] text-zinc-500">
                    <span>Sent by niche</span>
                    <span className="tnum text-zinc-600">{f.sent} total</span>
                  </div>
                  <div className="flex items-end gap-2" style={{ height: "96px" }}>
                    {[...niches]
                      .sort((a, b) => b.sent - a.sent)
                      .map((n) => {
                        const pctOfTotal = f.sent > 0 ? (n.sent / f.sent) * 100 : 0;
                        // Height relative to the busiest niche (volume read), but the
                        // tooltip and share always show the absolute truth.
                        const h = Math.max(4, (n.sent / maxNicheSent) * 100);
                        return (
                          <div
                            key={n.niche}
                            className="group relative flex h-full flex-1 flex-col justify-end"
                            title={`${n.niche}: ${n.sent} sent (${pctOfTotal.toFixed(0)}% of all sends) · ${n.replied} replied · ${n.replyRate.toFixed(1)}% reply rate`}
                          >
                            <div className="mb-1 text-center font-mono text-[9px] font-semibold text-zinc-300">
                              {n.sent}
                            </div>
                            <div
                              className="w-full rounded-t-[5px] bg-white/[0.13] transition-all duration-500"
                              style={{ height: `${h}%` }}
                            />
                            <div className="mt-1.5 truncate text-center font-mono text-[8px] text-zinc-600">
                              {n.niche}
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>
              )}
            </Panel>

            {/* A/B Variants */}
            <Panel>
              <PanelHeader
                title="A/B variant performance"
                right={
                  <a
                    href="/settings#ab-testing"
                    className="font-mono text-[9px] uppercase tracking-[0.12em] text-accent hover:text-white"
                  >
                    Edit variants →
                  </a>
                }
              />
              <div className="p-4">
                {variants.length === 0 && (
                  <div className="py-6 text-center font-mono text-[10px] text-zinc-600">
                    No A/B data yet — variants are assigned at generation time. Configure them in
                    Settings → A/B testing.
                  </div>
                )}
                {variants.map((v) => {
                  const enough = v.sent >= 100;
                  return (
                    <div
                      key={v.variant}
                      className="flex items-center justify-between border-b border-white/[0.055] py-3 last:border-0"
                    >
                      <div className="flex items-center gap-2">
                        <span className="glass-2 px-2 py-0.5 font-mono text-[10px] text-zinc-200">
                          Variant {v.variant}
                        </span>
                        {!enough && v.sent > 0 && (
                          <span className="font-mono text-[9px] text-warn">
                            small sample ({v.sent}/100)
                          </span>
                        )}
                      </div>
                      <div className="tnum text-right font-mono text-[11px]">
                        <span className="text-zinc-300">{v.sent} sent</span>
                        <span className="mx-2 text-zinc-700">·</span>
                        <span className="text-signal">{v.replied} replied</span>
                        <span className="mx-2 text-zinc-700">·</span>
                        <span className="font-semibold text-white">{v.replyRate.toFixed(1)}%</span>
                      </div>
                    </div>
                  );
                })}
                <div className="mt-3 glass-2 px-3 py-2 font-mono text-[9px] leading-relaxed text-zinc-500">
                  A variant result is only meaningful after 100+ sends per variant. Variants are
                  fixed per lead at generation time — they never change afterwards.
                </div>
              </div>
            </Panel>

            {/* Per-link clicks */}
            <Panel>
              <PanelHeader
                title="Link clicks — booking vs website"
                right={<Link2 className="h-3.5 w-3.5 text-zinc-600" />}
              />
              <div className="p-4">
                {links.length === 0 && (
                  <div className="py-6 text-center font-mono text-[10px] text-zinc-600">
                    No click data yet. Link tracking requires click tracking to be enabled and the
                    Cloudflare Worker connected.
                  </div>
                )}
                {links.map((l) => (
                  <div key={`${l.linkId}-${l.label}`} className="border-b border-white/[0.055] py-2.5 last:border-0">
                    <div className="flex items-center justify-between font-mono text-[10px]">
                      <span className="text-zinc-300 capitalize">
                        {l.label === "booking" ? "Booking link" : l.label === "website" ? "Website link" : "Other link"}
                        <span className="ml-2 text-zinc-600">{l.linkId}</span>
                      </span>
                      <span className="tnum text-zinc-400">
                        <span className="font-semibold text-white">{l.clicks}</span> clicks ·{" "}
                        {l.uniqueLeads} lead{l.uniqueLeads === 1 ? "" : "s"} ·{" "}
                        {l.clickShare.toFixed(0)}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-[6px] overflow-hidden rounded-full bg-white/[0.07]">
                      <div
                        className="h-full"
                        style={{
                          width: `${l.clickShare}%`,
                          background: l.label === "booking" ? "#a3e635" : "#3b82f6",
                        }}
                      />
                    </div>
                    {l.url && (
                      <div className="mt-1 truncate font-mono text-[9px] text-zinc-700" title={l.url}>
                        {l.url}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </Panel>

            {/* Reply breakdown */}
            <Panel>
              <PanelHeader
                title="Reply classification"
                right={<MessageSquare className="h-3.5 w-3.5 text-zinc-600" />}
              />
              <div className="p-4">
                {[
                  { l: "Genuine replies", v: data?.replyBreakdown.genuine ?? 0, c: "text-signal" },
                  { l: "Auto-replies", v: data?.replyBreakdown.auto ?? 0, c: "text-zinc-300" },
                  { l: "Out of office", v: data?.replyBreakdown.ooo ?? 0, c: "text-zinc-300" },
                  { l: "Hard bounces", v: data?.replyBreakdown.hard ?? 0, c: "text-danger" },
                  { l: "Soft bounces", v: data?.replyBreakdown.soft ?? 0, c: "text-warn" },
                  { l: "Unsubscribe requests", v: data?.replyBreakdown.unsubscribe ?? 0, c: "text-warn" },
                ].map((r) => (
                  <div
                    key={r.l}
                    className="flex items-center justify-between border-b border-white/[0.055] py-2 font-mono text-[11px] last:border-0"
                  >
                    <span className="text-zinc-400">{r.l}</span>
                    <span className={cx("tnum font-semibold", r.c)}>{r.v}</span>
                  </div>
                ))}
                <div className="mt-3 font-mono text-[9px] leading-relaxed text-zinc-600">
                  Detected by polling Gmail through the existing OAuth (readonly scope). Matching
                  order: thread id → In-Reply-To/References → sender address.
                </div>
              </div>
            </Panel>

            {/* Daily Trend */}
            <Panel className="xl:col-span-2">
              <PanelHeader
                title="Daily sending trend"
                right={<TrendingUp className="h-3.5 w-3.5 text-zinc-600" />}
              />
              <div className="p-4">
                {trend.length === 0 && (
                  <div className="py-6 text-center font-mono text-[10px] text-zinc-600">
                    No sending data in this range.
                  </div>
                )}
                <div className="flex items-end gap-[2px]" style={{ height: "120px" }}>
                  {trend.map((d) => {
                    const h = Math.max(2, (d.sent / maxSent) * 100);
                    const rh = d.sent > 0 ? Math.max(0, (d.replied / d.sent) * h) : 0;
                    return (
                      <div
                        key={d.day}
                        className="group relative h-full flex-1"
                        title={`${d.day}: ${d.sent} sent, ${d.replied} replied, ${d.bounced} bounced, ${d.possibleOpens} possible opens`}
                      >
                        <div
                          className="absolute bottom-0 left-0 right-0 rounded-t-md bg-white/[0.06] transition-all"
                          style={{ height: `${h}%` }}
                        />
                        <div
                          className="absolute bottom-0 left-0 right-0 rounded-t-md transition-all"
                          style={{
                            height: `${rh}%`,
                            background: "var(--color-accent)",
                            boxShadow: "0 0 14px -4px rgba(var(--color-accent-rgb), 0.8)",
                          }}
                        />
                      </div>
                    );
                  })}
                </div>
                {trend.length > 0 && (
                  <div className="mt-2 flex justify-between font-mono text-[8px] text-zinc-700">
                    <span>{trend[0]?.day}</span>
                    <span className="flex items-center gap-3">
                      <span className="flex items-center gap-1">
                        <span className="inline-block h-1.5 w-1.5 bg-zinc-800" /> sent
                      </span>
                      <span className="flex items-center gap-1">
                        <span
                          className="inline-block h-1.5 w-1.5"
                          style={{ background: "var(--color-accent)" }}
                        />{" "}
                        replied
                      </span>
                    </span>
                    <span>{trend[trend.length - 1]?.day}</span>
                  </div>
                )}
                {trend.length > 0 && (
                  <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/[0.07] pt-3 font-mono text-[10px]">
                    <div className="flex items-baseline gap-2">
                      <span className="text-zinc-600">Sent</span>
                      <span className="tnum text-zinc-200">
                        {trend.reduce((a, d) => a + d.sent, 0)}
                      </span>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-zinc-600">Replied</span>
                      <span className="tnum text-signal">
                        {trend.reduce((a, d) => a + d.replied, 0)}
                      </span>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-zinc-600">Possible opens</span>
                      <span className="tnum text-warn">
                        {trend.reduce((a, d) => a + d.possibleOpens, 0)}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </Panel>
          </div>

          {/* Bounce warning — real bounce rate (bounced ÷ sent), 3% threshold */}
          {f.sent > 0 && f.bounceRate > (data?.bounce.threshold ?? 3) && (
            <div className="mt-6 flex items-center gap-3 border border-danger/30 bg-danger/5 px-5 py-4">
              <AlertCircle className="h-5 w-5 shrink-0 text-danger" />
              <div>
                <div className="font-display text-sm font-semibold text-white">
                  Bounce rate is above 3%
                </div>
                <div className="mt-1 font-mono text-[10px] text-zinc-400">
                  {f.bounced} of {f.sent} emails bounced ({f.bounceRate.toFixed(1)}%). Bounced
                  addresses are auto-suppressed. High bounce rates damage sender reputation — check
                  lead quality or pause sending.
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
