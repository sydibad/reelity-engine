"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  MousePointer2,
  MessageSquare,
  AlertCircle,
  Users,
  Eye,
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
    <div className="rounded-xl border border-white/[0.08] bg-[linear-gradient(145deg,#1b1c1f,#151618)] p-4" title={hint}>
      <div className="flex items-center justify-between">
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400">{label}</span>
        <span className={accent ? "text-[var(--color-accent)]" : "text-zinc-500"}>{icon}</span>
      </div>
      <div className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <span
          className={cx(
            "tnum font-display text-[30px] font-semibold leading-none tracking-tight",
            accent ? "text-[var(--color-accent)]" : "text-zinc-100"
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
            height: `${pct === 0 ? 0 : Math.max(8, pct)}%`,
            background: `linear-gradient(180deg, ${color}, color-mix(in srgb, ${color} 62%, #17191b))`,
            borderRadius: "8px 8px 3px 3px",
            boxShadow: "none",
          }}
        />
      </div>
      <div className="mt-1 font-mono text-[10px] font-semibold" style={{ color }}>
        {pct.toFixed(1)}%
      </div>
    </div>
  );
}

function TrendPanel({ trend }: { trend: DayRow[] }) {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [tooltipIndex, setTooltipIndex] = useState<number | null>(null);
  const [tooltipVisible, setTooltipVisible] = useState(false);
  useEffect(() => {
    if (hoverIndex !== null) {
      setTooltipIndex(hoverIndex);
      setTooltipVisible(true);
      return;
    }
    setTooltipVisible(false);
    const timeout = window.setTimeout(() => setTooltipIndex(null), 160);
    return () => window.clearTimeout(timeout);
  }, [hoverIndex]);
  const totals = trend.reduce(
    (sum, day) => ({ sent: sum.sent + day.sent, replied: sum.replied + day.replied, possibleOpens: sum.possibleOpens + day.possibleOpens }),
    { sent: 0, replied: 0, possibleOpens: 0 }
  );
  const W = 900, H = 280, left = 48, right = 18, top = 18, bottom = 34;
  const plotW = W - left - right, plotH = H - top - bottom;
  const ceiling = Math.max(1, ...trend.map((day) => day.sent));
  const x = (i: number) => left + (trend.length < 2 ? plotW / 2 : (i / (trend.length - 1)) * plotW);
  const y = (value: number) => top + plotH - (value / ceiling) * plotH;
  const points = (key: "sent" | "opened" | "replied") => trend.map((day, i) => ({ x: x(i), y: y(day[key]) }));
  const linePath = (values: { x: number; y: number }[]) => values.reduce(
    (path, point, i) => i === 0
      ? `M ${point.x} ${point.y}`
      : `${path} C ${values[i - 1].x + (point.x - values[i - 1].x) / 3} ${values[i - 1].y}, ${point.x - (point.x - values[i - 1].x) / 3} ${point.y}, ${point.x} ${point.y}`,
    ""
  );
  const sent = points("sent"), opens = points("opened"), replies = points("replied");
  const sentPath = linePath(sent), openPath = linePath(opens), replyPath = linePath(replies);
  const sentArea = trend.length ? `${sentPath} L ${x(trend.length - 1)} ${top + plotH} L ${x(0)} ${top + plotH} Z` : "";
  const ticks = [...new Set([0, 1, 2, 3].map((i) => Math.round((ceiling * i) / 3)))];
  const dateTicks = [...new Set([0, Math.floor((trend.length - 1) / 2), trend.length - 1])];
  const hoverDay = tooltipIndex === null ? null : trend[tooltipIndex];
  const moveChartPointer = (event: React.MouseEvent<SVGSVGElement>) => {
    if (trend.length < 2) {
      setHoverIndex(trend.length ? 0 : null);
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const scale = Math.min(rect.width / W, rect.height / H);
    const offsetX = (rect.width - W * scale) / 2;
    const viewX = (event.clientX - rect.left - offsetX) / scale;
    const progress = Math.max(0, Math.min(1, (viewX - left) / plotW));
    setHoverIndex(Math.round(progress * (trend.length - 1)));
  };

  return (
    <section className="analytics-trend-panel glass mt-5 overflow-hidden rounded-2xl border border-white/[0.09]">
      <div className="relative z-10 flex flex-wrap items-start justify-between gap-5 border-b border-white/[0.07] px-5 py-5 sm:px-7">
        <div className="min-w-48">
          <h2 className="text-xl font-semibold leading-tight tracking-tight text-zinc-100 sm:text-[22px]">Outreach over time</h2>
          <p className="mt-1.5 text-sm text-zinc-500">Daily sending activity and genuine responses</p>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-3">
          {[
            { label: "Sent", value: totals.sent, tone: "text-zinc-100" },
            { label: "Genuine replies", value: totals.replied, tone: "text-emerald-200" },
            { label: "Possible opens", value: totals.possibleOpens, tone: "text-zinc-400" },
          ].map((item) => (
            <div key={item.label} className="min-w-20">
              <div className="text-[10px] text-zinc-500">{item.label}</div>
              <div className={`tnum mt-1 text-lg font-medium tracking-tight ${item.tone}`}>{item.value}</div>
            </div>
          ))}
        </div>
      </div>
      <div className="relative z-10 px-4 pb-4 pt-3 sm:px-7 sm:pb-5">
        {trend.length === 0 ? (
          <div className="grid h-56 place-items-center text-sm text-zinc-500">No sending data in this range.</div>
        ) : (
          <>
            <div className="mb-1">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-zinc-400">
                <span className="flex items-center gap-2"><i className="h-2 w-2 rounded-full bg-zinc-200" /> Sent</span>
                <span className="flex items-center gap-2"><i className="h-2 w-2 rounded-full bg-blue-400" /> Unique opens</span>
                <span className="flex items-center gap-2"><i className="h-2 w-2 rounded-full bg-emerald-300" /> Genuine replies</span>
                {!hoverDay && <span className="ml-auto text-[11px] text-zinc-600">Hover the chart for daily details</span>}
              </div>
              <div className={`analytics-metric-slot ${hoverDay ? "is-visible" : ""}`}>
                <div className="analytics-metric-slot-inner">
                  {hoverDay && (
                    <div className="flex justify-center py-2">
                      <span className={`inline-flex w-fit max-w-full flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-md border border-white/[0.08] bg-black/30 px-3 py-1.5 text-[11px] text-zinc-300 ${tooltipVisible ? "metric-hover-enter" : "metric-hover-exit"}`} aria-live="polite">
                        <b className="font-medium text-white">{new Date(`${hoverDay.day}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</b>
                        <span><i className="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-zinc-200" />{hoverDay.sent} sent</span>
                        <span><i className="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-blue-400" />{hoverDay.opened} opens</span>
                        <span><i className="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-emerald-300" />{hoverDay.replied} replies</span>
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
            <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Interactive daily chart of email sends, unique opens and genuine replies" className="analytics-trend-chart h-[230px] w-full cursor-crosshair sm:h-[280px]" onMouseMove={moveChartPointer} onMouseLeave={() => setHoverIndex(null)}>
              <defs>
                <linearGradient id="outreach-sent-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#d1d5db" stopOpacity=".16"/><stop offset="100%" stopColor="#d1d5db" stopOpacity="0"/></linearGradient>
                <linearGradient id="outreach-reply-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#6ee7b7" stopOpacity=".11"/><stop offset="100%" stopColor="#6ee7b7" stopOpacity="0"/></linearGradient>
                <filter id="outreach-soft-glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.5" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
              </defs>
              {ticks.map((tick, i) => <g key={i}><line x1={left} x2={W-right} y1={y(tick)} y2={y(tick)} stroke="#ffffff" strokeOpacity=".08" strokeDasharray="3 7"/><text x={left-10} y={y(tick)+4} textAnchor="end" fill="#858990" fontSize="11">{tick}</text></g>)}
              <path className="analytics-area-fill" d={sentArea} fill="url(#outreach-sent-fill)" />
              {replies.length > 1 && <path className="analytics-area-fill analytics-area-fill-delayed" d={`${replyPath} L ${x(trend.length - 1)} ${top + plotH} L ${x(0)} ${top + plotH} Z`} fill="url(#outreach-reply-fill)" />}
              <path className="analytics-series-line analytics-series-line-sent" pathLength={1} d={sentPath} fill="none" stroke="#d1d5db" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" filter="url(#outreach-soft-glow)" vectorEffect="non-scaling-stroke" />
              <path className="analytics-series-line analytics-series-line-open" pathLength={1} d={openPath} fill="none" stroke="#60a5fa" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" filter="url(#outreach-soft-glow)" vectorEffect="non-scaling-stroke" />
              <path className="analytics-series-line analytics-series-line-reply" pathLength={1} d={replyPath} fill="none" stroke="#6ee7b7" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" filter="url(#outreach-soft-glow)" vectorEffect="non-scaling-stroke" />
              {hoverIndex !== null && <line x1={x(hoverIndex)} x2={x(hoverIndex)} y1={top} y2={top + plotH} stroke="#e5e7eb" strokeOpacity=".22" strokeDasharray="3 5" />}
              {trend.map((day, i) => <circle key={day.day} cx={x(i)} cy={y(day.replied)} r={hoverIndex === i ? 5 : 3.5} fill="#17191b" stroke="#6ee7b7" strokeWidth={hoverIndex === i ? 2 : 1.5}><title>{day.day}: {day.sent} sent, {day.opened} opens, {day.replied} replies</title></circle>)}
              {hoverIndex !== null && <><circle cx={x(hoverIndex)} cy={y(trend[hoverIndex].sent)} r="4.5" fill="#17191b" stroke="#d1d5db" strokeWidth="2"/><circle cx={x(hoverIndex)} cy={y(trend[hoverIndex].opened)} r="4" fill="#17191b" stroke="#60a5fa" strokeWidth="2"/></>}
              {dateTicks.map((i) => <text key={i} x={x(i)} y={H-7} textAnchor={i === 0 ? "start" : i === trend.length-1 ? "end" : "middle"} fill="#858990" fontSize="11">{trend[i]?.day.slice(5)}</text>)}
            </svg>
          </>
        )}
      </div>
    </section>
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
          <h1 className="mt-0 font-display text-4xl font-bold tracking-tight text-white">
            Analytics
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

          {/* Main time-series chart leads the KPI story */}
          <TrendPanel trend={trend} />

          {/* Primary outcome and supporting rates */}
          <section className="mt-5 grid gap-3 xl:grid-cols-[1.15fr_1fr]">
            <div className="relative min-h-[220px] overflow-hidden rounded-2xl border border-white/[0.11] bg-[linear-gradient(135deg,#202226_0%,#1a1b1e_45%,#141516_100%)] p-6 sm:p-7">
              <div className="pointer-events-none absolute -right-6 -top-10 h-52 w-52 rounded-full bg-[radial-gradient(circle,rgba(205,211,219,0.10),rgba(205,211,219,0)_68%)]" />
              <svg aria-hidden="true" viewBox="0 0 300 190" className="pointer-events-none absolute -bottom-8 right-[18%] h-[58%] w-[36%] min-w-[175px] opacity-30">
                <defs><linearGradient id="mail-glass" x1="0" x2="1" y1="0" y2="1"><stop stopColor="#e5e7eb" stopOpacity=".16"/><stop offset="1" stopColor="#9ca3af" stopOpacity=".015"/></linearGradient></defs>
                <g transform="rotate(-9 170 100)">
                  <rect x="93" y="28" width="167" height="119" rx="13" fill="url(#mail-glass)" stroke="#d1d5db" strokeOpacity=".34" />
                  <path d="M96 42 176.5 101 257 42" fill="none" stroke="#e5e7eb" strokeOpacity=".42" strokeWidth="1.5" />
                  <path d="m96 143 54-45m107 45-54-45" fill="none" stroke="#e5e7eb" strokeOpacity=".2" strokeWidth="1.2" />
                  <rect x="111" y="53" width="52" height="5" rx="2.5" fill="#e5e7eb" fillOpacity=".28" />
                  <rect x="111" y="65" width="31" height="4" rx="2" fill="#e5e7eb" fillOpacity=".16" />
                </g>
                <g transform="translate(22 93) rotate(8 55 37)" opacity=".58">
                  <rect x="18" y="7" width="105" height="73" rx="9" fill="#cbd5e1" fillOpacity=".04" stroke="#e5e7eb" strokeOpacity=".28" />
                  <path d="m20 13 50 38 51-38" fill="none" stroke="#e5e7eb" strokeOpacity=".3" />
                </g>
              </svg>
              <div className="relative z-10 flex h-full flex-col justify-start gap-7 sm:flex-row sm:items-start">
                <div>
                  <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-400">
                    <MessageSquare className="h-3.5 w-3.5 text-emerald-300" /> Genuine replies
                  </div>
                  <div className="mt-4 flex items-baseline gap-3">
                    <span className="tnum font-display text-5xl font-semibold tracking-tight text-white">{f.replied}</span>
                    <span className="font-mono text-sm text-emerald-300">{f.replyRate.toFixed(1)}%</span>
                  </div>
                  <p className="mt-2 max-w-sm text-xs leading-relaxed text-zinc-400">Real responses from your outreach, excluding auto-replies and out-of-office messages.</p>
                </div>
                <div className="border-t border-white/[0.09] pt-4 sm:ml-auto sm:mt-10 sm:min-w-36 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
                  <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-500">Emails sent</div>
                  <div className="tnum mt-2 font-display text-3xl font-semibold text-zinc-100">{f.sent}</div>
                  <div className="mt-1 text-xs text-zinc-500">in selected period</div>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <KpiCard label="Opened" value={f.opened} rate={f.openRate} icon={<Eye className="h-4 w-4" />} sub="unique · of sends" hint="Counts only unique leads with a recorded open. Scanner/proxy hits are listed separately below." />
              <KpiCard label="Clicked" value={f.clicked} rate={f.clickRate} icon={<MousePointer2 className="h-4 w-4" />} sub="of sends" hint="Click rate is clicks ÷ sends, matching the funnel stages." />
              <KpiCard label="Bounced" value={f.bounced} rate={f.bounceRate} icon={<AlertCircle className="h-4 w-4" />} sub={f.sent > 0 ? f.bounceRate > (data?.bounce.threshold ?? 3) ? "Above threshold" : "Within healthy range" : "No sends yet"} />
              <KpiCard label="Unsubscribed" value={f.unsubscribed} rate={f.unsubscribeRate} icon={<ShieldAlert className="h-4 w-4" />} sub="suppressed from future sends" />
            </div>
          </section>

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
            <div className="analytics-funnel-flow flex items-end gap-1 p-6">
              <FunnelBar label="Sent" value={f.sent} total={f.sent} color="#aeb4bc" />
              <div className="pb-8 font-mono text-[10px] text-zinc-700">→</div>
              <FunnelBar label="Opened" value={f.opened} total={f.sent} color="#858b93" />
              <div className="pb-8 font-mono text-[10px] text-zinc-700">→</div>
              <FunnelBar label="Clicked" value={f.clicked} total={f.sent} color="#c6cbd1" />
              <div className="pb-8 font-mono text-[10px] text-zinc-700">→</div>
              <FunnelBar label="Replied" value={f.replied} total={f.sent} color="#6ee7b7" />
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
