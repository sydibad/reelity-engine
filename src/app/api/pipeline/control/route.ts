import {
  finishPipelineRun,
  getPipelineRun,
  heartbeatPipelineRun,
  requestPipelineStop,
  startPipelineRun,
} from "@/lib/pipeline-run-store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return Response.json({ run: await getPipelineRun() });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Could not read pipeline status" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    switch (body?.action) {
      case "start": {
        const stage = String(body.stage ?? "");
        const label = String(body.label ?? stage).slice(0, 80);
        if (!["research", "generate", "draft", "send", "full"].includes(stage)) {
          return Response.json({ error: "A valid pipeline stage is required." }, { status: 400 });
        }
        const result = await startPipelineRun({
          stage,
          label,
          totalAtStart: Number.isFinite(body.totalAtStart) ? Number(body.totalAtStart) : 1,
        });
        return Response.json(result, { status: result.started ? 200 : 409 });
      }
      case "heartbeat": {
        const runId = String(body.runId ?? "");
        if (!runId) return Response.json({ error: "runId is required." }, { status: 400 });
        return Response.json({ run: await heartbeatPipelineRun(runId, body.stage ? String(body.stage) : undefined) });
      }
      case "stop":
        return Response.json({ run: await requestPipelineStop() });
      case "finish": {
        const runId = String(body.runId ?? "");
        if (!runId) return Response.json({ error: "runId is required." }, { status: 400 });
        return Response.json({ run: await finishPipelineRun(runId, body.failed === true) });
      }
      default:
        return Response.json({ error: "Unknown pipeline-control action." }, { status: 400 });
    }
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Pipeline control failed" }, { status: 500 });
  }
}
