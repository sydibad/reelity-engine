import { db } from "@/db";
import { leads, trackingEvents, settings } from "@/db/schema";
import { eq, sql, and } from "drizzle-orm";
import { getSetting, SETTING_KEYS } from "./settings";
import { logActivity } from "./activity";

export interface TrackingLink {
  id: string;
  url: string;
}

/** Generates a cryptographically strong 16-char token for tracking. */
export function generateTrackingToken(): string {
  const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  const bytes = new Uint8Array(20);
  crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => chars[b % chars.length])
    .join("");
}

function cleanBase(trackingUrl: string): string {
  return trackingUrl.trim().replace(/\/+$/, "");
}

/** Splits a matched URL into the link itself and any trailing punctuation. */
function splitUrl(raw: string): { url: string; tail: string } {
  const m = raw.match(/^(.*?)([.,;:!?)\]}]*)$/);
  return { url: m ? m[1] : raw, tail: m ? m[2] : "" };
}

/**
 * Wraps every link in the email body with a tracking URL.
 * Each distinct URL is registered with the Worker first; only links that
 * registered successfully are rewritten, so a tracking outage never breaks a link.
 */
export async function wrapLinks(
  body: string,
  token: string,
  trackingUrl: string,
  apiKey: string
): Promise<string> {
  const base = cleanBase(trackingUrl);
  const urlRe = /https?:\/\/[^\s<>"']+/g;

  const ids = new Map<string, string>(); // url -> link id
  let counter = 0;
  for (const m of body.matchAll(urlRe)) {
    const { url } = splitUrl(m[0]);
    if (!ids.has(url)) ids.set(url, `L${++counter}`);
  }
  if (ids.size === 0) return body;

  const registered = new Set<string>();
  for (const [url, linkid] of ids) {
    try {
      const res = await fetch(`${base}/api/links`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({ token, linkid, url }),
      });
      if (res.ok) {
        registered.add(url);
      } else {
        console.error(`Tracking link registration failed (HTTP ${res.status}) for ${url}`);
      }
    } catch (e) {
      console.error("Failed to register tracking link", e);
    }
  }

  return body.replace(urlRe, (raw) => {
    const { url, tail } = splitUrl(raw);
    if (!registered.has(url)) return raw;
    return `${base}/c/${token}/${ids.get(url)}${tail}`;
  });
}

/** Appends the 1x1 tracking pixel to an HTML email body. */
export function appendPixel(html: string, token: string, trackingUrl: string): string {
  const base = cleanBase(trackingUrl);
  const pixel = `<img src="${base}/o/${token}.gif" width="1" height="1" style="display:none !important;" />`;
  if (html.includes("</body>")) {
    return html.replace("</body>", `${pixel}</body>`);
  }
  return `${html}${pixel}`;
}

/** Pulls new tracking events from the Cloudflare Worker. */
export async function syncTrackingEvents() {
  const rawUrl = await getSetting(SETTING_KEYS.trackingDomain);
  const apiKey = await getSetting(SETTING_KEYS.trackingApiKey);
  if (!rawUrl || !apiKey) return;
  const trackingUrl = cleanBase(rawUrl);

  const lastIdRaw = await getSetting(SETTING_KEYS.trackingSyncCursor);
  const lastId = parseInt(lastIdRaw ?? "0", 10) || 0;

  try {
    const res = await fetch(`${trackingUrl}/api/events?after=${lastId}&limit=500`, {
      headers: { Authorization: `Bearer ${apiKey}` },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const events = (await res.json()) as any[];

    if (events.length === 0) return;

    let highestId = lastId;
    for (const e of events) {
      highestId = Math.max(highestId, e.id);

      // 1. Log locally
      await db.insert(trackingEvents).values({
        token: e.token,
        type: e.type,
        linkId: e.linkid,
        ts: new Date(e.ts),
        ua: e.ua,
        isProxy: e.is_proxy === 1,
        ipHash: e.ip_hash,
      });

      // 2. Update lead status (automated/proxy hits are stored but not counted)
      if (e.is_proxy === 1) continue;

      const [lead] = await db
        .select()
        .from(leads)
        .where(eq(leads.trackingToken, e.token))
        .limit(1);

      if (lead) {
        const patch: any = { updatedAt: new Date() };
        // Hits seconds after sending are mail scanners/prefetchers, not people.
        const MIN_SECONDS_AFTER_SEND = 30;
        const tooSoon =
          !!lead.sentAt && new Date(e.ts).getTime() - new Date(lead.sentAt).getTime() < MIN_SECONDS_AFTER_SEND * 1000;

        if (e.type === "open" && !lead.openedAt && !tooSoon) {
          patch.openedAt = new Date(e.ts);
        }
        if (e.type === "click" && !lead.clickedAt && !tooSoon) {
          patch.clickedAt = new Date(e.ts);
        }
        await db.update(leads).set(patch).where(eq(leads.id, lead.id));
      }
    }

    await db
      .insert(settings)
      .values({ key: SETTING_KEYS.trackingSyncCursor, value: String(highestId) })
      .onConflictDoUpdate({
        target: settings.key,
        set: { value: String(highestId) },
      });

    await logActivity(`Synced ${events.length} tracking events from Cloudflare`, {
      level: "info",
      stage: "tracking",
    });
  } catch (e) {
    console.error("Tracking sync failed", e);
  }
}