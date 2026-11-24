import { db } from "@/db";
import { settings } from "@/db/schema";
import { eq, sql } from "drizzle-orm";

const RUN_KEY = "__PIPELINE_ACTIVE_RUN__";
const LOCK_ID = 67293041;
const STALE_AFTER_MS = 6 * 60_000;

export type PipelineRunStatus = "running" | "stopping" | "completed" | "stopped" | "interrupted" | "failed";

export interface PipelineRunRecord {
  runId: string;
  status: PipelineRunStatus;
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

function parseRecord(value: string | null | undefined): PipelineRunRecord | null {
  if (!value) return null;
  try {
    const run = JSON.parse(value) as PipelineRunRecord;
    if (!run || typeof run.runId !== "string" || typeof run.status !== "string") return null;
    return run;
  } catch {
    return null;
  }
}

async function readStoredRun() {
  const [row] = await db.select({ value: settings.value }).from(settings).where(eq(settings.key, RUN_KEY)).limit(1);
  return parseRecord(row?.value);
}

function markInterrupted(run: PipelineRunRecord): PipelineRunRecord {
  const now = new Date().toISOString();
  return {
    ...run,
    status: "interrupted",
    stopRequested: true,
    finishedAt: now,
    updatedAt: now,
    lastErrors: [...run.lastErrors, "Runner heartbeat expired; task may have stopped before finishing."].slice(-4),
  };
}

function isActive(run: PipelineRunRecord | null): run is PipelineRunRecord {
  return Boolean(run && (run.status === "running" || run.status === "stopping"));
}

function isStale(run: PipelineRunRecord): boolean {
  return Date.now() - new Date(run.updatedAt).getTime() > STALE_AFTER_MS;
}

async function expireIfStale(): Promise<PipelineRunRecord | null> {
  return db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(${LOCK_ID})`);
    const [row] = await tx.select({ value: settings.value }).from(settings).where(eq(settings.key, RUN_KEY)).limit(1);
    const current = parseRecord(row?.value);
    if (!isActive(current) || !isStale(current)) return current;
    const expired = markInterrupted(current);
    await tx.insert(settings).values({ key: RUN_KEY, value: JSON.stringify(expired) })
      .onConflictDoUpdate({ target: settings.key, set: { value: JSON.stringify(expired) } });
    return expired;
  });
}

export async function getPipelineRun(): Promise<PipelineRunRecord | null> {
  const run = await readStoredRun();
  if (isActive(run) && isStale(run)) return expireIfStale();
  return run;
}

export async function startPipelineRun(params: { stage: string; label: string; totalAtStart: number }): Promise<{ run: PipelineRunRecord; started: boolean }> {
  return db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(${LOCK_ID})`);
    const [row] = await tx.select({ value: settings.value }).from(settings).where(eq(settings.key, RUN_KEY)).limit(1);
    let current = parseRecord(row?.value);
    if (isActive(current) && !isStale(current)) return { run: current, started: false };
    if (isActive(current) && isStale(current)) current = markInterrupted(current);
    const now = new Date().toISOString();
    const run: PipelineRunRecord = {
      runId: crypto.randomUUID(),
      status: "running",
      stage: params.stage,
      label: params.label,
      done: 0,
      totalAtStart: Math.max(1, params.totalAtStart),
      failed: 0,
      stopRequested: false,
      lastErrors: [],
      startedAt: now,
      updatedAt: now,
      finishedAt: null,
    };
    await tx.insert(settings).values({ key: RUN_KEY, value: JSON.stringify(run) })
      .onConflictDoUpdate({ target: settings.key, set: { value: JSON.stringify(run) } });
    return { run, started: true };
  });
}

export async function heartbeatPipelineRun(runId: string, stage?: string): Promise<PipelineRunRecord | null> {
  return db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(${LOCK_ID})`);
    const [row] = await tx.select({ value: settings.value }).from(settings).where(eq(settings.key, RUN_KEY)).limit(1);
    const current = parseRecord(row?.value);
    if (!isActive(current) || current.runId !== runId) return current;
    const updated: PipelineRunRecord = {
      ...current,
      stage: stage ?? current.stage,
      updatedAt: new Date().toISOString(),
    };
    await tx.insert(settings).values({ key: RUN_KEY, value: JSON.stringify(updated) })
      .onConflictDoUpdate({ target: settings.key, set: { value: JSON.stringify(updated) } });
    return updated;
  });
}

export async function updatePipelineRunProgress(runId: string, params: { stage: string; done: number; failed: number; errors?: string[] }): Promise<PipelineRunRecord | null> {
  return db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(${LOCK_ID})`);
    const [row] = await tx.select({ value: settings.value }).from(settings).where(eq(settings.key, RUN_KEY)).limit(1);
    const current = parseRecord(row?.value);
    if (!isActive(current) || current.runId !== runId) return current;
    const updated: PipelineRunRecord = {
      ...current,
      stage: params.stage,
      done: current.done + params.done,
      failed: current.failed + params.failed,
      updatedAt: new Date().toISOString(),
      lastErrors: params.errors?.length ? [...current.lastErrors, ...params.errors].slice(-4) : current.lastErrors,
    };
    await tx.insert(settings).values({ key: RUN_KEY, value: JSON.stringify(updated) })
      .onConflictDoUpdate({ target: settings.key, set: { value: JSON.stringify(updated) } });
    return updated;
  });
}

export async function requestPipelineStop(): Promise<PipelineRunRecord | null> {
  return db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(${LOCK_ID})`);
    const [row] = await tx.select({ value: settings.value }).from(settings).where(eq(settings.key, RUN_KEY)).limit(1);
    let current = parseRecord(row?.value);
    if (!isActive(current)) return current;
    if (isStale(current)) {
      current = markInterrupted(current);
      await tx.insert(settings).values({ key: RUN_KEY, value: JSON.stringify(current) })
        .onConflictDoUpdate({ target: settings.key, set: { value: JSON.stringify(current) } });
      return current;
    }
    const stopping: PipelineRunRecord = {
      ...current,
      status: "stopping",
      stopRequested: true,
      updatedAt: new Date().toISOString(),
    };
    await tx.insert(settings).values({ key: RUN_KEY, value: JSON.stringify(stopping) })
      .onConflictDoUpdate({ target: settings.key, set: { value: JSON.stringify(stopping) } });
    return stopping;
  });
}

export async function finishPipelineRun(runId: string, failed = false): Promise<PipelineRunRecord | null> {
  return db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(${LOCK_ID})`);
    const [row] = await tx.select({ value: settings.value }).from(settings).where(eq(settings.key, RUN_KEY)).limit(1);
    const current = parseRecord(row?.value);
    if (!current || current.runId !== runId) return current;
    if (!isActive(current)) return current;
    const status: PipelineRunStatus = failed ? "failed" : current.stopRequested ? "stopped" : "completed";
    const finished: PipelineRunRecord = {
      ...current,
      status,
      stopRequested: current.stopRequested || status === "failed",
      finishedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await tx.insert(settings).values({ key: RUN_KEY, value: JSON.stringify(finished) })
      .onConflictDoUpdate({ target: settings.key, set: { value: JSON.stringify(finished) } });
    return finished;
  });
}
