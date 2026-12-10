import {
  getDiscoveryConfig,
  getDiscoveryRuns,
  normalizeDiscoveryConfig,
  runDiscovery,
  saveDiscoveryConfig,
} from "@/lib/discovery";
import { describeError } from "@/lib/errors";
import { runFullAutomation } from "@/lib/scheduler";
import { logActivityForRequest } from "@/lib/activity";

export const dynamic = "force-dynamic";
export const maxDuration = 600;

export async function GET() {
  try {
    const [config, runs] = await Promise.all([
      getDiscoveryConfig(),
      getDiscoveryRuns(20),
    ]);
    return Response.json({ config, runs });
  } catch (e) {
    return Response.json({ error: describeError(e) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const action = String(body?.action ?? "run");

    if (action === "save") {
      const config = normalizeDiscoveryConfig(body?.config);
      await saveDiscoveryConfig(config);
      await logActivityForRequest(request, "Updated discovery configuration", { stage: "discovery" });
      return Response.json({ ok: true, config });
    }

    if (action === "run") {
      const config = normalizeDiscoveryConfig(body?.config);
      await saveDiscoveryConfig(config);
      const result = await runDiscovery(config, "manual");
      await logActivityForRequest(request, `Ran discovery: ${result.imported} lead${result.imported === 1 ? "" : "s"} imported`, { stage: "discovery" });
      if (body?.processAfter === true && result.imported > 0) {
        // Discovery itself is complete and returned to the UI. Continue with
        // research + batched Gemini in the background; never send email.
        void runFullAutomation("discovery", {
          skipSheet: true,
          skipDiscovery: true,
        });
      }
      return Response.json({ ok: result.status === "completed", result });
    }

    return Response.json({ error: `Unknown action "${action}"` }, { status: 400 });
  } catch (e) {
    return Response.json({ ok: false, error: describeError(e) }, { status: 200 });
  }
}
