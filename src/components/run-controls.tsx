"use client";

import { useEffect, useSyncExternalStore } from "react";
import { Play, Square, Zap, ChevronRight } from "lucide-react";
import { Btn, cx, ProgressBar } from "@/components/ui";
import type { StatsPayload } from "@/lib/constants";
import {
  getPipelineRunnerServerSnapshot,
  getPipelineRunnerSnapshot,
  registerPipelineRefresh,
  startFullPipeline,
  startPipelineStage,
  stopPipeline,
  subscribePipelineRunner,
} from "@/lib/pipeline-runner";

const STAGES = [
  {
    id: "research",
    num: "01",
    label: "Research",
    desc: "Video URL → channel, subs, last 20 videos, metrics + Shorts split",
    needs: "youtube" as const,
    eligible: (s: StatsPayload | null) =>
      (s?.counts.new ?? 0) +
      // Leads that never got deep metrics are always re-queued for research.
      (s?.enrichQueue ?? 0),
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
  const { run, running, lastErrors } = useSyncExternalStore(
    subscribePipelineRunner,
    getPipelineRunnerSnapshot,
    getPipelineRunnerServerSnapshot
  );

  useEffect(() => registerPipelineRefresh(onRefresh), [onRefresh]);

  const start = (stage: string, label: string) => {
    const eligible = STAGES.find((item) => item.id === stage)?.eligible(stats) ?? 0;
    startPipelineStage(stage, label, eligible);
  };

  const startFull = () => startFullPipeline(stats);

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
                "relative border-r border-white/[0.07] p-4 last:border-r-0 max-xl:border-b max-xl:[&:nth-child(2n)]:border-r-0",
                i === 0 && "max-xl:border-l-0"
              )}
            >
              <div className="flex items-start justify-between">
                <span className="text-xs font-medium text-zinc-500">
                  Step {stage.num}
                </span>
                <span
                  className={cx(
                    "text-xs font-medium",
                    ready ? "text-signal" : "text-zinc-500"
                  )}
                >
                  {ready ? `${eligible} ready` : `Needs ${NEEDS_LABEL[stage.needs]}`}
                </span>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <span className="font-sans text-[15px] font-semibold text-white">
                  {stage.label}
                </span>
                {isRunning && (
                  <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-accent" />
                )}
              </div>
              <p className="mt-1 min-h-[42px] text-[13px] leading-relaxed text-zinc-400">
                {stage.desc}
              </p>
              <Btn
                variant={isRunning ? "danger" : "ghost"}
                className="mt-3 w-full"
                disabled={!ready || (Boolean(running) && !isRunning) || (isRunning && run?.status === "stopping")}
                onClick={() => {
                  if (isRunning) {
                    stopPipeline();
                  } else {
                    void start(stage.id, stage.label);
                  }
                }}
              >
                {isRunning ? (
                  <>
                    <Square className="h-3 w-3" /> {run?.status === "stopping" ? "Stopping…" : "Stop"}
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
      <div className="border-t border-white/[0.07]">
        {running ? (
          <div className="px-4 py-3">
            <div className="flex items-center justify-between text-xs font-medium">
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
              <div className="mt-2 max-h-16 overflow-y-auto text-xs leading-relaxed text-danger/90">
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
            className="group flex w-full cursor-pointer items-center justify-center gap-3 px-4 py-3.5 text-[13px] font-medium text-accent transition-colors hover:bg-accent/5 disabled:cursor-not-allowed disabled:text-zinc-700"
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
