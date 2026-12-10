// Client + server safe constants. No server imports allowed here.

export const LEAD_STATUSES = [
  "new",
  "researched",
  "ready",
  "needs_review",
  "email_required",
  "drafted",
  "sent",
  "disqualified",
  "failed",
] as const;

export type LeadStatus = (typeof LEAD_STATUSES)[number];

export const STATUS_META: Record<
  string,
  { label: string; color: string; bg: string; border: string; dot: string }
> = {
  new: {
    label: "New",
    color: "text-zinc-300",
    bg: "bg-zinc-500/10",
    border: "border-zinc-500/30",
    dot: "#a1a1aa",
  },
  researched: {
    label: "Researched",
    color: "text-sky-300",
    bg: "bg-sky-500/10",
    border: "border-sky-500/30",
    dot: "#38bdf8",
  },
  ready: {
    label: "Ready",
    color: "text-lime-300",
    bg: "bg-lime-500/10",
    border: "border-lime-500/30",
    dot: "#a3e635",
  },
  needs_review: {
    label: "Needs review",
    color: "text-amber-300",
    bg: "bg-amber-500/10",
    border: "border-amber-500/30",
    dot: "#fbbf24",
  },
  email_required: {
    label: "Email required",
    color: "text-amber-300",
    bg: "bg-amber-500/10",
    border: "border-amber-500/30",
    dot: "#fbbf24",
  },
  drafted: {
    label: "Drafted",
    color: "text-orange-300",
    bg: "bg-orange-500/10",
    border: "border-orange-500/30",
    dot: "#ff7a1a",
  },
  sent: {
    label: "Sent",
    color: "text-emerald-300",
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/30",
    dot: "#34d399",
  },
  disqualified: {
    label: "Disqualified",
    color: "text-zinc-500",
    bg: "bg-zinc-600/10",
    border: "border-zinc-600/30",
    dot: "#52525b",
  },
  failed: {
    label: "Failed",
    color: "text-red-300",
    bg: "bg-red-500/10",
    border: "border-red-500/30",
    dot: "#f87171",
  },
};

export const PIPELINE_STAGES = [
  {
    id: "research",
    label: "Research",
    desc: "Video URL → channel + last 20 videos + metrics via YouTube API",
    from: "new",
    to: "researched",
  },
  {
    id: "generate",
    label: "Analyze + Write",
    desc: "Gemini qualifies the prospect and writes the personalized email",
    from: "researched",
    to: "ready",
  },
  {
    id: "draft",
    label: "Create drafts",
    desc: "Approved leads → Gmail drafts in reelity.io@gmail.com",
    from: "ready",
    to: "drafted",
  },
  {
    id: "send",
    label: "Send",
    desc: "Approved drafts are sent (respecting the daily limit)",
    from: "drafted",
    to: "sent",
  },
] as const;

export type PipelineStageId = (typeof PIPELINE_STAGES)[number]["id"] | "full";

export function formatNumber(n: number | null | undefined): string {
  if (n === null || n === undefined || Number.isNaN(n)) return "—";
  if (n >= 1_000_000_000) return (n / 1_000_000_000).toFixed(1).replace(/\.0$/, "") + "B";
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1).replace(/\.0$/, "") + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(1).replace(/\.0$/, "") + "K";
  return String(n);
}

export function timeAgo(iso: string | Date | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  const s = Math.floor((Date.now() - d.getTime()) / 1000);
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const days = Math.floor(h / 24);
  if (days < 30) return `${days}d ago`;
  return d.toLocaleDateString();
}

export function formatDuration(sec: number | null | undefined): string {
  if (!sec && sec !== 0) return "—";
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export const POLL_MS = 1600;

export interface OutcomePayload {
  sent: number;
  replied: number;
  bounced: number;
  unsubscribed: number;
  opened: number;
  replyRate: number;
  bounceRate: number;
  bounceThreshold: number;
  bounceAlert: boolean;
  sampleMin: number;
}

export interface VariantStatPayload {
  variant: string;
  assigned: number;
  sent: number;
  replied: number;
  bounced: number;
  replyRate: number;
  bounceRate: number;
}

export interface FollowupPayload {
  enabled: boolean;
  delayDays: number;
  maxCount: number;
  eligible: number;
  due: number;
}

export interface StatsPayload {
  schemaDrift?: string[];
  counts: Record<string, number>;
  enrichQueue?: number;
  total: number;
  createdToday: number;
  sentToday: number;
  approvedReady: number;
  outcomes?: OutcomePayload | null;
  variants?: VariantStatPayload[];
  followups?: FollowupPayload | null;
  failedRecent: Array<{
    id: number;
    channelName: string | null;
    videoUrl: string;
    error: string | null;
  }>;
  integrations: {
    youtube: boolean;
    gemini: boolean;
    gmail: boolean;
    gmailEmail: string | null;
    geminiModel: string;
    llmProvider: "gemini" | "local";
    llmReady: boolean;
    localLlm: boolean;
    sendDailyLimit: number;
    sheet: boolean;
    sheetReuse: boolean;
  } | null;
}

export interface ActivityItem {
  id: number;
  leadId: number | null;
  actorName?: string | null;
  level: "info" | "success" | "warn" | "error";
  stage: string | null;
  message: string;
  createdAt: string;
}

export interface StageResultPayload {
  stage: string;
  processed: number;
  succeeded: number;
  failed: number;
  remaining: number;
  limitReached?: boolean;
  errors: Array<{ leadId: number; message: string }>;
}
