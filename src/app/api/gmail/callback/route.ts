import { exchangeCode } from "@/lib/gmail";
import { logActivity } from "@/lib/activity";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const origin = url.origin;
  const code = url.searchParams.get("code");
  const error = url.searchParams.get("error");

  if (error) {
    return Response.redirect(`${origin}/settings?gmail=error`, 302);
  }
  if (!code) {
    return Response.redirect(`${origin}/settings?gmail=missing_code`, 302);
  }
  try {
    const email = await exchangeCode(code, origin);
    await logActivity(`Gmail connected${email ? ` as ${email}` : ""}`, {
      level: "success",
      stage: "settings",
    });
    return Response.redirect(`${origin}/settings?gmail=connected`, 302);
  } catch (e) {
    await logActivity(
      `Gmail connect failed: ${e instanceof Error ? e.message : "unknown error"}`,
      { level: "error", stage: "settings" }
    );
    return Response.redirect(`${origin}/settings?gmail=error`, 302);
  }
}
