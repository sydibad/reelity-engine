import { timingSafeEqual } from "node:crypto";
import { exchangeCode } from "@/lib/gmail";
import { logActivityForRequest } from "@/lib/activity";

export const dynamic = "force-dynamic";

function stateCookie(value: string, origin: string) {
  const secure = new URL(origin).protocol === "https:" ? "; Secure" : "";
  return `reelity_gmail_oauth_state=${value}; HttpOnly; SameSite=Lax; Path=/api/gmail/callback; Max-Age=${value ? 600 : 0}${secure}`;
}

function settingsRedirect(origin: string, result: string, cookie = "") {
  const headers = new Headers({
    Location: `${origin}/settings?gmail=${encodeURIComponent(result)}`,
    "Cache-Control": "no-store",
  });
  if (cookie) headers.set("Set-Cookie", cookie);
  return new Response(null, { status: 302, headers });
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const origin = process.env.BETTER_AUTH_URL || url.origin;
  const providedState = url.searchParams.get("state") ?? "";
  const cookieHeader = request.headers.get("cookie") ?? "";
  const cookieState = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith("reelity_gmail_oauth_state="))
    ?.slice("reelity_gmail_oauth_state=".length) ?? "";

  let stateMatches = false;
  if (/^[a-f0-9]{64}$/i.test(providedState) && /^[a-f0-9]{64}$/i.test(cookieState)) {
    stateMatches = timingSafeEqual(Buffer.from(providedState, "hex"), Buffer.from(cookieState, "hex"));
  }
  const clearCookie = stateCookie("", origin);
  if (!stateMatches) {
    await logActivityForRequest(request, "Gmail connect rejected: invalid OAuth state", {
      level: "warn",
      stage: "settings",
    });
    return settingsRedirect(origin, "invalid_state", clearCookie);
  }

  const code = url.searchParams.get("code");
  if (url.searchParams.get("error")) return settingsRedirect(origin, "error", clearCookie);
  if (!code) return settingsRedirect(origin, "missing_code", clearCookie);

  try {
    const email = await exchangeCode(code, origin);
    await logActivityForRequest(request, `Gmail connected${email ? ` as ${email}` : ""}`, {
      level: "success",
      stage: "settings",
    });
    return settingsRedirect(origin, "connected", clearCookie);
  } catch {
    await logActivityForRequest(request, "Gmail connect failed", {
      level: "error",
      stage: "settings",
    });
    return settingsRedirect(origin, "error", clearCookie);
  }
}
