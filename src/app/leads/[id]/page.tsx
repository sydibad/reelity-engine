"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  BadgeCheck,
  ExternalLink,
  Loader2,
  MailPlus,
  RefreshCw,
  Save,
  Send,
  Sparkles,
  Trash2,
} from "lucide-react";
import { Btn, cx, Panel, PanelHeader, StatusPill, Toggle } from "@/components/ui";
import { formatDuration, formatNumber, timeAgo } from "@/lib/constants";
import { countryName } from "@/lib/countries";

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
  aiQualified: boolean | null;
  aiOpportunity: string | null;
  aiReason: string | null;
  emailSubject: string | null;
  emailCopy: string | null;
  status: string;
  approved: boolean;
  error: string | null;
  gmailDraftId: string | null;
  sentAt: string | null;
  createdAt: string;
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
    <div className="border border-line bg-panel2 px-3.5 py-3">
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
  }, [params.id]);

  useEffect(() => {
    load();
  }, [load]);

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

  if (notFound) {
    return (
      <div className="px-8 py-10">
        <button onClick={() => router.back()} className="flex cursor-pointer items-center gap-2 font-mono text-[11px] text-zinc-500 hover:text-white">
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

  const canDraft = lead.approved && lead.status === "ready" && Boolean(email);
  const canSend = lead.approved && ["ready", "drafted"].includes(lead.status) && Boolean(email);
  const wordCount = copy.trim() ? copy.trim().split(/\s+/).length : 0;

  return (
    <div className="px-6 py-6 lg:px-8">
      {/* header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.push("/leads")}
            className="flex h-8 w-8 cursor-pointer items-center justify-center border border-line text-zinc-500 transition-colors hover:border-line2 hover:text-white"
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
              router.push("/leads");
            }}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Btn>
        </div>
      </div>

      {flash && (
        <div className="animate-fade-up mt-4 border border-line2 bg-panel2 px-4 py-2.5 font-mono text-[11px] text-zinc-200">
          {flash}
        </div>
      )}
      {lead.error && (
        <div className="mt-4 border border-danger/40 bg-danger/10 px-4 py-2.5 font-mono text-[11px] text-danger">
          {lead.error}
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
              <div className="flex items-start gap-4">
                {lead.channelThumbnail ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={lead.channelThumbnail} alt="" className="h-14 w-14 border border-line object-cover" />
                ) : (
                  <div className="flex h-14 w-14 items-center justify-center border border-line bg-panel3 font-display text-lg font-bold text-zinc-500">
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
                      <span className="ml-1.5 border border-line bg-panel2 px-1.5 py-0.5 text-[10px] text-zinc-200">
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
                <div className="mt-3 flex flex-wrap items-center gap-2 border border-line bg-void px-3.5 py-2.5">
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
                <div className="mt-2 border border-line bg-void px-3.5 py-2.5 font-mono text-[10px] leading-relaxed text-zinc-400">
                  <span className="text-zinc-600">QUALIFYING VIDEO · </span>
                  {lead.sourceVideoTitle}
                  {lead.sourceVideoViews
                    ? ` — ${formatNumber(lead.sourceVideoViews)} views`
                    : ""}
                </div>
              )}

              {lead.performanceSummary && (
                <div className="mt-2 border border-line bg-void px-3.5 py-2.5 font-mono text-[10px] leading-relaxed text-zinc-400">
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
                  className="group flex items-center gap-3 border-b border-line/60 px-4 py-2.5 transition-colors last:border-b-0 hover:bg-panel2/70"
                >
                  {v.thumbnail ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={v.thumbnail} alt="" className="h-9 w-16 shrink-0 border border-line object-cover" />
                  ) : (
                    <div className="h-9 w-16 shrink-0 border border-line bg-panel3" />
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
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={lead.status === "email_required" ? "CAPTCHA gate — paste it manually" : "prospect@email.com"}
                  className={cx(
                    "w-full border bg-void px-3 py-2 font-mono text-[12px] text-zinc-200 placeholder:text-zinc-700",
                    lead.status === "email_required" ? "border-warn/50" : "border-line"
                  )}
                />
              </div>
              <div>
                <div className="mb-1 font-mono text-[9px] uppercase tracking-[0.22em] text-zinc-600">Subject</div>
                <input
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Run stage 02 to generate"
                  className="w-full border border-line bg-void px-3 py-2 font-mono text-[12px] text-zinc-200 placeholder:text-zinc-700"
                />
              </div>
              <div>
                <div className="mb-1 font-mono text-[9px] uppercase tracking-[0.22em] text-zinc-600">Body</div>
                <textarea
                  value={copy}
                  onChange={(e) => setCopy(e.target.value)}
                  rows={11}
                  placeholder="Run stage 02 to generate the personalized copy"
                  className="w-full resize-y border border-line bg-void px-3 py-2 font-mono text-[12px] leading-relaxed text-zinc-200 placeholder:text-zinc-700"
                />
              </div>
              <div className="flex items-center justify-between border-t border-line pt-3">
                <div className="flex items-center gap-2.5">
                  <Toggle
                    checked={lead.approved}
                    disabled={!["ready", "drafted"].includes(lead.status)}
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
                    await patch({ email, emailSubject: subject, emailCopy: copy });
                    note("Saved");
                  }}
                >
                  <Save className="h-3.5 w-3.5" /> Save edits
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
    </div>
  );
}
