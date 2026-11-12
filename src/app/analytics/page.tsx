"use client";

import { useEffect, useState } from "react";
import {
  MousePointer2,
  Mail,
  MessageSquare,
  AlertCircle,
  Target,
  TrendingUp,
  TrendingDown,
  Users,
  Send,
  Eye,
  Zap,
} from "lucide-react";
import { Panel, PanelHeader, cx } from "@/components/ui";

interface Funnel {
  sent: number;
  opened: number;
  clicked: number;
  replied: number;
  bounced: number;
  openRate: number;
  clickRate: number;
  replyRate: number;
}

interface NicheStat {
  niche: string | null;
  sent: number;
  replied: number;
}

interface VariantStat {
  variant: string | null;
  sent: number;
  replied: number;
}

interface DayRow {
  day: string;
  sent: number | string;
  replied: number | string;
}

interface AnalyticsData {
  funnel: Funnel;
  niches: NicheStat[];
  variants: VariantStat[];
  dailyTrend: DayRow[];
}

function KpiCard({
  label,
  value,
  rate,
  icon,
  sub,
  accent,
}: {
  label: string;
  value: number;
  rate?: number;
  icon: React.ReactNode;
  sub?: string;
  accent?: boolean;
}) {
  return (
    <div className="border border-line bg-panel p-5">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[9px] uppercase tracking-[0.28em] text-zinc-500">
          {label}
        </span>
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
              rate > 5
                ? "text-signal"
                : rate > 0
                  ? "text-zinc-300"
                  : "text-zinc-600"
            )}
          >
            {rate.toFixed(1)}%
          </span>
        )}
      </div>
      {sub && (
        <div className="mt-2 font-mono text-[10px] text-zinc-600">{sub}</div>
      )}
    </div>
  );
}

function HBar({
  label,
  value,
  max,
  color,
  sub,
}: {
  label: string;
  value: number;
  max: number;
  color: string;
  sub?: string;
}) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div className="py-2">
      <div className="flex items-center justify-between font-mono text-[10px]">
        <span className="text-zinc-300">{label}</span>
        <span className="tnum text-zinc-400">
          {value} {sub && <span className="text-zinc-600">· {sub}</span>}
        </span>
      </div>
      <div className="mt-1.5 h-[6px] bg-panel3">
        <div
          className="h-full transition-all duration-500"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
    </div>
  );
}

function FunnelBar({ label, value, total, color }: { label: string; value: number; total: number; color: string }) {
  const pct = total > 0 ? (value / total) * 100 : 0;
  return (
    <div className="flex-1 text-center">
      <div className="tnum font-display text-xl font-bold text-white">{value}</div>
      <div className="mt-1 font-mono text-[9px] uppercase tracking-[0.15em] text-zinc-500">
        {label}
      </div>
      <div className="mx-auto mt-2 h-[60px] w-[60px]" style={{ position: "relative" }}>
        <div
          className="absolute bottom-0 left-0 right-0 transition-all duration-700"
          style={{
            height: `${Math.max(8, pct)}%`,
            background: color,
            borderRadius: "var(--radius, 0)",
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
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [range, setRange] = useState("30d");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/analytics?range=${range}`)
      .then((r) => r.json())
      .then((d) => {
        setData(d.error ? null : d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [range]);

  const f = data?.funnel ?? { sent: 0, opened: 0, clicked: 0, replied: 0, bounced: 0, openRate: 0, clickRate: 0, replyRate: 0 };
  const maxNiche = Math.max(1, ...((data?.niches ?? []).map((n) => n.sent)));

  return (
    <div className="px-6 py-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
        <div>
          <div className="font-mono text-[10px] tracking-[0.35em] text-zinc-600">
            REELITY / ANALYTICS
          </div>
          <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-white">
            KPI Dashboard
          </h1>
        </div>
        <div className="flex items-center gap-2">
          {["24h", "7d", "30d"].map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={cx(
                "cursor-pointer border px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors",
                range === r
                  ? "border-[var(--color-accent)] bg-[var(--color-accent)]/10 text-[var(--color-accent)]"
                  : "border-line text-zinc-500 hover:text-zinc-300"
              )}
              style={{ borderRadius: "var(--radius)" }}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {loading && (
        <div className="mt-8 text-center font-mono text-[11px] text-zinc-600">Loading metrics…</div>
      )}

      {!loading && (
        <>
          {/* KPI Cards */}
          <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
            <KpiCard label="Sent" value={f.sent} icon={<Send className="h-4 w-4" />} sub={`in the last ${range}`} />
            <KpiCard label="Opened" value={f.opened} rate={f.openRate} icon={<Eye className="h-4 w-4" />} sub="unique, non-proxy" />
            <KpiCard label="Clicked" value={f.clicked} rate={f.clickRate} icon={<MousePointer2 className="h-4 w-4" />} sub="of opened" />
            <KpiCard label="Replied" value={f.replied} rate={f.replyRate} icon={<MessageSquare className="h-4 w-4" />} accent sub="of sent — primary KPI" />
            <KpiCard label="Bounced" value={f.bounced} icon={<AlertCircle className="h-4 w-4" />} sub={f.sent > 0 && f.bounced / f.sent > 0.03 ? "⚠ above 3%" : "healthy"} />
            <KpiCard
              label="Conversion"
              value={f.sent > 0 ? Math.round((f.replied / f.sent) * 1000) / 10 : 0}
              icon={<Zap className="h-4 w-4" />}
              accent
              sub="reply rate %"
            />
          </div>

          {/* Visual Funnel */}
          <Panel className="mt-6">
            <PanelHeader title="Conversion funnel" />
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
            {/* By Niche */}
            <Panel>
              <PanelHeader
                title="Performance by niche"
                right={<Users className="h-3.5 w-3.5 text-zinc-600" />}
              />
              <div className="p-4">
                {(data?.niches ?? []).length === 0 && (
                  <div className="py-6 text-center font-mono text-[10px] text-zinc-600">
                    No niche data yet — run the pipeline to auto-tag leads.
                  </div>
                )}
                {(data?.niches ?? []).map((n) => (
                  <HBar
                    key={n.niche ?? "unknown"}
                    label={n.niche ?? "Unknown"}
                    value={n.sent}
                    max={maxNiche}
                    color="var(--color-accent)"
                    sub={n.replied > 0 ? `${n.replied} replied (${((n.replied / n.sent) * 100).toFixed(0)}%)` : "0 replies"}
                  />
                ))}
              </div>
            </Panel>

            {/* A/B Variants */}
            <Panel>
              <PanelHeader
                title="A/B variant performance"
                right={<Target className="h-3.5 w-3.5 text-zinc-600" />}
              />
              <div className="p-4">
                {(data?.variants ?? []).length === 0 && (
                  <div className="py-6 text-center font-mono text-[10px] text-zinc-600">
                    No A/B test data yet — assign variant IDs to leads to start testing.
                  </div>
                )}
                {(data?.variants ?? []).map((v) => {
                  const rate = v.sent > 0 ? ((v.replied / v.sent) * 100).toFixed(1) : "0";
                  return (
                    <div
                      key={v.variant ?? "none"}
                      className="flex items-center justify-between border-b border-line/60 py-3 last:border-0"
                    >
                      <div>
                        <span className="border border-line bg-panel2 px-2 py-0.5 font-mono text-[10px] text-zinc-200">
                          Variant {v.variant ?? "—"}
                        </span>
                      </div>
                      <div className="tnum text-right font-mono text-[11px]">
                        <span className="text-zinc-300">{v.sent} sent</span>
                        <span className="mx-2 text-zinc-700">·</span>
                        <span className="text-signal">{v.replied} replied</span>
                        <span className="mx-2 text-zinc-700">·</span>
                        <span className="font-semibold text-white">{rate}%</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Panel>

            {/* Daily Trend */}
            <Panel className="xl:col-span-2">
              <PanelHeader
                title="Daily sending trend"
                right={<TrendingUp className="h-3.5 w-3.5 text-zinc-600" />}
              />
              <div className="p-4">
                {(data?.dailyTrend ?? []).length === 0 && (
                  <div className="py-6 text-center font-mono text-[10px] text-zinc-600">
                    No sending data yet.
                  </div>
                )}
                <div className="flex items-end gap-[2px]" style={{ height: "120px" }}>
                  {(data?.dailyTrend ?? []).map((d) => {
                    const sent = Number(d.sent) || 0;
                    const replied = Number(d.replied) || 0;
                    const maxDay = Math.max(1, ...((data?.dailyTrend ?? []).map((x) => Number(x.sent) || 0)));
                    const h = Math.max(2, (sent / maxDay) * 100);
                    const rh = sent > 0 ? Math.max(0, (replied / sent) * h) : 0;
                    return (
                      <div key={d.day} className="group relative flex-1" title={`${d.day}: ${sent} sent, ${replied} replied`}>
                        <div className="absolute bottom-0 left-0 right-0 bg-zinc-800 transition-all" style={{ height: `${h}%`, borderRadius: "var(--radius)" }} />
                        <div className="absolute bottom-0 left-0 right-0 transition-all" style={{ height: `${rh}%`, background: "var(--color-accent)", borderRadius: "var(--radius)" }} />
                      </div>
                    );
                  })}
                </div>
                {(data?.dailyTrend ?? []).length > 0 && (
                  <div className="mt-2 flex justify-between font-mono text-[8px] text-zinc-700">
                    <span>{(data?.dailyTrend ?? [])[0]?.day}</span>
                    <span className="flex items-center gap-3">
                      <span className="flex items-center gap-1"><span className="inline-block h-1.5 w-1.5 bg-zinc-800" /> sent</span>
                      <span className="flex items-center gap-1"><span className="inline-block h-1.5 w-1.5" style={{ background: "var(--color-accent)" }} /> replied</span>
                    </span>
                    <span>{(data?.dailyTrend ?? [])[(data?.dailyTrend ?? []).length - 1]?.day}</span>
                  </div>
                )}
              </div>
            </Panel>
          </div>

          {/* Bounce warning */}
          {f.bounced > 0 && f.sent > 0 && f.bounced / f.sent > 0.03 && (
            <div className="mt-6 flex items-center gap-3 border border-danger/30 bg-danger/5 px-5 py-4">
              <AlertCircle className="h-5 w-5 shrink-0 text-danger" />
              <div>
                <div className="font-display text-sm font-semibold text-white">
                  Bounce rate is above 3%
                </div>
                <div className="mt-1 font-mono text-[10px] text-zinc-400">
                  {f.bounced} of {f.sent} emails bounced ({((f.bounced / f.sent) * 100).toFixed(1)}%).
                  High bounce rates damage sender reputation. Check lead quality or pause sending.
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
