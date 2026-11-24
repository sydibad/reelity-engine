"use client";

import { useSyncExternalStore } from "react";
import { Square } from "lucide-react";
import { Btn, ProgressBar } from "@/components/ui";
import {
  getPipelineRunnerServerSnapshot,
  getPipelineRunnerSnapshot,
  stopPipeline,
  subscribePipelineRunner,
} from "@/lib/pipeline-runner";

export function PipelineRunIndicator() {
  const { run, running } = useSyncExternalStore(
    subscribePipelineRunner,
    getPipelineRunnerSnapshot,
    getPipelineRunnerServerSnapshot
  );
  if (!run || !running) return null;

  const stopping = run.status === "stopping" || run.stopRequested;
  const progress = run.totalAtStart > 0 ? Math.min(100, Math.round((run.done / run.totalAtStart) * 100)) : 0;

  return (
    <div className="sticky top-0 z-40 border-b border-accent/25 bg-[#101216]/95 px-4 py-2.5 shadow-[0_8px_24px_-18px_rgba(var(--color-accent-rgb),0.65)] backdrop-blur-xl sm:px-6">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <span className="flex min-w-0 flex-1 items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-accent">
          <span className="h-1.5 w-1.5 shrink-0 animate-pulse-dot rounded-full bg-accent" />
          <span className="truncate">{stopping ? "Stopping after this batch" : `Pipeline active · ${run.label}`}</span>
        </span>
        <span className="font-mono text-[10px] text-zinc-400">
          {run.stage} · {run.done} processed{run.failed > 0 ? ` · ${run.failed} failed` : ""}
        </span>
        <Btn variant="danger" className="px-3 py-1.5" disabled={stopping} onClick={stopPipeline}>
          <Square className="h-3 w-3" /> {stopping ? "Stopping…" : "Stop"}
        </Btn>
      </div>
      <div className="mt-2" aria-label={`Task progress ${progress}%`}>
        <ProgressBar value={run.done} max={run.totalAtStart} />
      </div>
    </div>
  );
}
