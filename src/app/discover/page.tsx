"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  CheckCircle2,
  CircleAlert,
  Clock3,
  Compass,
  Eye,
  Filter,
  Gauge,
  Loader2,
  Play,
  Save,
  Search,
  Sparkles,
  Users,
  Video,
  Zap,
} from "lucide-react";
import { Btn, cx, Panel, PanelHeader, Toggle } from "@/components/ui";
import { formatNumber, timeAgo } from "@/lib/constants";

interface DiscoveryConfig {
  queries: string[];
  rotateSheetKeywords: boolean;
  keywordsPerCategory: number;
  maxLeads: number;
  resultsPerQuery: number;
  publishedWithinDays: number;
  order: "date" | "relevance" | "viewCount";
  minSubscribers: number;
  maxSubscribers: number;
  minVideoViews: number;
  maxVideoViews: number;
  minViewSubRatio: number;
  excludeShorts: boolean;
  countries: string[];
  excludeCountries: string[];
  regionCode: string;
  relevanceLanguage: string;
  uniqueChannels: boolean;
  scheduleEnabled: boolean;
}

interface RunRow {
  id: number;
  trigger: string;
  status: string;
  queries: string;
  searchCalls: number;
  videosScanned: number;
  channelsScanned: number;
  qualified: number;
  imported: number;
  duplicates: number;
  shortsRejected: number;
  filtersRejected: number;
  error: string | null;
  sample: string | null;
  createdAt: string;
  completedAt: string | null;
}

interface Sample {
  leadId: number;
  channelName: string;
  channelUrl: string;
  subscribers: number | null;
  videoTitle: string;
  videoUrl: string;
  videoViews: number;
  country: string | null;
  query: string;
  emailFound: boolean;
}

interface RunResult {
  runId: number;
  status: string;
  searchCalls: number;
  videosScanned: number;
  channelsScanned: number;
  qualified: number;
  imported: number;
  duplicates: number;
  shortsRejected: number;
  filtersRejected: number;
  sample: Sample[];
  error?: string;
}

const EMPTY: DiscoveryConfig = {
  queries: [],
  rotateSheetKeywords: false,
  keywordsPerCategory: 2,
  maxLeads: 50,
  resultsPerQuery: 50,
  publishedWithinDays: 45,
  order: "relevance",
  minSubscribers: 10000,
  maxSubscribers: 750000,
  minVideoViews: 1000,
  maxVideoViews: 0,
  minViewSubRatio: 0.005,
  excludeShorts: true,
  countries: [],
  excludeCountries: [],
  regionCode: "",
  relevanceLanguage: "en",
  uniqueChannels: true,
  scheduleEnabled: false,
};

function NumField({
  label,
  value,
  onChange,
  hint,
  step,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
  hint?: string;
  step?: number;
}) {
  return (
    <div>
      <div className="mb-1 font-mono text-[9px] uppercase tracking-[0.2em] text-zinc-600">
        {label}
      </div>
      <input
        type="number"
        value={value}
        step={step}
        min={0}
        onChange={(e) => onChange(Number(e.target.value) || 0)}
        className="w-full border border-white/[0.09] bg-void px-3 py-2 font-mono text-[12px] text-zinc-200"
      />
      {hint && <div className="mt-1 font-mono text-[9px] text-zinc-700">{hint}</div>}
    </div>
  );
}

function RunMetric({ label, value }: { label: string; value: number }) {
  return (
    <div className="glass-2 px-3 py-2.5 text-center">
      <div className="tnum font-display text-xl font-bold text-white">{value}</div>
      <div className="mt-0.5 font-mono text-[8px] uppercase tracking-[0.16em] text-zinc-600">
        {label}
      </div>
    </div>
  );
}

export default function DiscoverPage() {
  const [config, setConfig] = useState<DiscoveryConfig>(EMPTY);
  const [queryText, setQueryText] = useState("");
  const [countryText, setCountryText] = useState("");
  const [excludeCountryText, setExcludeCountryText] = useState("");
  const [runs, setRuns] = useState<RunRow[]>([]);
  const [result, setResult] = useState<RunResult | null>(null);
  const [busy, setBusy] = useState<"save" | "run" | "write" | null>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/discovery");
      const data = await res.json();
      if (data.config) {
        setConfig(data.config);
        setQueryText((v) => v || data.config.queries.join("\n"));
        setCountryText((v) => v || data.config.countries.join(", "));
        setExcludeCountryText((v) => v || data.config.excludeCountries?.join(", ") || "");
      }
      setRuns(data.runs ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const effective = useMemo<DiscoveryConfig>(
    () => ({
      ...config,
      queries: queryText
        .split(/\r?\n/)
        .map((x) => x.trim())
        .filter(Boolean),
      countries: countryText
        .split(/[ ,;]+/)
        .map((x) => x.trim().toUpperCase())
        .filter(Boolean),
      excludeCountries: excludeCountryText
        .split(/[ ,;]+/)
        .map((x) => x.trim().toUpperCase())
        .filter(Boolean),
    }),
    [config, queryText, countryText, excludeCountryText]
  );

  const activeQueryCount = config.rotateSheetKeywords
    ? config.keywordsPerCategory * 2
    : effective.queries.length;
  const canRunDiscovery = activeQueryCount > 0;
  const estimatedSearchCalls =
    activeQueryCount * Math.ceil(effective.resultsPerQuery / 50);
  const estimatedCandidates = activeQueryCount * effective.resultsPerQuery;

  const save = async () => {
    setBusy("save");
    setMessage(null);
    try {
      const res = await fetch("/api/discovery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "save", config: effective }),
      });
      const data = await res.json();
      setMessage({
        ok: Boolean(data.ok),
        text: data.ok ? "Discovery criteria saved." : data.error ?? "Save failed",
      });
      if (data.config) setConfig(data.config);
    } finally {
      setBusy(null);
    }
  };

  const run = async (processAfter: boolean) => {
    setBusy(processAfter ? "write" : "run");
    setMessage(null);
    setResult(null);
    try {
      const res = await fetch("/api/discovery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "run", config: effective, processAfter }),
      });
      const data = await res.json();
      if (!data.ok) {
        setMessage({ ok: false, text: data.error ?? data.result?.error ?? "Discovery failed" });
      } else {
        setResult(data.result);
        setMessage({
          ok: true,
          text:
            `${data.result.imported} new leads created.` +
            (processAfter
              ? " Research and batched Gemini copy are continuing in the background."
              : " They are queued for research."),
        });
      }
      await load();
    } catch {
      setMessage({ ok: false, text: "Network error while running discovery." });
    } finally {
      setBusy(null);
    }
  };

  const set = <K extends keyof DiscoveryConfig>(key: K, value: DiscoveryConfig[K]) =>
    setConfig((c) => ({ ...c, [key]: value }));

  return (
    <div className="app-page px-6 py-8 lg:px-10 lg:py-9">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.07] pb-5">
        <div>
          <div className="font-mono text-[10px] tracking-[0.35em] text-zinc-600">
            REELITY / NATIVE LEAD GEN
          </div>
          <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-white">
            YouTube Discovery
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Btn loading={busy === "save"} disabled={Boolean(busy)} onClick={save}>
            <Save className="h-3.5 w-3.5" /> Save criteria
          </Btn>
          <Btn
            variant="ghost"
            loading={busy === "run"}
            disabled={Boolean(busy) || !canRunDiscovery}
            onClick={() => run(false)}
          >
            <Search className="h-3.5 w-3.5" /> Discover &amp; queue
          </Btn>
          <Btn
            variant="accent"
            loading={busy === "write"}
            disabled={Boolean(busy) || !canRunDiscovery}
            onClick={() => run(true)}
          >
            <Sparkles className="h-3.5 w-3.5" /> Discover + write copies
          </Btn>
        </div>
      </div>

      {message && (
        <div
          className={cx(
            "animate-fade-up mt-4 flex items-start gap-2 border px-4 py-3 font-mono text-[11px]",
            message.ok
              ? "border-signal/40 bg-signal/5 text-signal"
              : "border-danger/40 bg-danger/5 text-danger"
          )}
        >
          {message.ok ? (
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          ) : (
            <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          )}
          {message.text}
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-5">
        {/* Query + run plan */}
        <div className="space-y-6 xl:col-span-2">
          <Panel>
            <PanelHeader title="01 · Search plan" right={<Compass className="h-3.5 w-3.5 text-accent" />} />
            <div className="p-4">
              <div className="font-mono text-[10px] leading-relaxed text-zinc-500">
                One niche or buyer-intent phrase per line. Use specific terms your ideal clients put
                in titles: roles, problems, offers, or business models.
              </div>
              <div className="mt-3 border border-white/[0.08] bg-void/60 p-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-[12px] font-medium text-zinc-200">Rotate keywords from Google Sheets</div>
                    <div className="mt-1 font-mono text-[9px] leading-relaxed text-zinc-600">
                      Reads the same connected spreadsheet's <span className="text-zinc-400">Keywords</span> tab: standard terms in A1, podcast terms in A2.
                    </div>
                  </div>
                  <Toggle
                    checked={config.rotateSheetKeywords}
                    onChange={(v) => set("rotateSheetKeywords", v)}
                  />
                </div>
                {config.rotateSheetKeywords && (
                  <div className="mt-3 grid grid-cols-[1fr_auto] items-end gap-3">
                    <NumField
                      label="Keywords from each category per run"
                      value={config.keywordsPerCategory}
                      onChange={(v) => set("keywordsPerCategory", v)}
                      hint="Cycles independently through standard and podcast lists"
                    />
                    <div className="pb-1 font-mono text-[9px] text-accent">{config.keywordsPerCategory * 2} searches/run</div>
                  </div>
                )}
                <div className="mt-2 font-mono text-[9px] leading-relaxed text-zinc-600">
                  Separate keywords in each cell with commas or new lines. The list advances on every run; the app never edits this tab.
                </div>
              </div>
              <textarea
                value={queryText}
                onChange={(e) => setQueryText(e.target.value)}
                disabled={config.rotateSheetKeywords}
                rows={config.rotateSheetKeywords ? 5 : 9}
                placeholder={"saas founder\nfinancial coach\nbusiness coach\nreal estate investor"}
                className={`mt-3 w-full resize-y border border-white/[0.09] bg-void px-3 py-2.5 font-mono text-[12px] leading-relaxed text-zinc-200 placeholder:text-zinc-700 ${config.rotateSheetKeywords ? "opacity-50" : ""}`}
              />

              <div className="mt-4 grid grid-cols-2 gap-3">
                <NumField
                  label="Results / query"
                  value={config.resultsPerQuery}
                  onChange={(v) => set("resultsPerQuery", v)}
                  hint="10–200 · 50 per API page"
                />
                <NumField
                  label="Max new leads"
                  value={config.maxLeads}
                  onChange={(v) => set("maxLeads", v)}
                  hint="after filters + dedupe"
                />
                <NumField
                  label="Published within days"
                  value={config.publishedWithinDays}
                  onChange={(v) => set("publishedWithinDays", v)}
                  hint="recency window"
                />
                <div>
                  <div className="mb-1 font-mono text-[9px] uppercase tracking-[0.2em] text-zinc-600">
                    Search order
                  </div>
                  <select
                    value={config.order}
                    onChange={(e) => set("order", e.target.value as DiscoveryConfig["order"])}
                    className="w-full border border-white/[0.09] bg-void px-3 py-2 font-mono text-[12px] text-zinc-200"
                  >
                    <option value="relevance">Relevance</option>
                    <option value="date">Newest first</option>
                    <option value="viewCount">Most viewed</option>
                  </select>
                </div>
              </div>

              <div className="mt-4 glass-2 p-3">
                <div className="flex items-center justify-between font-mono text-[10px]">
                  <span className="flex items-center gap-2 text-zinc-400">
                    <Gauge className="h-3.5 w-3.5 text-accent" /> Estimated search budget
                  </span>
                  <span className={estimatedSearchCalls > 50 ? "text-danger" : "text-signal"}>
                    {estimatedSearchCalls} / 100 daily search calls
                  </span>
                </div>
                <div className="mt-2 h-1.5 bg-void">
                  <div
                    className={cx("h-full", estimatedSearchCalls > 50 ? "bg-danger" : "bg-signal")}
                    style={{ width: `${Math.min(100, estimatedSearchCalls)}%` }}
                  />
                </div>
                <div className="mt-2 font-mono text-[9px] leading-relaxed text-zinc-600">
                  Up to {estimatedCandidates} videos searched. Current YouTube docs meter search in a
                  100-calls/day Search Queries bucket; video/channel batch reads are cheap 1-unit calls.
                </div>
              </div>
            </div>
          </Panel>

          <Panel>
            <PanelHeader title="03 · Automation" right={<Clock3 className="h-3.5 w-3.5 text-accent" />} />
            <div className="p-4">
              <div className="flex items-center justify-between gap-4 glass-2 px-4 py-3">
                <div>
                  <div className="text-[13px] font-medium text-zinc-200">
                    Include in daily automation
                  </div>
                  <div className="mt-1 font-mono text-[10px] leading-relaxed text-zinc-600">
                    At the scheduled time: discover → research → write copy. Never sends.
                  </div>
                </div>
                <Toggle
                  checked={config.scheduleEnabled}
                  onChange={(v) => set("scheduleEnabled", v)}
                />
              </div>
              <div className="mt-3 font-mono text-[10px] leading-relaxed text-zinc-600">
                Uses the time configured under <Link href="/source" className="text-accent hover:text-white">Sheet &amp; Schedule</Link>.
                Discovery criteria are saved independently. Run history prevents no duplicates; database
                dedupe rejects channels and videos already known.
              </div>
            </div>
          </Panel>
        </div>

        {/* ICP filters */}
        <div className="space-y-6 xl:col-span-3">
          <Panel>
            <PanelHeader title="02 · Qualification filters" right={<Filter className="h-3.5 w-3.5 text-accent" />} />
            <div className="p-4">
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                <NumField
                  label="Min subscribers"
                  value={config.minSubscribers}
                  onChange={(v) => set("minSubscribers", v)}
                />
                <NumField
                  label="Max subscribers"
                  value={config.maxSubscribers}
                  onChange={(v) => set("maxSubscribers", v)}
                  hint="0 = no maximum"
                />
                <NumField
                  label="Min video views"
                  value={config.minVideoViews}
                  onChange={(v) => set("minVideoViews", v)}
                />
                <NumField
                  label="Max video views"
                  value={config.maxVideoViews}
                  onChange={(v) => set("maxVideoViews", v)}
                  hint="0 = no maximum"
                />
                <NumField
                  label="Min view / sub ratio"
                  value={config.minViewSubRatio}
                  step={0.001}
                  onChange={(v) => set("minViewSubRatio", v)}
                  hint="0.005 = 0.5%"
                />
                <div>
                  <div className="mb-1 font-mono text-[9px] uppercase tracking-[0.2em] text-zinc-600">
                    Allowed countries
                  </div>
                  <input
                    value={countryText}
                    onChange={(e) => setCountryText(e.target.value)}
                    placeholder="US, GB, CA, AU"
                    className="w-full border border-white/[0.09] bg-void px-3 py-2 font-mono text-[12px] uppercase text-zinc-200 placeholder:text-zinc-700"
                  />
                  <div className="mt-1 font-mono text-[9px] text-zinc-700">blank = any / unknown allowed</div>
                </div>
                <div>
                  <div className="mb-1 font-mono text-[9px] uppercase tracking-[0.2em] text-zinc-600">
                    Exclude leads from these countries
                  </div>
                  <input
                    value={excludeCountryText}
                    onChange={(e) => setExcludeCountryText(e.target.value)}
                    placeholder="IN, PK, BD"
                    className="w-full border border-white/[0.09] bg-void px-3 py-2 font-mono text-[12px] uppercase text-zinc-200 placeholder:text-zinc-700"
                  />
                  <div className="mt-1 font-mono text-[9px] text-zinc-700">applies to Discovery and video/channel URL imports</div>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-2 md:grid-cols-2">
                <div className="flex items-center justify-between glass-2 px-4 py-3">
                  <div>
                    <div className="text-[12px] font-medium text-zinc-200">Exclude YouTube Shorts</div>
                    <div className="mt-0.5 font-mono text-[9px] text-zinc-600">recommended · format-aware detection</div>
                  </div>
                  <Toggle checked={config.excludeShorts} onChange={(v) => set("excludeShorts", v)} />
                </div>
                <div className="flex items-center justify-between glass-2 px-4 py-3">
                  <div>
                    <div className="text-[12px] font-medium text-zinc-200">One lead per channel</div>
                    <div className="mt-0.5 font-mono text-[9px] text-zinc-600">always enforced across all import sources</div>
                  </div>
                  <Toggle checked={config.uniqueChannels} disabled onChange={() => {}} />
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div>
                  <div className="mb-1 font-mono text-[9px] uppercase tracking-[0.2em] text-zinc-600">
                    Search region bias
                  </div>
                  <input
                    value={config.regionCode}
                    maxLength={2}
                    onChange={(e) => set("regionCode", e.target.value.toUpperCase())}
                    placeholder="US (optional)"
                    className="w-full border border-white/[0.09] bg-void px-3 py-2 font-mono text-[12px] uppercase text-zinc-200 placeholder:text-zinc-700"
                  />
                </div>
                <div>
                  <div className="mb-1 font-mono text-[9px] uppercase tracking-[0.2em] text-zinc-600">
                    Relevance language
                  </div>
                  <input
                    value={config.relevanceLanguage}
                    onChange={(e) => set("relevanceLanguage", e.target.value)}
                    placeholder="en"
                    className="w-full border border-white/[0.09] bg-void px-3 py-2 font-mono text-[12px] text-zinc-200 placeholder:text-zinc-700"
                  />
                </div>
              </div>
            </div>
          </Panel>

          {/* Current result */}
          {result && (
            <Panel className="animate-fade-up">
              <PanelHeader
                title={`Run #${result.runId} · ${result.status}`}
                right={
                  <span className="font-mono text-[9px] uppercase tracking-[0.15em] text-signal">
                    {result.imported} new leads
                  </span>
                }
              />
              <div className="p-4">
                <div className="grid grid-cols-4 gap-2 md:grid-cols-8">
                  <RunMetric label="Search calls" value={result.searchCalls} />
                  <RunMetric label="Videos" value={result.videosScanned} />
                  <RunMetric label="Channels" value={result.channelsScanned} />
                  <RunMetric label="Qualified" value={result.qualified} />
                  <RunMetric label="Imported" value={result.imported} />
                  <RunMetric label="Duplicates" value={result.duplicates} />
                  <RunMetric label="Shorts cut" value={result.shortsRejected} />
                  <RunMetric label="Filter cut" value={result.filtersRejected} />
                </div>

                {result.sample.length > 0 && (
                  <div className="mt-4 max-h-[320px] overflow-y-auto rounded-xl border border-white/[0.08]">
                    {result.sample.map((s) => (
                      <Link
                        key={s.leadId}
                        href={`/leads/${s.leadId}`}
                        className="flex items-center gap-3 border-b border-white/[0.055] px-3 py-2.5 transition-colors last:border-0 hover:bg-panel2"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-[12px] font-medium text-zinc-200">
                            {s.channelName}
                          </div>
                          <div className="mt-0.5 truncate font-mono text-[9px] text-zinc-600">
                            {s.videoTitle} · query: {s.query}
                          </div>
                        </div>
                        <div className="tnum shrink-0 text-right font-mono text-[9px] text-zinc-500">
                          {formatNumber(s.subscribers)} subs
                          <br />
                          <span className="text-zinc-300">{formatNumber(s.videoViews)} views</span>
                        </div>
                        {s.emailFound && (
                          <span className="border border-signal/30 px-1.5 py-0.5 font-mono text-[8px] text-signal">EMAIL</span>
                        )}
                        <ArrowUpRight className="h-3.5 w-3.5 text-zinc-700" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </Panel>
          )}
        </div>
      </div>

      {/* History */}
      <Panel className="mt-6">
        <PanelHeader title="Discovery run history" />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] border-collapse">
            <thead>
              <tr className="border-b border-white/[0.07] text-left font-mono text-[9px] uppercase tracking-[0.18em] text-zinc-600">
                <th className="px-4 py-2.5">Run</th>
                <th className="px-3 py-2.5">Queries</th>
                <th className="px-3 py-2.5">Scanned</th>
                <th className="px-3 py-2.5">Qualified</th>
                <th className="px-3 py-2.5">Imported</th>
                <th className="px-3 py-2.5">Rejected</th>
                <th className="px-3 py-2.5">Search calls</th>
                <th className="px-3 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody>
              {runs.map((r) => (
                <tr key={r.id} className="border-b border-white/[0.055] text-[11px] last:border-0">
                  <td className="px-4 py-3 font-mono text-zinc-500">
                    #{r.id} · {timeAgo(r.createdAt)}
                  </td>
                  <td className="max-w-[260px] px-3 py-3">
                    <div className="truncate font-mono text-zinc-400" title={r.queries}>
                      {r.queries.replace(/\n/g, " · ")}
                    </div>
                  </td>
                  <td className="tnum px-3 py-3 font-mono text-zinc-400">{r.videosScanned}</td>
                  <td className="tnum px-3 py-3 font-mono text-zinc-300">{r.qualified}</td>
                  <td className="tnum px-3 py-3 font-mono text-signal">{r.imported}</td>
                  <td className="tnum px-3 py-3 font-mono text-zinc-500">
                    {r.shortsRejected + r.filtersRejected + r.duplicates}
                  </td>
                  <td className="tnum px-3 py-3 font-mono text-zinc-400">{r.searchCalls}</td>
                  <td className="px-3 py-3">
                    <span
                      className={cx(
                        "border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em]",
                        r.status === "completed"
                          ? "border-signal/30 bg-signal/5 text-signal"
                          : r.status === "running"
                            ? "border-accent/30 bg-accent/5 text-accent"
                            : "border-danger/30 bg-danger/5 text-danger"
                      )}
                    >
                      {r.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && runs.length === 0 && (
            <div className="flex flex-col items-center py-12 text-center">
              <Eye className="h-7 w-7 text-zinc-700" />
              <div className="mt-3 text-[13px] text-zinc-400">No discovery runs yet.</div>
              <div className="mt-1 font-mono text-[10px] text-zinc-600">
                Add queries, tune the ICP, then run discovery.
              </div>
            </div>
          )}
        </div>
      </Panel>

      {loading && (
        <div className="mt-6 flex items-center gap-2 font-mono text-[10px] text-zinc-600">
          <Loader2 className="h-3.5 w-3.5 animate-spin" /> Loading discovery criteria…
        </div>
      )}
    </div>
  );
}
