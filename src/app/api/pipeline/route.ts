import { runDraft, runGenerate, runResearch, runSend } from "@/lib/pipeline";
import { logActivity } from "@/lib/activity";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const stage = String(body?.stage ?? "");
    const leadIds: number[] | undefined = Array.isArray(body?.leadIds)
      ? body.leadIds.map((x: unknown) => parseInt(String(x), 10)).filter(Number.isFinite)
      : undefined;
    const limit = Number.isFinite(body?.batchSize) ? Math.min(Math.max(body.batchSize, 1), 25) : undefined;

    if (stage === "full") {
      const r1 = await runResearch({ leadIds, limit });
      const r2 = r1.succeeded > 0 ? await runGenerate({ limit }) : null;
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
    return Response.json(result);
  } catch (e) {
    const message = e instanceof Error ? e.message : "Pipeline failed";
    await logActivity(message, { level: "error", stage: "pipeline" });
    return Response.json({ error: message }, { status: 500 });
  }
}
