export interface Env {
  DB: D1Database;
  TRACKING_API_KEY: string;
  IP_SALT: string;
  FALLBACK_URL: string;
}

const GIF = new Uint8Array([
  0x47, 0x49, 0x46, 0x38, 0x39, 0x61, 0x01, 0x00, 0x01, 0x00, 0x80, 0x00, 0x00, 0xff, 0xff, 0xff,
  0x00, 0x00, 0x00, 0x21, 0xf9, 0x04, 0x01, 0x00, 0x00, 0x00, 0x00, 0x2c, 0x00, 0x00, 0x00, 0x00,
  0x01, 0x00, 0x01, 0x00, 0x00, 0x02, 0x02, 0x44, 0x01, 0x00, 0x3b,
]);

async function hashIp(ip: string, salt: string): Promise<string> {
  const msgUint8 = new TextEncoder().encode(ip + salt);
  const hashBuffer = await crypto.subtle.digest("SHA-256", msgUint8);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/**
 * LEGACY (original rule, kept for reference, no longer used).
 * It flagged Gmail's image proxy and anything containing "proxy" or "bot".
 */
function isProxy(ua: string): boolean {
  const lower = ua.toLowerCase();
  return (
    lower.includes("googleimageproxy") ||
    lower.includes("gmailImageProxy") ||
    lower.includes("microsoft outlook") ||
    lower.includes("applemail") ||
    lower.includes("proxy") ||
    lower.includes("bot")
  );
}

/**
 * Decides whether a request looks automated (flagged is_proxy=1, ignored by the app)
 * or like a real person/mail client (is_proxy=0, counted). Edit the rules here.
 *
 * - Gmail loads images through Google's image proxy when a message is viewed, so
 *   GoogleImageProxy is COUNTED. The UA is still stored in the events table, so
 *   these opens can be told apart later.
 * - Apple Mail Privacy Protection downloads the pixel for every email whether or not
 *   it is read. It has no distinctive user agent, so this is a best-effort guess based
 *   on Apple's network numbers (ASN 714 / 6185). It will not catch every Apple fetch.
 * - Known scanners and bots are flagged.
 */
function isAutomated(ua: string, asn: number | undefined): boolean {
  const lower = ua.toLowerCase();

  if (lower.includes("googleimageproxy")) return false;

  if (asn === 714 || asn === 6185) return true;

  const automated = [
    "bot",
    "crawler",
    "spider",
    "scanner",
    "barracuda",
    "proofpoint",
    "mimecast",
    "headlesschrome",
    "python-requests",
    "go-http-client",
  ];
  return automated.some((s) => lower.includes(s));
}

function timingSafeEqual(a: string, b: string): boolean {
  const enc = new TextEncoder();
  const x = enc.encode(a);
  const y = enc.encode(b);
  if (x.length !== y.length) return false;
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

async function logEvent(
  env: Env,
  e: { token: string; type: "open" | "click"; linkid: string | null; ua: string; ip: string; automated: boolean }
): Promise<void> {
  try {
    const ipHash = await hashIp(e.ip, env.IP_SALT);
    await env.DB.prepare(
      "INSERT INTO events (token, type, linkid, ts, ua, ip_hash, is_proxy) VALUES (?, ?, ?, ?, ?, ?, ?)"
    )
      .bind(e.token, e.type, e.linkid, Date.now(), e.ua, ipHash, e.automated ? 1 : 0)
      .run();
  } catch (err) {
    console.error("logEvent failed", err);
  }
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname;
    const ua = request.headers.get("user-agent") || "";
    const ip = request.headers.get("cf-connecting-ip") || "";
    const asn = Number((request as any).cf?.asn) || undefined;
    const automated = isAutomated(ua, asn);

    // 1. Pixel Open: /o/<token>.gif (never fails, never needs auth)
    const openMatch = path.match(/^\/o\/([a-zA-Z0-9_-]{16,})\.gif$/);
    if (openMatch) {
      ctx.waitUntil(
        logEvent(env, { token: openMatch[1], type: "open", linkid: null, ua, ip, automated })
      );
      return new Response(GIF, {
        headers: {
          "Content-Type": "image/gif",
          "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
        },
      });
    }

    // 2. Link Click: /c/<token>/<linkid> (always redirects, even if the DB fails)
    const clickMatch = path.match(/^\/c\/([a-zA-Z0-9_-]{16,})\/([a-zA-Z0-9_-]+)$/);
    if (clickMatch) {
      const token = clickMatch[1];
      const linkId = clickMatch[2];
      let target = env.FALLBACK_URL;
      try {
        const link = await env.DB.prepare("SELECT url FROM links WHERE token = ? AND linkid = ?")
          .bind(token, linkId)
          .first<{ url: string }>();
        if (link?.url) target = link.url;
      } catch (err) {
        console.error("link lookup failed", err);
      }
      ctx.waitUntil(logEvent(env, { token, type: "click", linkid: linkId, ua, ip, automated }));
      return Response.redirect(target, 302);
    }

    // 3. Health: /health
    if (path === "/health") {
      try {
        const last24h = Date.now() - 24 * 3600 * 1000;
        const stats = await env.DB.prepare("SELECT COUNT(*) as c FROM events WHERE ts > ?")
          .bind(last24h)
          .first<{ c: number }>();
        return Response.json({ ok: true, events_24h: stats?.c || 0 });
      } catch (err) {
        return Response.json({ ok: false, error: "database unavailable" }, { status: 500 });
      }
    }

    // 4. Authenticated API
    const auth = request.headers.get("Authorization") ?? "";
    if (!env.TRACKING_API_KEY || !timingSafeEqual(auth, `Bearer ${env.TRACKING_API_KEY}`)) {
      return new Response("Unauthorized", { status: 401 });
    }

    // GET /api/events?after=<id>&limit=500
    if (path === "/api/events" && request.method === "GET") {
      const after = Number.parseInt(url.searchParams.get("after") ?? "0", 10) || 0;
      const limit = Math.min(
        500,
        Math.max(1, Number.parseInt(url.searchParams.get("limit") ?? "100", 10) || 100)
      );
      const events = await env.DB.prepare("SELECT * FROM events WHERE id > ? ORDER BY id ASC LIMIT ?")
        .bind(after, limit)
        .all();
      return Response.json(events.results);
    }

    // POST /api/links { token, linkid (or linkId), url }
    if (path === "/api/links" && request.method === "POST") {
      const body = (await request.json().catch(() => null)) as any;
      const token = typeof body?.token === "string" ? body.token : "";
      const linkid = String(body?.linkid ?? body?.linkId ?? "");
      const rawDest = body?.url ?? body?.destination;
      const dest = typeof rawDest === "string" ? rawDest : "";
      if (!token || !linkid || !dest) {
        return Response.json(
          { ok: false, error: "token, linkid and url are required" },
          { status: 400 }
        );
      }
      let parsed: URL;
      try {
        parsed = new URL(dest);
      } catch {
        return Response.json({ ok: false, error: "url is not valid" }, { status: 400 });
      }
      if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
        return Response.json({ ok: false, error: "url must be http or https" }, { status: 400 });
      }
      await env.DB.prepare("INSERT OR REPLACE INTO links (token, linkid, url) VALUES (?, ?, ?)")
        .bind(token, linkid, parsed.toString())
        .run();
      return Response.json({ ok: true });
    }

    // POST /api/purge { before }
    if (path === "/api/purge" && request.method === "POST") {
      const body = (await request.json().catch(() => null)) as any;
      const before = Number(body?.before);
      if (!Number.isFinite(before)) {
        return Response.json({ ok: false, error: "before must be a timestamp" }, { status: 400 });
      }
      await env.DB.prepare("DELETE FROM events WHERE ts < ?").bind(before).run();
      return Response.json({ ok: true });
    }

    return new Response("Not Found", { status: 404 });
  },
};