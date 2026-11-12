import { buildAuthUrl } from "@/lib/gmail";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const origin = new URL(request.url).origin;
  const url = await buildAuthUrl(origin);
  if (!url) {
    return Response.redirect(`${origin}/settings?gmail=missing_credentials`, 302);
  }
  return Response.redirect(url, 302);
}
