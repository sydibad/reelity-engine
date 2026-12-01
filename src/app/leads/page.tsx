"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDownToLine,
  ArrowRight,
  ArrowUpRight,
  Users,
  CheckCheck,
  RotateCcw,
  History,
  Search,
  Trash2,
  X,
  Inbox,
  Tag,
  Tags,
} from "lucide-react";
import { tagChipStyle, type TagColorMap } from "@/lib/tag-colors";
import { ScrollRestoreController, browserScrollEnv } from "@/lib/scroll-restore";
import { Btn, cx, EmptyState, StatusPill, Toggle } from "@/components/ui";
import { formatNumber, STATUS_META, type StatsPayload } from "@/lib/constants";
import { countryName } from "@/lib/countries";
import { analyzePodcast } from "@/lib/podcast";

interface DeletedHistoryItem {
  id: number;
  leadId: number | null;
  channelName: string | null;
  channelUrl: string | null;
  email: string | null;
  reason: string | null;
  deletedAt: string;
  restoredAt: string | null;
  hasSnapshot: boolean;
}

interface LeadRow {
  id: number;
  videoUrl: string;
  videoId: string | null;
  channelId: string | null;
  channelName: string | null;
  channelThumbnail: string | null;
  channelUrl: string | null;
  subscribers: number | null;
  channelCountry: string | null;
  email: string | null;
  emailSource: string | null;
  medianViews: number | null;
  uploadFrequency: number | null;
  trend: string | null;
  emailSubject: string | null;
  emailCopy: string | null;
  niche: string | null;
  leadScore: number | null;
  variantId: string | null;
  podcastMode: boolean | null;
  podcastDetected: boolean | null;
  podcastRouteReason: string | null;
  resolvedPodcastMode: boolean;
  resolvedPodcastSource: "manual" | "ai" | "fallback" | "heuristic";
  sourceBatch: string | null;
  sourceVideoTitle: string | null;
  channelDescription: string | null;
  tags: string | null;
  openedAt: string | null;
  repliedAt: string | null;
  bouncedAt: string | null;
  unsubscribedAt: string | null;
  replyType: string | null;
  sentAt: string | null;
  status: string;
  approved: boolean;
  error: string | null;
  createdAt: string;
}

const TABS = [
  { id: "all", label: "All" },
  { id: "new", label: "New" },
  { id: "researched", label: "Researched" },
  { id: "ready", label: "Ready" },
  { id: "needs_review", label: "Needs review" },
  { id: "email_required", label: "Needs email" },
  { id: "drafted", label: "Drafted" },
  { id: "sent", label: "Sent" },
  { id: "failed", label: "Failed" },
];

const SCROLL_KEY = "reelity:leads-scroll";
const FILTER_KEY = "reelity:leads-filters";

function canApproveLead(lead: LeadRow): boolean {
  return ["ready", "drafted"].includes(lead.status) &&
    Boolean(lead.email?.trim()) &&
    Boolean(lead.emailSubject?.trim()) &&
    Boolean(lead.emailCopy?.trim());
}

function RoutingLabel({ lead }: { lead: LeadRow }) {
  const automatic = analyzePodcast(lead.channelName ?? "", [lead.sourceVideoTitle ?? ""], {
    sourceBatch: lead.sourceBatch,
    channelDescription: lead.channelDescription,
    sourceVideoTitle: lead.sourceVideoTitle,
  });
  const isPodcast = lead.resolvedPodcastMode ?? lead.podcastMode ?? automatic.isPodcast;
  const source = lead.resolvedPodcastSource ?? (lead.podcastMode !== null ? "manual" : "heuristic");
  const sourceLabel = source === "manual" ? "Manual" : source === "ai" ? "AI" : source === "fallback" ? "Safe fallback" : "Auto";
  const reason = lead.podcastRouteReason || automatic.reasons.join("; ");
  return (
    <span
      title={`${sourceLabel} routing${reason ? `: ${reason}` : ""}`}
      className={cx(
        "inline-flex items-center border px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.12em]",
        source === "heuristic"
          ? "border-zinc-500/25 bg-zinc-500/5 text-zinc-400"
          : isPodcast
            ? "border-fuchsia-400/25 bg-fuchsia-400/10 text-fuchsia-200"
            : "border-sky-400/20 bg-sky-400/5 text-sky-200/80"
      )}
    >
      {source === "heuristic" ? "Auto · Pending" : `${isPodcast ? "Podcast" : "Standard"} · ${sourceLabel}`}
    </span>
  );
}

function parseTags(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return raw.split(",").map((t) => t.trim()).filter(Boolean);
  }
}

function EmailCell({ lead, onSaved }: { lead: LeadRow; onSaved: (id: number, email: string) => void }) {
  const [value, setValue] = useState(lead.email ?? "");
  const [saving, setSaving] = useState(false);
  const dirty = value.trim() !== (lead.email ?? "");

  const save = async () => {
    if (!dirty) return;
    setSaving(true);
    await fetch(`/api/leads/${lead.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: value.trim() }),
    });
    setSaving(false);
    onSaved(lead.id, value.trim());
  };

  if (lead.status === "email_required" || (dirty && !lead.email)) {
    return (
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onBlur={save}
        onKeyDown={(e) => e.key === "Enter" && save()}
        placeholder="paste email + Enter"
        disabled={saving}
        className="w-44 border border-warn/40 bg-warn/5 px-2 py-1 font-mono text-[11px] text-warn placeholder:text-zinc-600"
      />
    );
  }
  if (!lead.email) return <span className="font-mono text-[10px] text-zinc-700">—</span>;
  return (
    <span className="font-mono text-[11px] text-zinc-300" title={lead.emailSource ?? ""}>
      {lead.email}
    </span>
  );
}

export default function LeadsPage() {
  const router = useRouter();
  const [items, setItems] = useState<LeadRow[]>([]);
  const [stats, setStats] = useState<StatsPayload | null>(null);
  const [tab, setTab] = useState("all");
  const [q, setQ] = useState("");
  const [tagFilter, setTagFilter] = useState<string>("");
  const [availableTags, setAvailableTags] = useState<Array<{ tag: string; count: number }>>([]);
  const [tagColors, setTagColors] = useState<TagColorMap>({});
  const [tagVocab, setTagVocab] = useState<string[]>([]);
  /** Tag name typed into the bulk-tag box in the sticky bar. */
  const [bulkTagInput, setBulkTagInput] = useState("");
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [totalCount, setTotalCount] = useState(0);
  const [limit, setLimit] = useState(300);
  const [importOpen, setImportOpen] = useState(false);
  const [importKind, setImportKind] = useState<"video" | "channel">("video");
  const [importText, setImportText] = useState("");
  const [importing, setImporting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [undoArchiveIds, setUndoArchiveIds] = useState<number[]>([]);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [deletedHistory, setDeletedHistory] = useState<DeletedHistoryItem[]>([]);
  const [restoringArchiveIds, setRestoringArchiveIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const restored = useRef(false);
  /** Scroll offset waiting to be re-applied once rows render. */
  const pendingScroll = useRef<number | null>(null);
  /** Offset the active restore is aiming at (used to tell user scrolls apart). */
  const targetRef = useRef(0);
  /** The live restore, so the scroll listener can stand down when needed. */
  const restoreRef = useRef<ScrollRestoreController | null>(null);
  /** Row count the current restore was started for (avoids restarting on refresh). */
  const startedForCountRef = useRef(-1);

  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 4000);
  };
  const showUndoToast = (msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 12000);
  };

  const refresh = useCallback(async (status = tab, query = q, lim = limit, tags = tagFilter) => {
    try {
      const params = new URLSearchParams();
      if (status !== "all") params.set("status", status);
      if (query) params.set("q", query);
      if (tags) params.set("tag", tags);
      params.set("limit", String(lim));
      const [leadsRes, statsRes, tagsRes] = await Promise.all([
        fetch(`/api/leads?${params.toString()}`),
        fetch("/api/stats"),
        fetch("/api/tags"),
      ]);
      const leadsData = await leadsRes.json();
      const statsData = await statsRes.json();
      const tagsData = await tagsRes.json();
      setItems(leadsData.items ?? []);
      setTotalCount(leadsData.total ?? leadsData.items?.length ?? 0);
      setStats(statsData);
      setAvailableTags(tagsData.used ?? []);
      setTagColors(tagsData.colors ?? {});
      setTagVocab(tagsData.custom ?? []);
    } finally {
      setLoading(false);
    }
  }, [tab, q, limit, tagFilter]);

  const loadDeletedHistory = async () => {
    const response = await fetch("/api/deleted-leads");
    const data = await response.json();
    if (!response.ok) throw new Error(data.error ?? "Could not load deleted lead history");
    setDeletedHistory(data.items ?? []);
  };

  const openDeletedHistory = async () => {
    setHistoryOpen(true);
    try {
      await loadDeletedHistory();
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Could not load deletion history");
    }
  };

  const restoreArchives = async (ids: number[]) => {
    if (!ids.length) return;
    setRestoringArchiveIds(ids);
    try {
      const response = await fetch("/api/deleted-leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not restore deleted leads");
      setDeletedHistory(data.items ?? []);
      const restored: Array<{ archiveId: number; fullSnapshot: boolean }> = data.restored ?? [];
      setUndoArchiveIds((current) => current.filter((id) => !restored.some((item) => item.archiveId === id)));
      const full = restored.filter((item) => item.fullSnapshot).length;
      const basic = restored.length - full;
      showToast(
        `${full} lead${full === 1 ? "" : "s"} restored from full version snapshots` +
          (basic ? ` · ${basic} older record${basic === 1 ? "" : "s"} reconstructed from saved details` : "") +
          (data.errors?.length ? ` · ${data.errors.length} could not be restored` : "")
      );
      refresh();
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Could not restore deleted leads");
    } finally {
      setRestoringArchiveIds([]);
    }
  };

  // --- Restore tab / filters / scroll from the previous visit -------------
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const statusParam = params.get("status");
    let initialStatus = statusParam ?? "all";
    let initialQuery = "";
    let initialTags = "";

    if (!statusParam) {
      try {
        const saved = JSON.parse(sessionStorage.getItem(FILTER_KEY) ?? "{}");
        if (saved.tab) initialStatus = saved.tab;
        if (saved.q) initialQuery = saved.q;
        if (saved.tag) initialTags = saved.tag;
      } catch {
        /* ignore */
      }
    }

    setTab(initialStatus);
    setQ(initialQuery);
    setTagFilter(initialTags);
    refresh(initialStatus, initialQuery, 300, initialTags);

    // Scroll restoration — put the user back exactly where they left off.
    //
    // Only the target is read here; the actual restore is driven by the
    // ScrollRestoreController effect once rows exist (it re-asserts the offset
    // every frame until it holds, which survives Next.js resetting scroll).
    const y = Number(sessionStorage.getItem(SCROLL_KEY) ?? "0") || 0;
    if (y > 0) {
      pendingScroll.current = y;
    }
    restored.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Persist scroll position continuously.
  //
  // While a restore is still running we must NOT record the current (possibly
  // still-at-top) position: that is what previously overwrote the saved offset
  // with 0 and made the list always reopen at the top. The listener also
  // cancels the restore if the user scrolls themselves, so it never fights a
  // deliberate action.
  useEffect(() => {
    const onScroll = () => {
      const ctrl = restoreRef.current;
      if (ctrl && ctrl.isRunning) {
        // While a restore is running, scroll events are almost always OUR OWN
        // `scrollTo` (or the framework resetting to 0 a frame later). Neither
        // is the user taking over.
        //
        // The old check compared against the target and cancelled whenever the
        // page was still at 0 — which is exactly the state during the first
        // frames — so the restore killed itself and then wrote 0 to storage.
        // That is why deep scroll positions were lost. Instead, only a real
        // input gesture hands control back.
        return;
      }
      sessionStorage.setItem(SCROLL_KEY, String(window.scrollY));
    };

    // A genuine user gesture (wheel / touch / key) means stop restoring, and
    // from then on record wherever they actually are.
    const takeOver = () => {
      const ctrl = restoreRef.current;
      if (ctrl && ctrl.isRunning) {
        ctrl.cancelForUser();
        restoreRef.current = null;
      }
      pendingScroll.current = null;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", takeOver, { passive: true });
    window.addEventListener("touchstart", takeOver, { passive: true });
    window.addEventListener("keydown", takeOver);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", takeOver);
      window.removeEventListener("touchstart", takeOver);
      window.removeEventListener("keydown", takeOver);
    };
  }, []);

  // Drive the restore. This used to be a 40-attempt (~2 s) loop that gave up
  // and wrote 0 back to storage. The controller instead re-asserts the offset
  // every frame until it holds steady across several frames — which is what
  // survives the framework resetting scroll AFTER our last attempt.
  useEffect(() => {
    if (items.length === 0) return;
    if (restoreRef.current) return;

    const target = pendingScroll.current;
    if (target === null || target <= 0) return;

    // Wait until the DOM actually has rows before starting.
    if (startedForCountRef.current === items.length) return;
    startedForCountRef.current = items.length;

    targetRef.current = target;
    const ctrl = new ScrollRestoreController(browserScrollEnv(), {
      target,
      onDone: (reached) => {
        pendingScroll.current = null;
        restoreRef.current = null;
        // On success record the real position; on failure keep the original
        // saved value rather than clobbering it with 0.
        if (reached) sessionStorage.setItem(SCROLL_KEY, String(window.scrollY));
      },
    });
    restoreRef.current = ctrl;
    ctrl.start();

    return () => {
      ctrl.stop();
      if (restoreRef.current === ctrl) restoreRef.current = null;
    };
  }, [items.length]);

  useEffect(() => {
    if (!restored.current) return;
    sessionStorage.setItem(FILTER_KEY, JSON.stringify({ tab, q, tag: tagFilter }));
    const t = setTimeout(() => refresh(tab, q, limit, tagFilter), 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, q, limit, tagFilter]);

  const counts = stats?.counts ?? {};
  const total = stats?.total ?? 0;

  const allVisibleSelected = items.length > 0 && items.every((item) => selected.has(item.id));
  const toggleAll = () => {
    setSelected((current) => {
      const next = new Set(current);
      if (allVisibleSelected) items.forEach((item) => next.delete(item.id));
      else items.forEach((item) => next.add(item.id));
      return next;
    });
  };

  const toggleOne = (id: number) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelected(next);
  };

  const bulkApprove = async () => {
    const eligible = items.filter((lead) => selected.has(lead.id) && canApproveLead(lead));
    const results = await Promise.all(eligible.map(async (lead) => {
      const response = await fetch(`/api/leads/${lead.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ approved: true }),
      });
      return { id: lead.id, ok: response.ok };
    }));
    const approvedIds = new Set(results.filter((result) => result.ok).map((result) => result.id));
    setItems((current) => current.map((lead) => approvedIds.has(lead.id) ? { ...lead, approved: true } : lead));
    const skipped = selected.size - approvedIds.size;
    showToast(`${approvedIds.size} eligible lead${approvedIds.size === 1 ? "" : "s"} approved${skipped ? ` · ${skipped} not ready and left unchanged` : ""}`);
    refresh();
  };

  const bulkMoveToReady = async () => {
    const ids = [...selected];
    const response = await fetch("/api/leads/requeue", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ scope: "ready", ids }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.error) {
      showToast(data.error ?? "Could not move leads to Ready");
      return;
    }
    setSelected(new Set());
    showToast(`${data.moved ?? 0} lead${data.moved === 1 ? "" : "s"} moved to Ready${data.skipped ? ` · ${data.skipped} skipped because the email or saved copy is incomplete` : ""}`);
    refresh();
  };

  const bulkRequeue = async () => {
    const ids = [...selected];
    await Promise.all(
      ids.map((id) =>
        fetch(`/api/leads/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ requeue: true }),
        })
      )
    );
    setSelected(new Set());
    showToast(`${ids.length} lead${ids.length === 1 ? "" : "s"} requeued`);
    refresh();
  };

  const bulkDelete = async () => {
    const ids = [...selected];
    const response = await fetch("/api/leads", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      showToast(data.error ?? "Delete failed; no leads were removed");
      return;
    }
    setSelected(new Set());
    setUndoArchiveIds(data.archiveIds ?? []);
    showUndoToast(`${data.deleted ?? ids.length} lead${(data.deleted ?? ids.length) === 1 ? "" : "s"} moved to deletion history`);
    refresh();
  };

  /**
   * Applies a tag operation to every selected lead in ONE request, so tagging a
   * selection does not mean opening each lead. Optimistically patches the rows
   * then refreshes for the authoritative list.
   */
  const bulkTag = async (action: "add" | "remove", tag: string) => {
    const name = tag.trim();
    if (!name) return;
    const ids = [...selected];
    const res = await fetch("/api/leads/tags", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ leadIds: ids, action, tag: name }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.error) {
      showToast(data.error ?? "Could not update tags");
      return;
    }
    setItems((prev) =>
      prev.map((l) => {
        if (!ids.includes(l.id)) return l;
        const current = parseTags(l.tags);
        const next =
          action === "add"
            ? current.some((t) => t.toLowerCase() === name.toLowerCase())
              ? current
              : [...current, name]
            : current.filter((t) => t.toLowerCase() !== name.toLowerCase());
        return { ...l, tags: next.length ? JSON.stringify(next) : null };
      })
    );
    showToast(
      `${action === "add" ? "Tagged" : "Untagged"} ${data.updated ?? ids.length} lead${
        (data.updated ?? ids.length) === 1 ? "" : "s"
      } with "${name}"`
    );
    refresh();
  };

  const deleteOne = async (id: number) => {
    const response = await fetch(`/api/leads/${id}`, { method: "DELETE" });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      showToast(data.error ?? "Delete failed; the lead was not removed");
      return;
    }
    setItems((prev) => prev.filter((l) => l.id !== id));
    const next = new Set(selected);
    next.delete(id);
    setSelected(next);
    setUndoArchiveIds(data.archiveId ? [data.archiveId] : []);
    showUndoToast("Lead moved to deletion history");
    refresh();
  };

  const applyTag = async (id: number, tag: string) => {
    const lead = items.find((l) => l.id === id);
    const tags = parseTags(lead?.tags ?? null);
    const next = tags.includes(tag) ? tags.filter((t) => t !== tag) : [...tags, tag];
    await fetch(`/api/leads/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tags: next }),
    });
    setItems((prev) =>
      prev.map((l) => (l.id === id ? { ...l, tags: JSON.stringify(next) } : l))
    );
  };

  const doImport = async () => {
    setImporting(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: importText, kind: importKind }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error ?? "Import failed");
      } else {
        showToast(
          `Imported ${data.imported}` +
            (data.duplicates ? ` · ${data.duplicates} duplicates skipped` : "") +
            (data.deletedBlocked ? ` · ${data.deletedBlocked} previously deleted skipped` : "") +
            (data.suppressed ? ` · ${data.suppressed} suppressed skipped` : "") +
            (data.countryExcluded ? ` · ${data.countryExcluded} excluded-country skipped` : "") +
            (data.invalid ? ` · ${data.invalid} invalid lines` : "") +
            (data.importErrors?.length ? ` · ${data.importErrors[0]}` : "")
        );
        const needsCorrection = Boolean(data.invalid || data.importErrors?.length);
        setImportOpen(false);
        if (!needsCorrection) setImportText("");
        if (data.imported > 0) {
          setTab("new");
          refresh("new", "", limit, tagFilter);
        }
      }
    } finally {
      setImporting(false);
    }
  };

  const onEmailSaved = (id: number, email: string) => {
    setItems((prev) =>
      prev.map((l) =>
        l.id === id
          ? {
              ...l,
              email: email || null,
              status:
                email && l.status === "email_required"
                  ? "ready"
                  : !email && l.status === "ready"
                    ? "email_required"
                    : l.status,
            }
          : l
      )
    );
  };

  const tabCount = useMemo(() => {
    const m: Record<string, number> = { all: total };
    for (const t of TABS) m[t.id] = t.id === "all" ? total : (counts[t.id] ?? 0);
    return m;
  }, [counts, total]);
  const restorableHistoryIds = deletedHistory.filter((item) => !item.restoredAt).map((item) => item.id);

  return (
    <div className="app-page px-6 py-8 lg:px-10 lg:py-9">
      {/* header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.07] pb-5">
        <div>
          <div className="font-mono text-[10px] tracking-[0.35em] text-zinc-600">
            REELITY / PIPELINE
          </div>
          <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-white">
            Lead Pipeline
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Btn onClick={openDeletedHistory}>
            <History className="h-3.5 w-3.5" /> Deleted / history
          </Btn>
          <Btn variant="accent" onClick={() => { setImportKind("video"); setImportText(""); setImportOpen(true); }}>
            <ArrowDownToLine className="h-3.5 w-3.5" /> Import video URLs
          </Btn>
          <Btn onClick={() => { setImportKind("channel"); setImportText(""); setImportOpen(true); }}>
            <Users className="h-3.5 w-3.5" /> Import channel URLs
          </Btn>
        </div>
      </div>

      {/* filter tabs + search */}
      <div className="lead-status-tabs mt-5 flex flex-wrap items-center gap-2">
        {TABS.map((t) => {
          const meta = STATUS_META[t.id];
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={cx(
                "flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.15em] transition-all",
                tab === t.id
                  ? "border-accent/35 bg-accent/12 text-white shadow-[0_6px_18px_-12px_rgba(var(--color-accent-rgb),0.9)]"
                  : "border-white/[0.07] bg-white/[0.03] text-zinc-500 hover:border-white/[0.14] hover:bg-white/[0.06] hover:text-zinc-300"
              )}
            >
              {meta && tab === t.id && (
                <span className="h-1 w-1 rounded-full" style={{ background: meta.dot }} />
              )}
              {t.label}
              <span className="tnum text-zinc-600">{tabCount[t.id] ?? 0}</span>
            </button>
          );
        })}
      </div>

      {/* search + tag filter row */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <div className="flex flex-1 min-w-[260px] items-center gap-2 glass px-3 py-1.5">
          <Search className="h-3.5 w-3.5 text-zinc-600" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="search channel / email / video id / tag"
            className="w-full bg-transparent font-mono text-[11px] text-zinc-200 placeholder:text-zinc-700"
          />
          {q && (
            <button onClick={() => setQ("")} className="cursor-pointer text-zinc-600 hover:text-white">
              <X className="h-3 w-3" />
            </button>
          )}
        </div>
        <div className="flex items-center gap-2 glass px-3 py-1.5">
          <Tags className="h-3.5 w-3.5 text-zinc-600" />
          <select
            value={tagFilter}
            onChange={(e) => setTagFilter(e.target.value)}
            className="cursor-pointer bg-transparent font-mono text-[11px] text-zinc-200 outline-none"
          >
            <option value="">All tags</option>
            {availableTags.map((t) => (
              <option key={t.tag} value={t.tag} className="bg-panel text-zinc-200">
                {t.tag} ({t.count})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* sticky bulk bar — floats above the page so no scrolling is needed */}
      {selected.size > 0 && (
        <div className="animate-fade-up glass-bar sticky top-3 z-30 mt-3 flex flex-wrap items-center gap-3 px-4 py-2.5">
          <span className="font-mono text-[11px] text-accent">{selected.size} selected</span>
          <Btn variant="lime" onClick={bulkApprove} disabled={!items.some((lead) => selected.has(lead.id) && canApproveLead(lead))}>
            <CheckCheck className="h-3.5 w-3.5" /> Approve ready
          </Btn>
          <Btn variant="accent" onClick={bulkMoveToReady}>
            <ArrowRight className="h-3.5 w-3.5" /> Move to Ready
          </Btn>
          <Btn variant="ghost" onClick={bulkRequeue}>
            <RotateCcw className="h-3.5 w-3.5" /> Resume / requeue
          </Btn>
          <Btn variant="danger" onClick={bulkDelete}>
            <Trash2 className="h-3.5 w-3.5" /> Delete
          </Btn>

          {/* Bulk tagging — applies to every selected lead in one request. */}
          <div className="flex items-center gap-1.5 border-l border-white/[0.07] pl-3">
            <Tag className="h-3.5 w-3.5 text-zinc-500" />
            <input
              list="bulk-tag-options"
              value={bulkTagInput}
              onChange={(e) => setBulkTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && bulkTagInput.trim()) {
                  bulkTag("add", bulkTagInput);
                  setBulkTagInput("");
                }
              }}
              placeholder="Tag selected…"
              className="w-[130px] border border-white/[0.09] bg-void px-2 py-1 font-mono text-[10px] text-zinc-200 placeholder:text-zinc-700"
            />
            <datalist id="bulk-tag-options">
              {[...new Set([...tagVocab, ...availableTags.map((t) => t.tag)])].map((t) => (
                <option key={t} value={t} />
              ))}
            </datalist>
            <button
              onClick={() => {
                if (!bulkTagInput.trim()) return;
                bulkTag("add", bulkTagInput);
                setBulkTagInput("");
              }}
              disabled={!bulkTagInput.trim()}
              className="cursor-pointer border border-signal/40 bg-signal/10 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-signal transition-colors hover:bg-signal/20 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Add
            </button>
            <button
              onClick={() => {
                if (!bulkTagInput.trim()) return;
                bulkTag("remove", bulkTagInput);
                setBulkTagInput("");
              }}
              disabled={!bulkTagInput.trim()}
              className="cursor-pointer border border-white/[0.09] px-2 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-zinc-400 transition-colors hover:border-danger/50 hover:text-danger disabled:cursor-not-allowed disabled:opacity-40"
            >
              Remove
            </button>
          </div>

          <button
            onClick={() => setSelected(new Set())}
            className="ml-auto cursor-pointer font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-500 hover:text-white"
          >
            Clear
          </button>
        </div>
      )}

      {/* table + touch-first mobile cards */}
      <div className="mt-4 glass">
        <div className="hidden lg:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1080px] border-collapse">
            <thead>
              <tr className="border-b border-white/[0.07] text-left font-mono text-[9px] uppercase tracking-[0.22em] text-zinc-600">
                <th className="w-10 px-4 py-3">
                  <input
                    type="checkbox"
                    checked={allVisibleSelected}
                    onChange={toggleAll}
                    className="h-3.5 w-3.5 cursor-pointer accent-[#ff4d2e]"
                  />
                </th>
                <th className="px-3 py-3">Channel</th>
                <th className="px-3 py-3">Country</th>
                <th className="px-3 py-3">Source video</th>
                <th className="px-3 py-3">Metrics</th>
                <th className="px-3 py-3">Email</th>
                <th className="px-3 py-3">Tags</th>
                <th className="px-3 py-3">Outcome</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3 text-center">Approved</th>
                <th className="w-16 px-3 py-3" />
              </tr>
            </thead>
            <tbody>
              {items.map((lead) => {
                const leadTags = parseTags(lead.tags);
                return (
                  <tr
                    key={lead.id}
                    onClick={() => {
                      // Capture the offset at click time. The scroll listener
                      // also records it, but doing it here guarantees the exact
                      // position is saved even if no scroll event has fired
                      // since the row count changed.
                      sessionStorage.setItem(SCROLL_KEY, String(window.scrollY));
                      router.push(`/leads/${lead.id}`);
                    }}
                    className="cursor-pointer border-b border-white/[0.055] transition-colors last:border-b-0 hover:bg-panel2/70"
                  >
                    <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        checked={selected.has(lead.id)}
                        onChange={() => toggleOne(lead.id)}
                        className="h-3.5 w-3.5 cursor-pointer accent-[#ff4d2e]"
                      />
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-3">
                        {lead.channelThumbnail ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={lead.channelThumbnail}
                            alt=""
                            className="h-8 w-8 border border-white/[0.09] object-cover"
                          />
                        ) : (
                          <div className="flex h-8 w-8 items-center justify-center glass-2 font-display text-[11px] font-bold text-zinc-500">
                            {(lead.channelName ?? "?").slice(0, 1).toUpperCase()}
                          </div>
                        )}
                        <div>
                          <div className="max-w-[180px] truncate text-[13px] font-medium text-zinc-100">
                            {lead.channelName ?? <span className="text-zinc-600">unresolved</span>}
                          </div>
                          <div className="tnum font-mono text-[10px] text-zinc-600">
                            {lead.subscribers !== null ? `${formatNumber(lead.subscribers)} subs` : "—"}
                            {lead.variantId ? ` · variant ${lead.variantId}` : ""}
                          </div>
                          <div className="mt-1"><RoutingLabel lead={lead} /></div>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      {lead.channelCountry ? (
                        <span
                          className="glass-2 px-1.5 py-0.5 font-mono text-[10px] text-zinc-300"
                          title={lead.channelCountry}
                        >
                          {countryName(lead.channelCountry) ?? lead.channelCountry}
                        </span>
                      ) : (
                        <span className="font-mono text-[10px] text-zinc-700">—</span>
                      )}
                    </td>
                    <td className="px-3 py-3" onClick={(e) => e.stopPropagation()}>
                      {lead.videoId ? (
                        <a
                          href={lead.videoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="group flex items-center gap-1.5 font-mono text-[11px] text-zinc-500 hover:text-accent"
                        >
                          {lead.videoId}
                          <ArrowUpRight className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100" />
                        </a>
                      ) : (
                        <span className="font-mono text-[10px] text-danger">unparseable</span>
                      )}
                    </td>
                    <td className="px-3 py-3">
                      {lead.medianViews !== null ? (
                        <div className="font-mono text-[10px] leading-relaxed text-zinc-400">
                          <span className="tnum">{formatNumber(lead.medianViews)}</span> med ·{" "}
                          <span className="tnum">{formatNumber(lead.uploadFrequency ?? 0)}</span>/wk
                          {lead.trend && (
                            <span
                              className={cx(
                                "ml-1.5",
                                lead.trend === "rising"
                                  ? "text-signal"
                                  : lead.trend === "falling"
                                    ? "text-danger"
                                    : "text-zinc-600"
                              )}
                            >
                              {lead.trend === "rising" ? "▲" : lead.trend === "falling" ? "▼" : "■"}
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="font-mono text-[10px] text-zinc-700">—</span>
                      )}
                    </td>
                    <td className="px-3 py-3" onClick={(e) => e.stopPropagation()}>
                      <EmailCell lead={lead} onSaved={onEmailSaved} />
                    </td>
                    <td className="px-3 py-3" onClick={(e) => e.stopPropagation()}>
                      <div className="flex flex-wrap gap-1">
                        {leadTags.length === 0 && (
                          <span className="font-mono text-[10px] text-zinc-700">—</span>
                        )}
                        {leadTags.map((t) => (
                          <button
                            key={t}
                            onClick={() => applyTag(lead.id, t)}
                            title="Click to remove this tag"
                            style={tagChipStyle(t, tagColors)}
                            className="cursor-pointer border px-1.5 py-0.5 font-mono text-[9px] transition-colors hover:border-danger hover:text-danger"
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      {lead.status === "sent" ? (
                        <div className="flex flex-wrap gap-1.5">
                          {lead.openedAt ? (
                            <span className="border border-sky-500/30 bg-sky-500/10 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-sky-300">
                              Opened
                            </span>
                          ) : (
                            <span
                              className="font-mono text-[9px] text-zinc-600"
                              title="Image blocking can hide a real open — this only means no open was recorded"
                            >
                              no open recorded
                            </span>
                          )}
                          {lead.repliedAt && (
                            <span className="border border-signal/30 bg-signal/10 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-signal">
                              Replied
                            </span>
                          )}
                          {lead.replyType === "auto_reply" && (
                            <span className="glass-2 px-1.5 py-0.5 font-mono text-[9px] text-zinc-400">
                              Auto-reply
                            </span>
                          )}
                          {lead.replyType === "out_of_office" && (
                            <span className="glass-2 px-1.5 py-0.5 font-mono text-[9px] text-zinc-400">
                              Out of office
                            </span>
                          )}
                          {lead.bouncedAt && (
                            <span className="border border-danger/30 bg-danger/10 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-danger">
                              Bounced
                            </span>
                          )}
                          {lead.unsubscribedAt && (
                            <span className="border border-warn/30 bg-warn/10 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-warn">
                              Unsubscribed
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="font-mono text-[9px] text-zinc-700">—</span>
                      )}
                    </td>
                    <td className="px-3 py-3">
                      <StatusPill status={lead.status} />
                      {lead.error && (
                        <div
                          className="mt-1 max-w-[180px] truncate font-mono text-[9px] text-danger/70"
                          title={lead.error}
                        >
                          {lead.error}
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-3 text-center" onClick={(e) => e.stopPropagation()}>
                      <Toggle
                        checked={lead.approved}
                        disabled={!canApproveLead(lead)}
                        onChange={async (v) => {
                          const response = await fetch(`/api/leads/${lead.id}`, {
                            method: "PATCH",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ approved: v }),
                          });
                          const data = await response.json().catch(() => ({}));
                          if (!response.ok) {
                            showToast(data.error ?? "This lead is not ready for approval.");
                            return;
                          }
                          setItems((prev) =>
                            prev.map((l) => (l.id === lead.id ? { ...l, approved: v } : l))
                          );
                        }}
                      />
                    </td>
                    <td className="px-3 py-3" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => deleteOne(lead.id)}
                          title="Delete lead"
                          className="cursor-pointer text-zinc-700 transition-colors hover:text-danger"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                        <a
                          href={`/leads/${lead.id}`}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(event) => event.stopPropagation()}
                          aria-label={`Open ${lead.channelName ?? "lead"} in a new tab`}
                          title="Open lead in a new tab"
                          className="flex h-8 w-8 items-center justify-center text-zinc-600 transition-colors hover:text-accent"
                        >
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        </div>
        <div className="mobile-lead-list grid gap-2 p-3 lg:hidden">
          {items.length > 0 && (
            <button
              type="button"
              onClick={toggleAll}
              aria-pressed={allVisibleSelected}
              className="flex min-h-11 items-center gap-2 border border-white/[0.08] bg-white/[0.025] px-3 text-left font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-400 active:bg-white/[0.06]"
            >
              <span className={cx(
                "flex h-4 w-4 items-center justify-center border text-[10px]",
                allVisibleSelected ? "border-accent bg-accent text-white" : "border-zinc-600"
              )} aria-hidden="true">
                {allVisibleSelected ? "✓" : ""}
              </span>
              {allVisibleSelected ? "Clear selection" : `Select all ${items.length} shown`}
            </button>
          )}
          {items.map((lead) => (
            <article
              key={lead.id}
              onClick={() => {
                sessionStorage.setItem(SCROLL_KEY, String(window.scrollY));
                router.push(`/leads/${lead.id}`);
              }}
              role="link"
              tabIndex={0}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  sessionStorage.setItem(SCROLL_KEY, String(window.scrollY));
                  router.push(`/leads/${lead.id}`);
                }
              }}
              className="glass-2 min-w-0 cursor-pointer p-3 active:bg-white/[0.06] focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
            >
              <div className="flex min-w-0 items-start gap-3">
                <input
                  type="checkbox"
                  aria-label={`Select ${lead.channelName ?? "lead"}`}
                  checked={selected.has(lead.id)}
                  onClick={(e) => e.stopPropagation()}
                  onChange={() => toggleOne(lead.id)}
                  className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-[#ff4d2e]"
                />
                {lead.channelThumbnail ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={lead.channelThumbnail} alt="" className="h-10 w-10 shrink-0 border border-white/[0.09] object-cover" />
                ) : (
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center glass font-display text-sm font-bold text-zinc-500">
                    {(lead.channelName ?? "?").slice(0, 1).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex min-w-0 items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium text-zinc-100">{lead.channelName ?? "Unresolved channel"}</div>
                      <div className="mt-1 font-mono text-[10px] text-zinc-500">
                        {lead.subscribers !== null ? `${formatNumber(lead.subscribers)} subscribers` : "Subscribers hidden"}
                        {lead.medianViews !== null ? ` · ${formatNumber(lead.medianViews)} median views` : ""}
                      </div>
                      <div className="mt-1"><RoutingLabel lead={lead} /></div>
                    </div>
                    <StatusPill status={lead.status} />
                  </div>
                  <div className="mt-2 min-w-0" onClick={(e) => e.stopPropagation()}>
                    <EmailCell lead={lead} onSaved={onEmailSaved} />
                  </div>
                  {lead.error && <div className="mt-1 truncate font-mono text-[10px] text-danger/80">{lead.error}</div>}
                  <div className="mt-2 flex items-center justify-between border-t border-white/[0.06] pt-2">
                    <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-zinc-600">Open lead details</span>
                    <a
                      href={`/leads/${lead.id}`}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(event) => event.stopPropagation()}
                      aria-label={`Open ${lead.channelName ?? "lead"} in a new tab`}
                      className="flex h-9 w-9 items-center justify-center text-zinc-600 hover:text-accent"
                    >
                      <ArrowUpRight className="h-4 w-4" />
                    </a>
                  </div>
                </div>
              </div>
            </article>
          ))}
          {!loading && items.length === 0 && (
            <div className="p-2 lg:hidden">
              <EmptyState
                title={tab === "all" ? "No leads yet" : `Nothing in "${TABS.find((t) => t.id === tab)?.label}"`}
                hint="Import a batch of qualifying video URLs from your lead generator, then run the pipeline from the Command Center."
                icon={<Inbox className="h-8 w-8" />}
              />
            </div>
          )}
        </div>
        {!loading && items.length === 0 && (
          <div className="hidden lg:block">
          <EmptyState
            title={tab === "all" ? "No leads yet" : `Nothing in "${TABS.find((t) => t.id === tab)?.label}"`}
            hint="Import a batch of qualifying video URLs from your lead generator, then run the pipeline from the Command Center."
            icon={<Inbox className="h-8 w-8" />}
          />
          </div>
        )}
        {totalCount > items.length && (
          <div className="flex items-center justify-between border-t border-white/[0.07] px-4 py-2.5">
            <span className="font-mono text-[10px] text-zinc-500">
              Showing <span className="tnum text-zinc-300">{items.length}</span> of{" "}
              <span className="tnum text-zinc-300">{totalCount}</span> leads in this view
            </span>
            <button
              onClick={() => setLimit(1000)}
              className="cursor-pointer font-mono text-[10px] uppercase tracking-[0.15em] text-accent hover:text-white"
            >
              Load up to 1,000
            </button>
          </div>
        )}
        {totalCount <= items.length && items.length > 0 && (
          <div className="border-t border-white/[0.07] px-4 py-2 font-mono text-[10px] text-zinc-600">
            {items.length} lead{items.length === 1 ? "" : "s"} in this view · nothing hidden
          </div>
        )}
      </div>

      {/* toast */}
      {toast && (
        <div className="animate-fade-up fixed bottom-6 right-6 z-50 flex max-w-[min(90vw,600px)] items-center gap-4 border border-white/[0.12] bg-panel2 px-4 py-3 font-mono text-[11px] text-zinc-200 shadow-2xl">
          <span>{toast}</span>
          {undoArchiveIds.length > 0 && (
            <button
              onClick={() => restoreArchives(undoArchiveIds)}
              disabled={restoringArchiveIds.length > 0}
              className="shrink-0 cursor-pointer text-accent hover:text-white disabled:opacity-50"
            >
              Undo
            </button>
          )}
        </div>
      )}

      {/* deleted lead archive / version history */}
      {historyOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-void/80 p-4 backdrop-blur-sm">
          <div className="animate-fade-up flex max-h-[85vh] w-full max-w-4xl flex-col border border-white/[0.12] bg-panel shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.28em] text-zinc-500">Lead recovery</div>
                <h2 className="mt-1 text-lg font-semibold text-white">Deleted leads · version history</h2>
              </div>
              <button onClick={() => setHistoryOpen(false)} className="cursor-pointer text-zinc-500 hover:text-white" aria-label="Close history">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="border-b border-white/[0.06] px-5 py-3 font-mono text-[10px] leading-relaxed text-zinc-500">
              Recent deletes save a full lead and researched-video snapshot. Older deleted records only have tombstone details; restoring those recreates a basic lead, which may need research again.
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto">
              {deletedHistory.length === 0 ? (
                <div className="p-10 text-center font-mono text-[11px] text-zinc-600">No deletion history yet.</div>
              ) : deletedHistory.map((item) => (
                <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.05] px-5 py-3 last:border-0">
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium text-zinc-200">{item.channelName ?? item.channelUrl ?? `Lead #${item.leadId ?? "?"}`}</div>
                    <div className="mt-1 truncate font-mono text-[10px] text-zinc-500">
                      {item.email ?? "No email saved"} · {new Date(item.deletedAt).toLocaleString()} · {item.reason ?? "deleted"}
                    </div>
                    <div className="mt-1 font-mono text-[9px] uppercase tracking-[0.12em] text-zinc-600">
                      {item.restoredAt ? "Restored" : item.hasSnapshot ? "Full version snapshot" : "Legacy identity-only backup"}
                      {item.restoredAt ? ` · ${new Date(item.restoredAt).toLocaleString()}` : ""}
                    </div>
                  </div>
                  {!item.restoredAt && (
                    <Btn
                      variant="accent"
                      loading={restoringArchiveIds.includes(item.id)}
                      onClick={() => restoreArchives([item.id])}
                    >
                      <RotateCcw className="h-3.5 w-3.5" /> Restore
                    </Btn>
                  )}
                </div>
              ))}
            </div>
            <div className="flex justify-between border-t border-white/[0.07] px-5 py-3">
              <Btn
                variant="accent"
                loading={restoringArchiveIds.length > 0}
                disabled={restorableHistoryIds.length === 0}
                onClick={() => restoreArchives(restorableHistoryIds)}
              >
                <RotateCcw className="h-3.5 w-3.5" /> Restore all {restorableHistoryIds.length}
              </Btn>
              <Btn onClick={() => setHistoryOpen(false)}>Close</Btn>
            </div>
          </div>
        </div>
      )}

      {/* import modal */}
      {importOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-void/80 p-6 backdrop-blur-sm">
          <div className="animate-fade-up w-full max-w-2xl border border-white/[0.12] bg-panel">
            <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-3.5">
              <div className="font-mono text-[10px] uppercase tracking-[0.28em] text-zinc-400">
                Import {importKind === "video" ? "video" : "channel"} leads
              </div>
              <button onClick={() => setImportOpen(false)} className="cursor-pointer text-zinc-500 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-5">
              <p className="font-mono text-[11px] leading-relaxed text-zinc-500">
                {importKind === "video" ? (
                  <>One YouTube video URL per line. Optional: <span className="text-zinc-300">url, email@domain.com</span> per line. We resolve each channel to enforce channel-level deduplication and your excluded-country list.</>
                ) : (
                  <>One YouTube channel URL per line (channel ID, @handle, or /user/ URL). Optional: <span className="text-zinc-300">channel URL, email@domain.com</span>. We add one lead per channel and skip duplicates, deleted leads, suppressed emails and excluded countries.</>
                )} YouTube Data API access is required.
              </p>
              <textarea
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                rows={10}
                placeholder={importKind === "video"
                  ? "https://www.youtube.com/watch?v=dQw4w9WgXcQ\nhttps://youtu.be/abc123XYZ99, creator@gmail.com"
                  : "https://www.youtube.com/channel/UCxxxxxxxxxxxxxxxxxxxxxx\nhttps://www.youtube.com/@creator, creator@gmail.com"}
                className="mt-3 w-full border border-white/[0.09] bg-void px-3 py-2.5 font-mono text-[12px] leading-relaxed text-zinc-200 placeholder:text-zinc-700"
              />
              <div className="mt-4 flex items-center justify-between">
                <span className="font-mono text-[10px] text-zinc-600">
                  {importText.split(/\r?\n/).filter((l) => l.trim()).length} lines
                </span>
                <div className="flex gap-2">
                  <Btn onClick={() => setImportOpen(false)}>Cancel</Btn>
                  <Btn variant="accent" loading={importing} onClick={doImport} disabled={!importText.trim()}>
                    <ArrowDownToLine className="h-3.5 w-3.5" /> Import
                  </Btn>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <span className="hidden" />
    </div>
  );
}
