"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  BadgeCheck,
  ExternalLink,
  Loader2,
  MailPlus,
  Plus,
  RefreshCw,
  Save,
  Send,
  ShieldAlert,
  Search,
  Sparkles,
  Tags,
  Trash2,
  X,
} from "lucide-react";
import { Btn, cx, Panel, PanelHeader, StatusPill, Toggle } from "@/components/ui";
import { tagChipStyle, type TagColorMap } from "@/lib/tag-colors";
import { formatDuration, formatNumber, timeAgo } from "@/lib/constants";
import { countryName } from "@/lib/countries";
import { analyzePodcast } from "@/lib/podcast";

interface LeadDetail {
  id: number;
  videoUrl: string;
  videoId: string | null;
  channelId: string | null;
  channelUrl: string | null;
  channelName: string | null;
  channelThumbnail: string | null;
  channelDescription: string | null;
  channelPublishedAt: string | null;
  channelCountry: string | null;
  subscribers: number | null;
  totalViews: number | null;
  videoCount: number | null;
  email: string | null;
  emailSource: string | null;
  avgViews: number | null;
  medianViews: number | null;
  recentAvgViews: number | null;
  uploadFrequency: number | null;
  trend: string | null;
  topVideoTitle: string | null;
  topVideoViews: number | null;
  performanceSummary: string | null;
  longformCount: number | null;
  shortsCount: number | null;
  shortsMedianViews: number | null;
  contentMix: string | null;
  sourceVideoTitle: string | null;
  sourceVideoViews: number | null;
  sourceBatch: string | null;
  aiQualified: boolean | null;
  aiOpportunity: string | null;
  aiReason: string | null;
  emailSubject: string | null;
  emailCopy: string | null;
  status: string;
  approved: boolean;
  podcastMode: boolean | null;
  podcastDetected: boolean | null;
  podcastRouteReason: string | null;
  error: string | null;
  gmailDraftId: string | null;
  sentAt: string | null;
  createdAt: string;
  variantId: string | null;
  tags: string | null;
  trackingToken: string | null;
  openedAt: string | null;
  clickedAt: string | null;
  repliedAt: string | null;
  bouncedAt: string | null;
  unsubscribedAt: string | null;
  replyType: string | null;
  bounceType: string | null;
  senderEmail: string | null;
  followupCount: number | null;
  lastFollowupAt: string | null;
}

interface VideoRow {
  id: number;
  videoId: string;
  title: string | null;
  url: string | null;
  publishedAt: string | null;
  views: number | null;
  likes: number | null;
  comments: number | null;
  durationSec: number | null;
  thumbnail: string | null;
  isShort: boolean;
}

function Metric({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="glass-2 px-3.5 py-3">
      <div className="font-mono text-[9px] uppercase tracking-[0.22em] text-zinc-600">{label}</div>
      <div className="tnum mt-1.5 font-display text-xl font-bold text-white">{value}</div>
      {hint && <div className="mt-1 truncate font-mono text-[9px] text-zinc-600" title={hint}>{hint}</div>}
    </div>
  );
}

export default function LeadDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [lead, setLead] = useState<LeadDetail | null>(null);
  const [videos, setVideos] = useState<VideoRow[]>([]);
  const [notFound, setNotFound] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [flash, setFlash] = useState<string | null>(null);

  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [copy, setCopy] = useState("");
  const [suppressed, setSuppressed] = useState(false);
  const [tags, setTags] = useState<string[]>([]);
  const [tagVocab, setTagVocab] = useState<string[]>([]);
  const [tagColors, setTagColors] = useState<TagColorMap>({});
  const [newTag, setNewTag] = useState("");
  const [hunterBusy, setHunterBusy] = useState(false);
  const [hunterResult, setHunterResult] = useState<{
    ok: boolean;
    /** "has_email" | "no_domain" | "no_results" — nothing was spent. */
    skipped?: string;
    message: string;
    candidates?: Array<{ email: string; confidence: number; position?: string; type?: string }>;
  } | null>(null);
  const [hunterConfigured, setHunterConfigured] = useState<boolean | null>(null);

  const load = useCallback(async () => {
    const res = await fetch(`/api/leads/${params.id}`);
    if (res.status === 404) {
      setNotFound(true);
      return;
    }
    const data = await res.json();
    setLead(data.lead);
    setVideos(data.videos ?? []);
    setEmail(data.lead?.email ?? "");
    setSubject(data.lead?.emailSubject ?? "");
    setCopy(data.lead?.emailCopy ?? "");
    setSuppressed(Boolean(data.suppressed));
    try {
      setTags(JSON.parse(data.lead?.tags ?? "[]"));
    } catch {
      setTags([]);
    }
  }, [params.id]);

  const loadTags = useCallback(async () => {
    const res = await fetch("/api/tags");
    const d = await res.json();
    setTagVocab(d.custom ?? []);
    setTagColors(d.colors ?? {});
  }, []);

  // Find an email with Hunter — manual only, spends exactly one credit.
  //
  // Nothing calls this except the button below. If the lead already has an
  // address the server refuses without spending anything, so a double-click is
  // harmless.
  const runHunter = async () => {
    if (!window.confirm(
      "Look this channel up with Hunter?\n\nThis spends 1 Hunter credit and only runs when you press it. Nothing happens automatically."
    )) {
      return;
    }
    setHunterBusy(true);
    setHunterResult(null);
    try {
      const res = await fetch("/api/hunter/find", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ leadId: Number(params.id) }),
      });
      const d = await res.json().catch(() => ({}));
      if (d.configured === false) {
        setHunterConfigured(false);
        setHunterResult({ ok: false, message: d.message ?? d.error ?? "Hunter is not configured." });
        return;
      }
      setHunterConfigured(true);
      if (d.error) {
        setHunterResult({ ok: false, message: d.error });
        return;
      }
      setHunterResult({
        ok: Boolean(d.ok),
        skipped: d.skipped,
        message: d.message ?? "Lookup finished.",
        candidates: d.candidates,
      });
      // A successful find saves the address onto the lead.
      if (d.ok) await load();
    } finally {
      setHunterBusy(false);
    }
  };

  // Navigating back must land on the pipeline at the exact scroll offset.
  const goBack = () => {
    router.push("/leads");
  };

  useEffect(() => {
    load();
    loadTags();
  }, [load, loadTags]);

  const note = (msg: string) => {
    setFlash(msg);
    setTimeout(() => setFlash(null), 3500);
  };

  const patch = async (body: Record<string, unknown>) => {
    const res = await fetch(`/api/leads/${params.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (data?.lead) setLead(data.lead);
    return data?.lead;
  };

  const runStage = async (stage: string, label: string) => {
    setBusy(label);
    try {
      const res = await fetch("/api/pipeline", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stage, leadIds: [lead?.id] }),
      });
      const data = await res.json();
      if (!res.ok) note(data.error ?? "Stage failed");
      else if (data.failed > 0) note(data.errors?.[0]?.message ?? "Stage failed");
      else note(`${label} complete`);
      await load();
    } finally {
      setBusy(null);
    }
  };

  const savePodcastMode = async (value: string) => {
    const podcastMode = value === "auto" ? null : value === "podcast";
    setBusy("Routing");
    try {
      const updated = await patch({ podcastMode });
      if (!updated) note("Could not save the routing preference.");
      else note(value === "auto" ? "Podcast routing reset to automatic detection." : `Routing set to ${value} mode.`);
    } catch (e) {
      note(e instanceof Error ? e.message : "Could not save the routing preference.");
    } finally {
      setBusy(null);
    }
  };

  if (notFound) {
    return (
      <div className="px-8 py-10">
        <button onClick={goBack} className="flex cursor-pointer items-center gap-2 font-mono text-[11px] text-zinc-500 hover:text-white">
          <ArrowLeft className="h-3.5 w-3.5" /> Back
        </button>
        <div className="mt-10 font-display text-xl text-zinc-400">Lead not found.</div>
      </div>
    );
  }

  if (!lead) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-5 w-5 animate-spin text-zinc-600" />
      </div>
    );
  }

  const autoRouting = analyzePodcast(lead.channelName ?? "", videos.map((video) => video.title ?? ""), {
    sourceBatch: lead.sourceBatch,
    channelDescription: lead.channelDescription,
    sourceVideoTitle: lead.sourceVideoTitle,
  });
  const autoPodcast = lead.podcastDetected ?? autoRouting.isPodcast;
  const effectivePodcast = lead.podcastMode ?? autoPodcast;
  const canDraft = lead.approved && lead.status === "ready" && Boolean(email);
  const canSend = lead.approved && ["ready", "drafted"].includes(lead.status) && Boolean(email);
  const wordCount = copy.trim() ? copy.trim().split(/\s+/).length : 0;

  return (
    <div className="app-page px-6 py-8 lg:px-10 lg:py-9">
      {/* header — sticky so Approve/Delete/Re-send stay reachable while scrolling */}
      <div className="lead-detail-toolbar sticky top-0 z-30 -mx-6 flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.07] bg-void px-6 py-3 lg:-mx-8 lg:px-8">
        <div className="flex items-center gap-4">
          <button
            onClick={goBack}
            className="flex h-8 w-8 cursor-pointer items-center justify-center border border-white/[0.09] text-zinc-500 transition-colors hover:border-line2 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="font-display text-2xl font-bold tracking-tight text-white">
                {lead.channelName ?? "Unresolved lead"}
              </h1>
              <StatusPill status={lead.status} />
              {(lead.aiQualified === true || lead.emailCopy) && (
                <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.15em] text-signal">
                  <BadgeCheck className="h-3.5 w-3.5" /> Qualified
                </span>
              )}
            </div>
            <div className="tnum mt-1 font-mono text-[10px] text-zinc-600">
              #{lead.id} · added {timeAgo(lead.createdAt)}
              {lead.sentAt && ` · sent ${timeAgo(lead.sentAt)}`}
              {lead.gmailDraftId && ` · draft ${lead.gmailDraftId.slice(0, 10)}`}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Btn
            loading={busy === "Research"}
            disabled={busy !== null}
            onClick={() => runStage("research", "Research")}
          >
            <RefreshCw className="h-3.5 w-3.5" /> Re-research
          </Btn>
          <Btn
            loading={busy === "Generate"}
            disabled={busy !== null || lead.status === "new"}
            onClick={() => runStage("generate", "Generate")}
          >
            <Sparkles className="h-3.5 w-3.5" /> Regenerate
          </Btn>
          <Btn
            variant="ghost"
            loading={busy === "Draft"}
            disabled={busy !== null || !canDraft}
            onClick={() => runStage("draft", "Draft")}
          >
            <MailPlus className="h-3.5 w-3.5" /> Create draft
          </Btn>
          <Btn
            variant="accent"
            loading={busy === "Send"}
            disabled={busy !== null || !canSend}
            onClick={() => runStage("send", "Send")}
          >
            <Send className="h-3.5 w-3.5" /> Send now
          </Btn>
          <Btn
            variant="danger"
            onClick={async () => {
              await fetch(`/api/leads/${lead.id}`, { method: "DELETE" });
              goBack();
            }}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Btn>
        </div>
      </div>

      {flash && (
        <div className="animate-fade-up mt-4 border border-white/[0.12] bg-panel2 px-4 py-2.5 font-mono text-[11px] text-zinc-200">
          {flash}
        </div>
      )}
      {lead.error && (
        <div className="mt-4 border border-danger/40 bg-danger/10 px-4 py-2.5 font-mono text-[11px] text-danger">
          {lead.error}{lead.status === "needs_review" ? " Edit the message and use Save & clear review; then approve it again before drafting or sending." : ""}
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-5">
        {/* LEFT — research */}
        <div className="space-y-6 xl:col-span-3">
          {/* channel */}
          <Panel>
            <PanelHeader
              title="Channel research"
              right={
                lead.channelUrl && (
                  <a
                    href={lead.channelUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 font-mono text-[10px] text-zinc-500 hover:text-accent"
                  >
                    Open channel <ExternalLink className="h-3 w-3" />
                  </a>
                )
              }
            />
            <div className="p-4">
              <div className="mb-4 grid gap-3 border border-white/[0.09] bg-void p-3 sm:grid-cols-[minmax(0,1fr)_220px] sm:items-center">
                <div className="min-w-0">
                  <label htmlFor="podcast-mode" className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-300">
                    Email routing mode
                  </label>
                  <p className="mt-1 font-mono text-[10px] leading-relaxed text-zinc-600">
                    {lead.podcastMode === null
                      ? lead.podcastDetected !== null
                        ? lead.podcastRouteReason?.startsWith("AI routing unavailable")
                          ? "AI routing was unavailable; the system safely defaulted to standard. Override or regenerate later."
                          : `AI classified this channel as ${autoPodcast ? "a podcast" : "standard"}. Override this per lead if needed.`
                        : `No AI routing result yet; conservative estimate is ${autoPodcast ? "podcast" : "standard"}. Regenerate to classify with AI.`
                      : `Manual override active: ${effectivePodcast ? "podcast" : "standard"}.`}{" "}
                    {lead.podcastMode === null && (lead.podcastRouteReason || autoRouting.reasons.length > 0) && (
                      <span className="text-zinc-500">Evidence: {lead.podcastRouteReason || autoRouting.reasons.join(" · ")}.</span>
                    )}{" "}
                    Choose a mode, then use Regenerate above to apply it to the email.
                  </p>
                </div>
                <select
                  id="podcast-mode"
                  value={lead.podcastMode === null ? "auto" : lead.podcastMode ? "podcast" : "standard"}
                  disabled={busy !== null}
                  onChange={(event) => void savePodcastMode(event.target.value)}
                  className="w-full border border-white/[0.12] bg-panel px-3 py-2.5 font-mono text-[11px] text-zinc-200 disabled:opacity-50"
                >
                  <option value="auto">Automatic detection</option>
                  <option value="podcast">Podcast mode</option>
                  <option value="standard">Standard mode</option>
                </select>
              </div>
              <div className="flex items-start gap-4">
                {lead.channelThumbnail ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={lead.channelThumbnail} alt="" className="h-14 w-14 border border-white/[0.09] object-cover" />
                ) : (
                  <div className="flex h-14 w-14 items-center justify-center glass-2 font-display text-lg font-bold text-zinc-500">
                    {(lead.channelName ?? "?").slice(0, 1)}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="tnum font-mono text-[11px] text-zinc-400">
                    {lead.subscribers !== null ? `${formatNumber(lead.subscribers)} subscribers` : "subs hidden"}
                    {" · "}
                    {formatNumber(lead.totalViews)} total views
                    {" · "}
                    {formatNumber(lead.videoCount)} videos
                    {lead.channelPublishedAt && ` · since ${lead.channelPublishedAt.slice(0, 4)}`}
                    {lead.channelCountry && (
                      <span className="ml-1.5 glass-2 px-1.5 py-0.5 text-[10px] text-zinc-200">
                        {countryName(lead.channelCountry)}
                      </span>
                    )}
                  </div>
                  <p className="mt-2 line-clamp-3 font-mono text-[11px] leading-relaxed text-zinc-500">
                    {lead.channelDescription || "Run research to pull the channel description."}
                  </p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2 md:grid-cols-3">
                <Metric label="Median views" value={formatNumber(lead.medianViews)} hint="long-form only" />
                <Metric label="Recent 5 avg" value={formatNumber(lead.recentAvgViews)} hint="latest uploads" />
                <Metric label="Uploads / week" value={lead.uploadFrequency !== null ? String(lead.uploadFrequency) : "—"} hint="long-form cadence" />
                <Metric
                  label="Trend"
                  value={lead.trend ?? "—"}
                  hint={lead.trend === "falling" ? "recent underperforming median" : lead.trend === "rising" ? "recent beating median" : "consistent"}
                />
                <Metric label="Top recent video" value={formatNumber(lead.topVideoViews)} hint={lead.topVideoTitle ?? undefined} />
                <Metric label="Avg views" value={formatNumber(lead.avgViews)} hint="mean of last 20" />
              </div>

              {/* Shorts vs long-form split */}
              {(lead.longformCount !== null || lead.shortsCount !== null) && (
                <div className="mt-3 flex flex-wrap items-center gap-2 border border-white/[0.09] bg-void px-3.5 py-2.5">
                  <span className="font-mono text-[9px] uppercase tracking-[0.22em] text-zinc-600">
                    Content mix
                  </span>
                  <span className="border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 font-mono text-[10px] text-sky-300">
                    {lead.longformCount ?? 0} long-form · analyzed
                  </span>
                  <span className="border border-fuchsia-500/30 bg-fuchsia-500/10 px-2 py-0.5 font-mono text-[10px] text-fuchsia-300">
                    {lead.shortsCount ?? 0} Shorts · excluded
                    {lead.shortsMedianViews
                      ? ` (median ${formatNumber(lead.shortsMedianViews)})`
                      : ""}
                  </span>
                </div>
              )}

              {lead.sourceVideoTitle && (
                <div className="mt-2 border border-white/[0.09] bg-void px-3.5 py-2.5 font-mono text-[10px] leading-relaxed text-zinc-400">
                  <span className="text-zinc-600">QUALIFYING VIDEO · </span>
                  {lead.sourceVideoTitle}
                  {lead.sourceVideoViews
                    ? ` — ${formatNumber(lead.sourceVideoViews)} views`
                    : ""}
                </div>
              )}

              {lead.performanceSummary && (
                <div className="mt-2 border border-white/[0.09] bg-void px-3.5 py-2.5 font-mono text-[10px] leading-relaxed text-zinc-400">
                  {lead.performanceSummary}
                </div>
              )}
            </div>
          </Panel>

          {/* videos */}
          <Panel>
            <PanelHeader title={`Recent videos · ${videos.length}`} />
            <div className="max-h-[420px] overflow-y-auto">
              {videos.length === 0 && (
                <div className="px-4 py-8 text-center font-mono text-[11px] text-zinc-600">
                  No videos pulled yet — run research.
                </div>
              )}
              {videos.map((v) => (
                <a
                  key={v.id}
                  href={v.url ?? "#"}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-center gap-3 border-b border-white/[0.055] px-4 py-2.5 transition-colors last:border-b-0 hover:bg-panel2/70"
                >
                  {v.thumbnail ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={v.thumbnail} alt="" className="h-9 w-16 shrink-0 border border-white/[0.09] object-cover" />
                  ) : (
                    <div className="h-9 w-16 shrink-0 glass-2" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-[12px] text-zinc-200 group-hover:text-white">
                        {v.title}
                      </span>
                      {v.isShort && (
                        <span className="shrink-0 border border-fuchsia-500/40 bg-fuchsia-500/10 px-1.5 py-px font-mono text-[8px] uppercase tracking-[0.1em] text-fuchsia-300">
                          Short
                        </span>
                      )}
                    </div>
                    <div className="tnum mt-0.5 font-mono text-[9px] text-zinc-600">
                      {(v.publishedAt ?? "").slice(0, 10)} · {formatDuration(v.durationSec)}
                    </div>
                  </div>
                  <div className="tnum shrink-0 text-right font-mono text-[10px] leading-relaxed text-zinc-500">
                    <span className="text-zinc-200">{formatNumber(v.views)}</span> views
                    <br />
                    {formatNumber(v.likes)} likes · {formatNumber(v.comments)} comm
                  </div>
                </a>
              ))}
            </div>
          </Panel>
        </div>

        {/* RIGHT — AI + composer */}
        <div className="space-y-6 xl:col-span-2">
          <Panel>
            <PanelHeader
              title="AI analysis"
              right={<Sparkles className="h-3.5 w-3.5 text-accent" />}
            />
            <div className="space-y-3 p-4">
              {lead.aiQualified === null && !lead.emailCopy && (
                <div className="font-mono text-[11px] text-zinc-600">
                  Not analyzed yet. Run stage 02.
                </div>
              )}
              {(lead.aiOpportunity || lead.emailCopy) && (
                <div>
                  <div className="font-mono text-[9px] uppercase tracking-[0.22em] text-accent">Opportunity</div>
                  <p className="mt-1 text-[13px] leading-relaxed text-zinc-200">
                    {lead.aiOpportunity || "(The model wrote the email but didn't fill the opportunity summary — you can edit it below.)"}
                  </p>
                </div>
              )}
              {(lead.aiReason || lead.emailCopy) && (
                <div>
                  <div className="font-mono text-[9px] uppercase tracking-[0.22em] text-zinc-500">Evidence</div>
                  <p className="mt-1 font-mono text-[11px] leading-relaxed text-zinc-400">
                    {lead.aiReason || "(Not provided by the model.)"}
                  </p>
                </div>
              )}
            </div>
          </Panel>

          <Panel>
            <PanelHeader
              title="Cold email"
              right={
                <span className={cx("font-mono text-[9px]", wordCount > 120 ? "text-warn" : "text-zinc-600")}>
                  {wordCount} words
                </span>
              }
            />
            <div className="space-y-3 p-4">
              <div>
                <div className="mb-1 font-mono text-[9px] uppercase tracking-[0.22em] text-zinc-600">
                  To {lead.emailSource && <span className="text-zinc-700">· {lead.emailSource}</span>}
                </div>
                <div className="flex gap-2">
                  <input
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={lead.status === "email_required" ? "CAPTCHA gate — paste it manually" : "prospect@email.com"}
                    className={cx(
                      "flex-1 border bg-void px-3 py-2 font-mono text-[12px] text-zinc-200 placeholder:text-zinc-700",
                      lead.status === "email_required" ? "border-warn/50" : "border-line"
                    )}
                  />
                  {/* Find-only: this button is the ONLY thing that spends a
                      Hunter credit. It is disabled once the lead has an email,
                      because there is nothing left to find. */}
                  <Btn
                    loading={hunterBusy}
                    disabled={Boolean(email.trim()) || hunterBusy || hunterConfigured === false}
                    onClick={runHunter}
                    title={
                      hunterConfigured === false
                        ? "Add a Hunter.io API key in Settings to use this"
                        : email.trim()
                          ? "This lead already has an email — clear it first to look up another"
                          : "Search Hunter for this channel's email (spends 1 credit)"
                    }
                  >
                    <Search className="h-3.5 w-3.5" /> Find email
                  </Btn>
                </div>
                {hunterResult && (
                  <div
                    className={cx(
                      "mt-2 border px-3 py-2 font-mono text-[10px] leading-relaxed",
                      hunterResult.ok
                        ? "border-signal/40 bg-signal/5 text-signal/90"
                        : hunterResult.skipped
                          ? "border-line bg-panel2 text-zinc-400"
                          : "border-warn/40 bg-warn/5 text-warn/90"
                    )}
                  >
                    {hunterResult.message}
                    {hunterResult.candidates && hunterResult.candidates.length > 0 && (
                      <div className="mt-2 space-y-1 border-t border-white/[0.07]/60 pt-2">
                        {hunterResult.candidates.slice(0, 6).map((c) => (
                          <button
                            key={c.email}
                            onClick={() => setEmail(c.email)}
                            className="flex w-full cursor-pointer items-center justify-between gap-2 text-left hover:text-white"
                            title="Use this address"
                          >
                            <span className="truncate">{c.email}</span>
                            <span className="shrink-0 text-zinc-600">
                              {c.confidence}%{c.type === "generic" ? " · generic" : ""}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
                {hunterConfigured === false && (
                  <div className="mt-1.5 font-mono text-[9px] text-zinc-600">
                    Hunter is not configured — add a key in{" "}
                    <Link href="/settings#hunter" className="text-accent hover:underline">
                      Settings → Email enrichment
                    </Link>
                    .
                  </div>
                )}
              </div>
              <div>
                <div className="mb-1 font-mono text-[9px] uppercase tracking-[0.22em] text-zinc-600">Subject</div>
                <input
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Run stage 02 to generate"
                  className="w-full border border-white/[0.09] bg-void px-3 py-2 font-mono text-[12px] text-zinc-200 placeholder:text-zinc-700"
                />
              </div>
              <div>
                <div className="mb-1 font-mono text-[9px] uppercase tracking-[0.22em] text-zinc-600">Body</div>
                <textarea
                  value={copy}
                  onChange={(e) => setCopy(e.target.value)}
                  rows={11}
                  placeholder="Run stage 02 to generate the personalized copy"
                  className="w-full resize-y border border-white/[0.09] bg-void px-3 py-2 font-mono text-[12px] leading-relaxed text-zinc-200 placeholder:text-zinc-700"
                />
              </div>
              <div className="flex items-center justify-between border-t border-white/[0.07] pt-3">
                <div className="flex items-center gap-2.5">
                  <Toggle
                    checked={lead.approved}
                    disabled={!["ready", "drafted"].includes(lead.status) || !lead.email?.trim() || !lead.emailSubject?.trim() || !lead.emailCopy?.trim()}
                    onChange={async (v) => {
                      await patch({ approved: v });
                      note(v ? "Approved for sending" : "Approval revoked");
                    }}
                  />
                  <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-zinc-400">
                    Approved
                  </span>
                </div>
                <Btn
                  variant="lime"
                  onClick={async () => {
                    const wasNeedsReview = lead.status === "needs_review";
                    try {
                      const updated = await patch({ email, emailSubject: subject, emailCopy: copy });
                      if (!updated) throw new Error("The server did not confirm the save.");
                      note(wasNeedsReview
                        ? "Review accepted. Copy saved; approve it before drafting or sending."
                        : "Saved");
                    } catch (error) {
                      note(error instanceof Error ? error.message : "Could not save changes.");
                    }
                  }}
                >
                  <Save className="h-3.5 w-3.5" /> {lead.status === "needs_review" ? "Save & clear review" : "Save edits"}
                </Btn>
              </div>
              {lead.videoUrl && (
                <a
                  href={lead.videoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 font-mono text-[10px] text-zinc-600 hover:text-accent"
                >
                  Source video <ArrowUpRight className="h-3 w-3" />
                </a>
              )}
            </div>
          </Panel>
        </div>
      </div>

      {/* Outcome tracking and tags follow the research, analysis, and email workspace. */}
      <div className="mt-5 grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Panel>
          <PanelHeader
            title="Tags"
            right={<Tags className="h-3.5 w-3.5 text-zinc-600" />}
          />
          <div className="p-4">
            <div className="flex flex-wrap gap-2">
              {tags.length === 0 && (
                <span className="font-mono text-[10px] text-zinc-600">
                  No tags yet — add “Email not found”, “Price sent”, anything you need.
                </span>
              )}
              {tags.map((t) => (
                <span
                  key={t}
                  style={tagChipStyle(t, tagColors)}
                  className="flex items-center gap-2 border px-2 py-0.5 font-mono text-[10px]"
                >
                  {t}
                  <button
                    className="cursor-pointer text-zinc-600 hover:text-danger"
                    onClick={async () => {
                      const next = tags.filter((x) => x !== t);
                      setTags(next);
                      await patch({ tags: next });
                    }}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>

            <div className="mt-3 flex gap-2">
              <input
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyDown={async (e) => {
                  if (e.key !== "Enter" || !newTag.trim()) return;
                  const tag = newTag.trim();
                  const next = [...new Set([...tags, tag])];
                  setTags(next);
                  setNewTag("");
                  await patch({ tags: next });
                }}
                placeholder="Add a tag and press Enter"
                className="flex-1 border border-white/[0.09] bg-void px-3 py-2 font-mono text-[12px] text-zinc-200 placeholder:text-zinc-700"
              />
              <Btn
                onClick={async () => {
                  if (!newTag.trim()) return;
                  const tag = newTag.trim();
                  const next = [...new Set([...tags, tag])];
                  setTags(next);
                  setNewTag("");
                  await patch({ tags: next });
                }}
                disabled={!newTag.trim()}
              >
                <Plus className="h-3.5 w-3.5" /> Add
              </Btn>
            </div>

            {tagVocab.length > 0 && (
              <div className="mt-3">
                <div className="mb-1.5 font-mono text-[9px] uppercase tracking-[0.22em] text-zinc-600">
                  Your tag vocabulary
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {tagVocab
                    .filter((t) => !tags.includes(t))
                    .map((t) => (
                      <button
                        key={t}
                        onClick={async () => {
                          const next = [...tags, t];
                          setTags(next);
                          await patch({ tags: next });
                        }}
                        style={tagChipStyle(t, tagColors)}
                        className="cursor-pointer border px-2 py-0.5 font-mono text-[10px] opacity-70 transition-opacity hover:opacity-100"
                      >
                        + {t}
                      </button>
                    ))}
                </div>
              </div>
            )}
          </div>
        </Panel>

        <Panel>
          <PanelHeader
            title="Outcome & tracking"
            right={
              suppressed ? (
                <span className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.15em] text-danger">
                  <ShieldAlert className="h-3 w-3" /> Suppressed
                </span>
              ) : undefined
            }
          />
          <div className="grid grid-cols-2 gap-3 p-4">
            <Metric label="Variant" value={lead.variantId ?? "—"} hint="fixed at generation" />
            <Metric label="Follow-ups" value={String(lead.followupCount ?? 0)} hint={lead.lastFollowupAt ? timeAgo(lead.lastFollowupAt) : "none sent"} />
            <Metric label="Opened" value={lead.openedAt ? timeAgo(lead.openedAt) : "no open recorded"} hint="image blocking can hide opens" />
            <Metric label="Clicked" value={lead.clickedAt ? timeAgo(lead.clickedAt) : "—"} />
            <Metric
              label="Replied"
              value={lead.repliedAt ? timeAgo(lead.repliedAt) : "—"}
              hint={lead.replyType ? lead.replyType.replace("_", " ") : undefined}
            />
            <Metric
              label="Bounce"
              value={lead.bouncedAt ? `${lead.bounceType ?? "bounce"} · ${timeAgo(lead.bouncedAt)}` : "—"}
            />
            <Metric label="Unsubscribed" value={lead.unsubscribedAt ? timeAgo(lead.unsubscribedAt) : "—"} />
            <Metric label="Sender" value={lead.senderEmail ?? "—"} hint="rotation picks the least-used sender" />
          </div>
        </Panel>
      </div>

    </div>
  );
}
