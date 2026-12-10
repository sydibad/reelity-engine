import { runDraft, runGenerate, runResearch, runSend } from "@/lib/pipeline";
import { logActivityForRequest } from "@/lib/activity";
import { finishPipelineRun, getPipelineRun, heartbeatPipelineRun, updatePipelineRunProgress } from "@/lib/pipeline-run-store";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function POST(request: Request) {
  let activeRunId: string | null = null;
  try {
    const body = await request.json().catch(() => ({}));
    const stage = String(body?.stage ?? "");
    const leadIds: number[] | undefined = Array.isArray(body?.leadIds)
      ? body.leadIds.map((x: unknown) => parseInt(String(x), 10)).filter(Number.isFinite)
      : undefined;
    const limit = Number.isFinite(body?.batchSize) ? Math.min(Math.max(body.batchSize, 1), 25) : undefined;
    const runId = typeof body?.runId === "string" ? body.runId : null;
    activeRunId = runId;

    if (runId) {
      const run = await getPipelineRun();
      if (!run || run.runId !== runId || !["running", "stopping"].includes(run.status)) {
        return Response.json({ error: "This pipeline run is no longer active.", run }, { status: 409 });
      }
      if (run.stopRequested || run.status === "stopping") {
        return Response.json({
          stage,
          processed: 0,
          succeeded: 0,
          failed: 0,
          remaining: 0,
          errors: [],
          stopRequested: true,
          run,
        });
      }
      await heartbeatPipelineRun(runId, stage);
    }

    if (stage === "full") {
      const r1 = await runResearch({ leadIds, limit });
      const r2 = r1.succeeded > 0 ? await runGenerate({ limit }) : null;
      await logActivityForRequest(request, "Ran the full lead pipeline", { stage: "pipeline" });
      return Response.json({ stage, results: [r1, r2].filter(Boolean) });
    }

    let result;
    switch (stage) {
      case "research":
        result = await runResearch({ leadIds, limit });
        break;
      case "generate":
        result = await runGenerate({ leadIds, limit });
        break;
      case "draft":
        result = await runDraft({ leadIds, limit });
        break;
      case "send":
        result = await runSend({ leadIds, limit });
        break;
      default:
        return Response.json({ error: `Unknown stage "${stage}"` }, { status: 400 });
    }
    if (result) await logActivityForRequest(request, `Ran ${stage} pipeline stage`, { stage: "pipeline" });
    if (runId && result) {
      const run = await updatePipelineRunProgress(runId, {
        stage,
        done: result.processed,
        failed: result.failed,
        errors: result.errors.map((error) => `#${error.leadId}: ${error.message}`),
      });
      return Response.json({ ...result, run });
    }
    return Response.json(result);
  } catch (e) {
    const message = e instanceof Error ? e.message : "Pipeline failed";
    if (activeRunId) await finishPipelineRun(activeRunId, true).catch(() => null);
    await logActivityForRequest(request, message, { level: "error", stage: "pipeline" });
    return Response.json({ error: message }, { status: 500 });
  }
}
