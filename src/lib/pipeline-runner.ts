"use client";

import type { StageResultPayload, StatsPayload } from "@/lib/constants";

export interface RunningState {
  stage: string;
  label: string;
  done: number;
  totalAtStart: number;
  failed: number;
}

export interface SharedPipelineRun {
  runId: string;
  status: "running" | "stopping" | "completed" | "stopped" | "interrupted" | "failed";
  stage: string;
  label: string;
  done: number;
  totalAtStart: number;
  failed: number;
  stopRequested: boolean;
  lastErrors: string[];
  startedAt: string;
  updatedAt: string;
  finishedAt: string | null;
}

export interface PipelineRunnerSnapshot {
  run: SharedPipelineRun | null;
  running: RunningState | null;
  lastErrors: string[];
}

const SERVER_SNAPSHOT: PipelineRunnerSnapshot = { run: null, running: null, lastErrors: [] };
let snapshot = SERVER_SNAPSHOT;
let activeRunId: string | null = null;
let activeRun: Promise<void> | null = null;
let stopRequested = false;
let pollTimer: ReturnType<typeof setInterval> | null = null;
let heartbeatTimer: ReturnType<typeof setInterval> | null = null;
const listeners = new Set<() => void>();
const refreshers = new Set<() => Promise<void> | void>();

function asSnapshot(run: SharedPipelineRun | null): PipelineRunnerSnapshot {
  const isRunning = Boolean(run && (run.status === "running" || run.status === "stopping"));
  return {
    run,
    running: isRunning && run ? {
      stage: run.stage,
      label: run.label,
      done: run.done,
      totalAtStart: run.totalAtStart,
      failed: run.failed,
    } : null,
    lastErrors: run?.lastErrors ?? [],
  };
}

function publish(next: PipelineRunnerSnapshot) {
  snapshot = next;
  listeners.forEach((listener) => listener());
}

function publishRun(run: SharedPipelineRun | null) {
  if (run?.runId === activeRunId) stopRequested = run.stopRequested || run.status === "stopping";
  publish(asSnapshot(run));
}

export function getPipelineRunnerSnapshot(): PipelineRunnerSnapshot {
  return snapshot;
}

export function getPipelineRunnerServerSnapshot(): PipelineRunnerSnapshot {
  return SERVER_SNAPSHOT;
}

async function syncPipelineRun(): Promise<SharedPipelineRun | null> {
  try {
    const response = await fetch("/api/pipeline/control", { cache: "no-store" });
    const data = await response.json();
    if (response.ok) publishRun(data.run ?? null);
    return data.run ?? null;
  } catch {
    return snapshot.run;
  }
}

function ensurePolling() {
  if (pollTimer || typeof window === "undefined") return;
  void syncPipelineRun();
  pollTimer = setInterval(() => void syncPipelineRun(), 2000);
  window.addEventListener("focus", () => void syncPipelineRun());
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") void syncPipelineRun();
  });
}

export function subscribePipelineRunner(listener: () => void): () => void {
  listeners.add(listener);
  ensurePolling();
  return () => {
    listeners.delete(listener);
    // Keep the lightweight poller while an app view is mounted. The root-level
    // status strip normally stays mounted across route changes.
  };
}

export function registerPipelineRefresh(refresh: () => Promise<void> | void): () => void {
  refreshers.add(refresh);
  return () => refreshers.delete(refresh);
}

async function refreshActiveViews() {
  await Promise.all([...refreshers].map(async (refresh) => {
    try {
      await refresh();
    } catch {
      // A dashboard refresh is helpful but must never fail the pipeline task.
    }
  }));
}

async function postControl(body: Record<string, unknown>): Promise<any> {
  const response = await fetch("/api/pipeline/control", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (data.run) publishRun(data.run);
  if (!response.ok && response.status !== 409) throw new Error(data.error ?? "Pipeline control request failed");
  return data;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function runStage(runId: string, stage: string, label: string, total: number): Promise<void> {
  await postControl({ action: "heartbeat", runId, stage });
  publish({
    ...snapshot,
    running: { stage, label, done: snapshot.run?.done ?? 0, totalAtStart: Math.max(total, 1), failed: snapshot.run?.failed ?? 0 },
  });

  for (let i = 0; i < 500; i++) {
    if (stopRequested) break;
    let data: StageResultPayload & { run?: SharedPipelineRun; stopRequested?: boolean };
    try {
      const response = await fetch("/api/pipeline", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stage, runId }),
      });
      data = await response.json();
      if (data.run) publishRun(data.run);
      if (!response.ok) {
        const error = data && "error" in data ? String(data.error) : "Pipeline request failed";
        publish({ ...snapshot, lastErrors: [...snapshot.lastErrors, error].slice(-4) });
        break;
      }
    } catch {
      publish({ ...snapshot, lastErrors: [...snapshot.lastErrors, "Network error while running the pipeline."].slice(-4) });
      break;
    }

    if (data.errors?.length) {
      publish({
        ...snapshot,
        lastErrors: [...snapshot.lastErrors, ...data.errors.map((error) => `#${error.leadId}: ${error.message}`)].slice(-4),
      });
    }
    await refreshActiveViews();
    if (data.stopRequested || stopRequested || data.limitReached || (data.remaining ?? 0) === 0 || (data.processed ?? 0) === 0) break;
    await sleep(500);
  }
}

async function executeRun(run: SharedPipelineRun, full: boolean, researchTotal: number, generationTotal: number) {
  activeRunId = run.runId;
  stopRequested = run.stopRequested;
  heartbeatTimer = setInterval(() => {
    void postControl({ action: "heartbeat", runId: run.runId }).catch(() => undefined);
  }, 12_000);
  let failed = false;
  try {
    if (full) {
      await runStage(run.runId, "research", "Research", researchTotal);
      if (!stopRequested) await runStage(run.runId, "generate", "Analyze + Write", generationTotal);
    } else {
      await runStage(run.runId, run.stage, run.label, run.totalAtStart);
    }
  } catch (error) {
    failed = true;
    publish({ ...snapshot, lastErrors: [...snapshot.lastErrors, error instanceof Error ? error.message : "Pipeline task failed"].slice(-4) });
  } finally {
    if (heartbeatTimer) clearInterval(heartbeatTimer);
    heartbeatTimer = null;
    try {
      await postControl({ action: "finish", runId: run.runId, failed });
    } catch {
      await syncPipelineRun();
    }
    activeRunId = null;
    activeRun = null;
    stopRequested = false;
    await refreshActiveViews();
  }
}

async function beginRun(stage: string, label: string, total: number, full: boolean, generationTotal = 0) {
  if (activeRun) return;
  try {
    const data = await postControl({ action: "start", stage: full ? "full" : stage, label, totalAtStart: total });
    const run = data.run as SharedPipelineRun | undefined;
    if (!run || !data.started) {
      await syncPipelineRun();
      return;
    }
    publishRun(run);
    activeRun = executeRun(run, full, total, generationTotal);
    await activeRun;
  } catch (error) {
    publish({ ...snapshot, lastErrors: [error instanceof Error ? error.message : "Could not start pipeline"] });
  }
}

export function startPipelineStage(stage: string, label: string, eligible: number): void {
  void beginRun(stage, label, eligible, false);
}

export function startFullPipeline(stats: StatsPayload | null): void {
  void beginRun("full", "Full pipeline", stats?.counts.new ?? 0, true, stats?.counts.researched ?? 0);
}

/** Server-backed, cooperative Stop: every device and tab sees this request. */
export function stopPipeline(): void {
  if (snapshot.run?.status === "running" || snapshot.run?.status === "stopping") {
    stopRequested = true;
    void postControl({ action: "stop" }).catch(() => void syncPipelineRun());
  }
}
