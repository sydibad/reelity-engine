import { NextRequest, NextResponse } from "next/server";
import { assertAuthConfiguration, auth } from "@/lib/auth";
import { canAccessApi, firstPermittedPage, getPagePermission } from "@/lib/access-control";
import { getUserPermissions } from "@/lib/user-permissions";

const PUBLIC_PATHS = ["/sign-in", "/reset-password", "/u", "/api/auth", "/api/health", "/api/unsubscribe"];
const ADMIN_PAGE_PREFIXES = ["/settings", "/users"];
const ADMIN_API_PREFIXES = [
  "/api/settings",
  "/api/sheets",
  "/api/gmail",
  "/api/variants",
  "/api/users",
];

function isPublicPath(pathname: string) {
  return PUBLIC_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

function isUnder(pathname: string, prefix: string) {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (isPublicPath(pathname)) return NextResponse.next();

  try {
    assertAuthConfiguration();
    const session = await auth.api.getSession({ headers: request.headers });
    const isApi = pathname.startsWith("/api/");
    if (!session) {
      if (isApi) return Response.json({ error: "Authentication required" }, { status: 401 });
      const signIn = new URL("/sign-in", request.url);
      signIn.searchParams.set("callbackURL", `${pathname}${request.nextUrl.search}`);
      return NextResponse.redirect(signIn);
    }

    if (isApi && !["GET", "HEAD", "OPTIONS"].includes(request.method)) {
      const configuredOrigins = [
        ...(process.env.BETTER_AUTH_URL ? [process.env.BETTER_AUTH_URL] : [request.nextUrl.origin]),
        ...(process.env.AUTH_TRUSTED_ORIGINS?.split(",").map((origin) => origin.trim()).filter(Boolean) ?? []),
      ];
      const allowedOrigins = new Set(configuredOrigins.flatMap((origin) => {
        try { return [new URL(origin).origin]; } catch { return []; }
      }));
      const origin = request.headers.get("origin");
      if (origin) {
        try {
          if (!allowedOrigins.has(new URL(origin).origin)) {
            return Response.json({ error: "Cross-origin request denied" }, { status: 403 });
          }
        } catch {
          return Response.json({ error: "Invalid request origin" }, { status: 403 });
        }
      }
      if (request.headers.get("sec-fetch-site") === "cross-site") {
        return Response.json({ error: "Cross-site request denied" }, { status: 403 });
      }
    }

    const adminPage = ADMIN_PAGE_PREFIXES.some((prefix) => isUnder(pathname, prefix));
    const adminApi = ADMIN_API_PREFIXES.some((prefix) => isUnder(pathname, prefix));
    if ((adminPage || adminApi) && session.user.role !== "admin") {
      if (isApi) return Response.json({ error: "Administrator access required" }, { status: 403 });
      return NextResponse.redirect(new URL("/", request.url));
    }

    if (session.user.role !== "admin") {
      const permissions = await getUserPermissions(session.user.id, session.user.role ?? "user");
      if (isApi) {
        let action: string | undefined;
        let stage: string | undefined;
        if (request.method === "POST" && ["/api/discovery", "/api/pipeline", "/api/pipeline/control", "/api/automation", "/api/followups"].includes(pathname)) {
          const body = await request.clone().json().catch(() => null) as { action?: unknown; stage?: unknown } | null;
          action = typeof body?.action === "string" ? body.action : undefined;
          stage = typeof body?.stage === "string" ? body.stage : undefined;
        }
        if (!canAccessApi(pathname, request.method, action, stage, permissions)) {
          return Response.json({ error: "You do not have permission to perform this action" }, { status: 403 });
        }
      } else {
        const requiredPage = getPagePermission(pathname);
        if (requiredPage && !permissions.includes(requiredPage)) {
          const fallback = firstPermittedPage(permissions);
          if (fallback) return NextResponse.redirect(new URL(fallback, request.url));
          return new NextResponse("Your account has no workspace pages assigned. Contact an administrator.", { status: 403 });
        }
      }
    }

    return NextResponse.next();
  } catch (error) {
    console.error("Authentication gate failed", error);
    if (pathname.startsWith("/api/")) {
      return Response.json({ error: "Authentication service unavailable" }, { status: 503 });
    }
    return new NextResponse("Authentication service unavailable", { status: 503 });
  }
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
