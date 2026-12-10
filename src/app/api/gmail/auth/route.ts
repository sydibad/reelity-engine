import { randomBytes } from "node:crypto";
import { buildAuthUrl } from "@/lib/gmail";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const origin = process.env.BETTER_AUTH_URL || new URL(request.url).origin;
  const state = randomBytes(32).toString("hex");
  const url = await buildAuthUrl(origin, state);
  if (!url) return Response.redirect(`${origin}/settings?gmail=missing_credentials`, 302);
  const secure = new URL(origin).protocol === "https:" ? "; Secure" : "";
  return new Response(null, {
    status: 302,
    headers: {
      Location: url,
      "Cache-Control": "no-store",
      "Set-Cookie": `reelity_gmail_oauth_state=${state}; HttpOnly; SameSite=Lax; Path=/api/gmail/callback; Max-Age=600${secure}`,
    },
  });
}
