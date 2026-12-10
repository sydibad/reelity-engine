import { toNextJsHandler } from "better-auth/next-js";
import { assertAuthConfiguration, auth } from "@/lib/auth";

export const runtime = "nodejs";
const handlers = toNextJsHandler(auth);

function unavailable(error: unknown) {
  console.error("Authentication configuration is incomplete", error);
  return Response.json({ error: "Authentication service unavailable" }, { status: 503 });
}

export async function GET(request: Request) {
  try {
    assertAuthConfiguration();
  } catch (error) {
    return unavailable(error);
  }
  return handlers.GET(request);
}

export async function POST(request: Request) {
  try {
    assertAuthConfiguration();
  } catch (error) {
    return unavailable(error);
  }
  return handlers.POST(request);
}
