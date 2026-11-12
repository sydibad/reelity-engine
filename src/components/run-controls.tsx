"use client";

import { useRef, useState } from "react";
import { Play, Square, Zap, ChevronRight } from "lucide-react";
import { Btn, cx, ProgressBar } from "@/components/ui";
import type { StageResultPayload, StatsPayload } from "@/lib/constants";

interface RunningState {
  stage: string;
  label: string;
  done: number;
  totalAtStart: number;
  failed: number;
}

const STAGES = [
  {
    id: "research",
    num: "01",
    label: "Research",
    desc: "Video URL → channel, subs, last 20 videos, metrics + Shorts split",
    needs: "youtube" as const,
    eligible: (s: StatsPayload | null) =>
      (s?.counts.new ?? 0) +
      // Thin sheet-imported leads also need enrichment when it is enabled.
      (s?.integrations?.sheet && !s.integrations.sheetReuse ? (s?.enrichQueue ?? 0) : 0),
  },
  {
    id: "generate",
    num: "02",
    label: "Analyze + Write",
    desc: "Gemini qualifies the prospect and writes the cold email",
    needs: "gemini" as const,
    eligible: (s: StatsPayload | null) => s?.counts.researched ?? 0,
  },
  {
    id: "draft",
    num: "03",
    label: "Create Drafts",
    desc: "Approved leads → Gmail drafts, ready for your review",
    needs: "gmail" as const,
    eligible: (s: StatsPayload | null) => s?.approvedReady ?? 0,
  },
  {
    id: "send",
    num: "04",
    label: "Send Approved",
    desc: "Fires approved drafts, respecting the daily send limit",
    needs: "gmail" as const,
    eligible: (s: StatsPayload | null) =>
      (s?.counts.drafted ?? 0) + (s?.approvedReady ?? 0),
  },
];

const NEEDS_LABEL: Record<string, string> = {
  youtube: "YouTube API key",
  llm: "AI engine",
  gemini: "Gemini API key",
  gmail: "Gmail connection",
};

export function RunControls({
  stats,
  onRefresh,
}: {
  stats: StatsPayload | null;
  onRefresh: () => Promise<void> | void;
}) {
  const [running, setRunning] = useState<RunningState | null>(null);
  const [lastErrors, setLastErrors] = useState<string[]>([]);
  const stopRef = useRef(false);

  const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

  const runLoop = async (stage: string, label: string): Promise<boolean> => {
    const eligibleStart =
      STAGES.find((s) => s.id === stage)?.eligible(stats) ?? 0;
    setRunning({ stage, label, done: 0, totalAtStart: Math.max(eligibleStart, 1), failed: 0 });
    setLastErrors([]);

    let hardFail = false;
    // loop batches until nothing remains
    for (let i = 0; i < 500; i++) {
      if (stopRef.current) break;
      let data: StageResultPayload | null = null;
      try {
        const res = await fetch("/api/pipeline", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ stage }),
        });
        data = await res.json();
        if (!res.ok) {
          setLastErrors([data && (data as { error?: string }).error ? String((data as { error?: string }).error) : "Pipeline request failed"]);
          hardFail = true;
          break;
        }
      } catch {
        setLastErrors(["Network error while running the pipeline."]);
        hardFail = true;
        break;
      }
      if (!data) break;

      setRunning((r) =>
        r
          ? {
              ...r,
              done: r.done + (data?.processed ?? 0),
              failed: r.failed + (data?.failed ?? 0),
            }
          : r
      );
      if (data.errors?.length) {
        setLastErrors((prev) =>
          [...prev, ...data!.errors.map((e) => `#${e.leadId}: ${e.message}`)].slice(-4)
        );
      }
      await onRefresh();
      if (data.limitReached) break;
      if ((data.remaining ?? 0) === 0 || (data.processed ?? 0) === 0) break;
      await sleep(500);
    }
    return !hardFail;
  };

  const start = async (stage: string, label: string) => {
    stopRef.current = false;
    await runLoop(stage, label);
    setRunning(null);
    await onRefresh();
  };

  const startFull = async () => {
    stopRef.current = false;
    setRunning({ stage: "full", label: "Full pipeline", done: 0, totalAtStart: Math.max(stats?.counts.new ?? 0, 1), failed: 0 });
    await runLoop("research", "Research");
    if (!stopRef.current) await runLoop("generate", "Analyze + Write");
    setRunning(null);
    await onRefresh();
  };

  const integrationOk = (needs: string) =>
    stats?.integrations
      ? Boolean(
          stats.integrations[needs as keyof NonNullable<StatsPayload["integrations"]>]
        )
      : false;

  const fullDisabled =
    !stats?.integrations ||
    (!stats.integrations.youtube && (stats.counts.new ?? 0) > 0) ||
    !stats.integrations.llmReady ||
    (stats.counts.new ?? 0) + (stats.counts.researched ?? 0) === 0;

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4">
        {STAGES.map((stage, i) => {
          const eligible = stage.eligible(stats);
          const ready = integrationOk(stage.needs);
          const isRunning = running?.stage === stage.id;
          return (
            <div
              key={stage.id}
              className={cx(
                "relative border-r border-line p-4 last:border-r-0 max-xl:border-b max-xl:[&:nth-child(2n)]:border-r-0",
                i === 0 && "max-xl:border-l-0"
              )}
            >
              <div className="flex items-start justify-between">
                <span className="font-mono text-[10px] tracking-[0.3em] text-zinc-600">
                  {stage.num}
                </span>
                <span
                  className={cx(
                    "font-mono text-[10px] uppercase tracking-[0.15em]",
                    ready ? "text-signal" : "text-zinc-600"
                  )}
                >
                  {ready ? `${eligible} queued` : `needs ${NEEDS_LABEL[stage.needs]}`}
                </span>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <span className="font-display text-sm font-semibold text-white">
                  {stage.label}
                </span>
                {isRunning && (
                  <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-accent" />
                )}
              </div>
              <p className="mt-1 min-h-[30px] font-mono text-[10px] leading-relaxed text-zinc-600">
                {stage.desc}
              </p>
              <Btn
                variant={isRunning ? "danger" : "ghost"}
                className="mt-3 w-full"
                disabled={!ready || (Boolean(running) && !isRunning)}
                onClick={() => {
                  if (isRunning) {
                    stopRef.current = true;
                  } else {
                    void start(stage.id, stage.label);
                  }
                }}
              >
                {isRunning ? (
                  <>
                    <Square className="h-3 w-3" /> Stop
                  </>
                ) : (
                  <>
                    <Play className="h-3 w-3" /> Run · {eligible}
                  </>
                )}
              </Btn>
            </div>
          );
        })}
      </div>

      {/* full pipeline bar */}
      <div className="border-t border-line">
        {running ? (
          <div className="px-4 py-3">
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.15em]">
              <span className="flex items-center gap-2 text-accent">
                <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-accent" />
                Running: {running.label}
              </span>
              <span className="tnum text-zinc-400">
                {running.done} processed
                {running.failed > 0 && (
                  <span className="text-danger"> · {running.failed} failed</span>
                )}
              </span>
            </div>
            <div className="mt-2">
              <ProgressBar value={running.done} max={running.totalAtStart} />
            </div>
            {lastErrors.length > 0 && (
              <div className="mt-2 max-h-16 overflow-y-auto font-mono text-[10px] text-danger/80">
                {lastErrors.map((e, i) => (
                  <div key={i}>{e}</div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <button
            onClick={() => void startFull()}
            disabled={fullDisabled}
            className="group flex w-full cursor-pointer items-center justify-center gap-3 px-4 py-3.5 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-accent transition-colors hover:bg-accent/5 disabled:cursor-not-allowed disabled:text-zinc-700"
          >
            <Zap className="h-3.5 w-3.5" />
            Run full pipeline — research + write (
            {(stats?.counts.new ?? 0) + (stats?.counts.researched ?? 0)} queued)
            <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
          </button>
        )}
      </div>
    </div>
  );
}
