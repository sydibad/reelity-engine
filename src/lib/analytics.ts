// Analytics.
//
// Definitions used everywhere in the UI (single source of truth):
//   • Open rate   = unique leads with an open recorded ÷ sends.
//                   Scanner/proxy opens are reported SEPARATELY as "possible
//                   opens" and never counted in the main open rate.
//   • Click rate  = clicks ÷ sends  (the funnel is per-send, so this matches it;
//                   the label always says "of sends").
//   • Reply rate  = genuine replies ÷ sends. Auto-replies and out-of-office are
//                   reported separately and never counted as replies.
//   • Bounce rate = bounced ÷ sends (3% alert threshold).
//
// All numeric SQL casts go through ::int / ::float8 because Postgres returns
// count()/sum() as strings (the project uses drizzle's node-postgres driver,
// where db.execute(...).rows is valid — see src/db/index.ts).

import { db } from "@/db";
import { leads, suppressions, trackingEvents, trackingLinks, inboundMessages } from "@/db/schema";
import { and, eq, gte, isNotNull, lte, sql } from "drizzle-orm";
import { BOUNCE_ALERT_THRESHOLD } from "./settings";

// ---------------------------------------------------------------------------
// Date ranges
// ---------------------------------------------------------------------------

export type RangePreset =
  | "today"
  | "24h"
  | "7d"
  | "30d"
  | "90d"
  | "mtd"
  | "ytd"
  | "all"
  | "custom";

export interface ResolvedRange {
  from: Date;
  to: Date;
  label: string;
  preset: RangePreset;
  /** Days covered (for the "in the last N days" copy). */
  days: number;
}

function startOfDay(d: Date): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

function endOfDay(d: Date): Date {
  const x = new Date(d);
  x.setHours(23, 59, 59, 999);
  return x;
}

function parseDateInput(raw: string | null): Date | null {
  if (!raw) return null;
  const s = raw.trim();
  if (!s) return null;
  // YYYY-MM-DD or full ISO
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) {
    const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    return Number.isNaN(d.getTime()) ? null : d;
  }
  // YYYY-MM
  const ym = s.match(/^(\d{4})-(\d{2})$/);
  if (ym) return new Date(Number(ym[1]), Number(ym[2]) - 1, 1);
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : d;
}

/**
 * Resolves a range from query params:
 *   range=today|24h|7d|30d|90d|mtd|ytd|all   presets
 *   range=custom&from=2026-11-11&to=2026-11-11   a single day or a span
 *   range=custom&month=2026-11              a whole month ("November")
 */
export function resolveRange(params: URLSearchParams): ResolvedRange {
  const preset = (params.get("range") ?? "30d") as RangePreset;
  const now = new Date();
  const to = endOfDay(now);

  const finish = (from: Date, toDate: Date, label: string): ResolvedRange => {
    const days = Math.max(1, Math.ceil((toDate.getTime() - from.getTime()) / 86_400_000));
    return { from, to: toDate, label, preset, days };
  };

  switch (preset) {
    case "today":
      return finish(startOfDay(now), to, "today");
    case "24h":
      return finish(new Date(now.getTime() - 86_400_000), to, "last 24 hours");
    case "7d":
      return finish(startOfDay(new Date(now.getTime() - 6 * 86_400_000)), to, "last 7 days");
    case "90d":
      return finish(startOfDay(new Date(now.getTime() - 89 * 86_400_000)), to, "last 90 days");
    case "mtd":
      return finish(new Date(now.getFullYear(), now.getMonth(), 1), to, "month to date");
    case "ytd":
      return finish(new Date(now.getFullYear(), 0, 1), to, "year to date");
    case "all":
      return finish(new Date(2000, 0, 1), to, "all time");
    case "custom": {
      const month = params.get("month");
      if (month) {
        const d = parseDateInput(`${month}-01`);
        if (d) {
          const start = new Date(d.getFullYear(), d.getMonth(), 1);
          const end = endOfDay(new Date(d.getFullYear(), d.getMonth() + 1, 0));
          return finish(
            start,
            end > now ? to : end,
            start.toLocaleDateString("en-US", { month: "long", year: "numeric" })
          );
        }
      }
      const fromRaw = params.get("from");
      const toRaw = params.get("to");
      const from = startOfDay(parseDateInput(fromRaw) ?? new Date(now.getTime() - 29 * 86_400_000));
      const toDate = toRaw ? endOfDay(parseDateInput(toRaw) ?? now) : to;
      const same = from.toDateString() === toDate.toDateString();
      const label = same
        ? from.toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric" })
        : `${from.toLocaleDateString("en-US", { day: "numeric", month: "short" })} – ${toDate.toLocaleDateString(
            "en-US",
            { day: "numeric", month: "short", year: "numeric" }
          )}`;
      return finish(from, toDate < from ? to : toDate, label);
    }
    case "30d":
    default:
      return finish(startOfDay(new Date(now.getTime() - 29 * 86_400_000)), to, "last 30 days");
  }
}

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface Funnel {
  sent: number;
  opened: number; // unique leads with a recorded open
  clicked: number;
  replied: number; // genuine only
  bounced: number;
  unsubscribed: number;
  autoReplies: number;
  outOfOffice: number;
  possibleOpens: number; // scanner/proxy hits (separate, NOT in openRate)
  openRate: number;
  clickRate: number; // clicks ÷ sends
  replyRate: number; // genuine replies ÷ sends
  bounceRate: number; // bounced ÷ sends
  unsubscribeRate: number;
}

export interface NicheRow {
  niche: string;
  sent: number;
  replied: number;
  replyRate: number;
}

export interface VariantRow {
  variant: string;
  sent: number;
  replied: number;
  replyRate: number;
}

export interface LinkRow {
  linkId: string;
  label: string;
  url: string;
  clicks: number;
  uniqueLeads: number;
  clickShare: number; // % of all clicks
}

export interface DayRow {
  day: string;
  sent: number;
  replied: number;
  bounced: number;
  opened: number;
  possibleOpens: number;
}

export interface AnalyticsPayload {
  range: { from: string; to: string; label: string; preset: RangePreset; days: number };
  funnel: Funnel;
  niches: NicheRow[];
  variants: VariantRow[];
  dailyTrend: DayRow[];
  links: LinkRow[];
  bounce: { count: number; rate: number; threshold: number; alert: boolean };
  suppression: { total: number; bounceHard: number; unsubscribe: number; manual: number };
  replyBreakdown: { genuine: number; auto: number; ooo: number; hard: number; soft: number; unsubscribe: number };
  unclassifiedSent: number;
  generatedAt: string;
}

const pct = (num: number, den: number) => (den > 0 ? (num / den) * 100 : 0);

// ---------------------------------------------------------------------------
// Main computation
// ---------------------------------------------------------------------------

export async function computeAnalytics(params: URLSearchParams): Promise<AnalyticsPayload> {
  const range = resolveRange(params);
  const fromIso = range.from.toISOString();
  const toIso = range.to.toISOString();

  const sentInRange = and(
    isNotNull(leads.sentAt),
    gte(leads.sentAt, range.from),
    lte(leads.sentAt, range.to)
  );

  // ---- Funnel ------------------------------------------------------------
  const [f] = await db
    .select({
      sent: sql<number>`count(*)::int`,
      opened: sql<number>`count(${leads.openedAt})::int`,
      clicked: sql<number>`count(${leads.clickedAt})::int`,
      replied: sql<number>`count(${leads.repliedAt})::int`,
      bounced: sql<number>`count(${leads.bouncedAt})::int`,
      unsubscribed: sql<number>`count(${leads.unsubscribedAt})::int`,
      autoReplies: sql<number>`count(*) filter (where ${leads.replyType} = 'auto_reply')::int`,
      ooo: sql<number>`count(*) filter (where ${leads.replyType} = 'out_of_office')::int`,
    })
    .from(leads)
    .where(sentInRange);

  // Possible opens: tracking events flagged by the Worker as automated, or
  // suspiciously soon after the send (mail scanners/prefetchers).
  const possibleRows = await db
    .select({ c: sql<number>`count(distinct ${trackingEvents.token})::int` })
    .from(trackingEvents)
    .where(
      and(
        eq(trackingEvents.type, "open"),
        eq(trackingEvents.isProxy, true),
        gte(trackingEvents.ts, range.from),
        lte(trackingEvents.ts, range.to)
      )
    );
  const possibleOpens = possibleRows[0]?.c ?? 0;

  // Use the stored non-automated events for clicks, not only clicked_at. The
  // protected sync intentionally avoids setting clicked_at for clicks in the
  // first 30s; these real Worker events should still appear in the funnel.
  const clickRows = await db
    .select({ c: sql<number>`count(distinct ${trackingEvents.token})::int` })
    .from(trackingEvents)
    .innerJoin(leads, eq(leads.trackingToken, trackingEvents.token))
    .where(
      and(
        eq(trackingEvents.type, "click"),
        eq(trackingEvents.isProxy, false),
        isNotNull(leads.sentAt),
        gte(leads.sentAt, range.from),
        lte(leads.sentAt, range.to),
        gte(trackingEvents.ts, leads.sentAt)
      )
    );
  const clicked = clickRows[0]?.c ?? 0;

  // Cross-check against inbound_messages so leads imported before reply
  // tracking existed still show their replies.
  const [inboundCounts] = await db
    .select({
      genuine: sql<number>`count(*) filter (where ${inboundMessages.classification} = 'genuine')::int`,
      auto: sql<number>`count(*) filter (where ${inboundMessages.classification} = 'auto_reply')::int`,
      ooo: sql<number>`count(*) filter (where ${inboundMessages.classification} = 'out_of_office')::int`,
      hard: sql<number>`count(*) filter (where ${inboundMessages.classification} = 'bounce_hard')::int`,
      soft: sql<number>`count(*) filter (where ${inboundMessages.classification} = 'bounce_soft')::int`,
      unsubscribe: sql<number>`count(*) filter (where ${inboundMessages.classification} = 'unsubscribe')::int`,
    })
    .from(inboundMessages)
    .where(
      and(
        isNotNull(inboundMessages.receivedAt),
        gte(inboundMessages.receivedAt, range.from),
        lte(inboundMessages.receivedAt, range.to)
      )
    );

  const sent = f?.sent ?? 0;
  const bounced = f?.bounced ?? 0;
  const replied = Math.max(f?.replied ?? 0, 0);

  const funnel: Funnel = {
    sent,
    opened: f?.opened ?? 0,
    clicked,
    replied,
    bounced,
    unsubscribed: f?.unsubscribed ?? 0,
    autoReplies: inboundCounts?.auto ?? f?.autoReplies ?? 0,
    outOfOffice: inboundCounts?.ooo ?? f?.ooo ?? 0,
    possibleOpens,
    openRate: pct(f?.opened ?? 0, sent),
    clickRate: pct(clicked, sent),
    replyRate: pct(replied, sent),
    bounceRate: pct(bounced, sent),
    unsubscribeRate: pct(f?.unsubscribed ?? 0, sent),
  };

  // ---- Niches (reply RATE, with send counts alongside) -------------------
  const nicheRaw = await db
    .select({
      niche: leads.niche,
      sent: sql<number>`count(*)::int`,
      replied: sql<number>`count(${leads.repliedAt})::int`,
    })
    .from(leads)
    .where(and(sentInRange, isNotNull(leads.niche)))
    .groupBy(leads.niche);

  const niches: NicheRow[] = nicheRaw
    .map((r) => ({
      niche: r.niche ?? "Unknown",
      sent: r.sent,
      replied: r.replied,
      replyRate: pct(r.replied, r.sent),
    }))
    .sort((a, b) => b.replyRate - a.replyRate || b.sent - a.sent);

  // ---- Variants ----------------------------------------------------------
  const variantRaw = await db
    .select({
      variant: leads.variantId,
      sent: sql<number>`count(*)::int`,
      replied: sql<number>`count(${leads.repliedAt})::int`,
    })
    .from(leads)
    .where(and(sentInRange, isNotNull(leads.variantId)))
    .groupBy(leads.variantId);

  const variants: VariantRow[] = variantRaw
    .map((r) => ({
      variant: r.variant ?? "—",
      sent: r.sent,
      replied: r.replied,
      replyRate: pct(r.replied, r.sent),
    }))
    .sort((a, b) => a.variant.localeCompare(b.variant));

  // ---- Daily trend -------------------------------------------------------
  // Raw SQL: every COUNT gets an explicit ::int cast (node-postgres returns
  // bigint counts as strings otherwise).
  const trendRes = await db.execute(sql`
    SELECT
      to_char(sent_at::date, 'YYYY-MM-DD') AS day,
      count(*)::int AS sent,
      count(replied_at)::int AS replied,
      count(bounced_at)::int AS bounced,
      count(opened_at)::int AS opened
    FROM leads
    WHERE sent_at IS NOT NULL
      AND sent_at >= ${fromIso}::timestamptz
      AND sent_at <= ${toIso}::timestamptz
    GROUP BY 1
    ORDER BY 1 ASC
  `);
  const trendRows = (trendRes.rows as Array<Record<string, unknown>>) ?? [];

  const possibleByDay = await db.execute(sql`
    SELECT to_char(ts::date, 'YYYY-MM-DD') AS day, count(*)::int AS c
    FROM tracking_events
    WHERE type = 'open' AND is_proxy = true
      AND ts >= ${fromIso}::timestamptz
      AND ts <= ${toIso}::timestamptz
    GROUP BY 1
  `);
  const possibleMap = new Map<string, number>(
    ((possibleByDay.rows as Array<{ day: string; c: number }>) ?? []).map((r) => [r.day, Number(r.c) || 0])
  );

  const dailyTrend: DayRow[] = trendRows.map((r) => ({
    day: String(r.day),
    sent: Number(r.sent) || 0,
    replied: Number(r.replied) || 0,
    bounced: Number(r.bounced) || 0,
    opened: Number(r.opened) || 0,
    possibleOpens: possibleMap.get(String(r.day)) ?? 0,
  }));

  // ---- Per-link clicks (booking vs website) ------------------------------
  // tracking_events.link_id is what the Worker recorded; tracking_links holds
  // the original destination + label for every wrapped link.
  const linkRes = await db.execute(sql`
    SELECT
      e.link_id AS link_id,
      coalesce(l.label, 'other') AS label,
      coalesce(l.url, '') AS url,
      count(*)::int AS clicks,
      count(distinct e.token)::int AS unique_leads
    FROM tracking_events e
    LEFT JOIN tracking_links l
      ON l.token = e.token AND l.link_id = e.link_id
    WHERE e.type = 'click'
      AND e.is_proxy = false
      -- Settings click-path canary events are not prospect clicks.
      AND coalesce(left(e.link_id, 5), '') <> 'test_'
      AND e.ts >= ${fromIso}::timestamptz
      AND e.ts <= ${toIso}::timestamptz
    GROUP BY e.link_id, l.label, l.url
    ORDER BY clicks DESC
  `);
  const linkRows = (linkRes.rows as Array<Record<string, unknown>>) ?? [];
  const totalClicks = linkRows.reduce((acc, r) => acc + (Number(r.clicks) || 0), 0);

  const links: LinkRow[] = linkRows.map((r) => {
    const clicks = Number(r.clicks) || 0;
    const url = String(r.url ?? "");
    let label = String(r.label ?? "other");
    if (label === "other") label = classifyLink(url);
    return {
      linkId: String(r.link_id ?? "—"),
      label,
      url,
      clicks,
      uniqueLeads: Number(r.unique_leads) || 0,
      clickShare: pct(clicks, totalClicks),
    };
  });

  // Aggregate to two named buckets for the headline breakdown.
  if (links.length > 0) {
    const bucket = new Map<string, LinkRow>();
    for (const l of links) {
      const key = l.label;
      const prev = bucket.get(key);
      if (prev) {
        prev.clicks += l.clicks;
        prev.uniqueLeads += l.uniqueLeads;
        prev.clickShare += l.clickShare;
      } else {
        bucket.set(key, { ...l });
      }
    }
    const merged = [...bucket.values()];
    const booking = merged.find((m) => m.label === "booking");
    const website = merged.find((m) => m.label === "website");
    if (booking || website) {
      links.length = 0;
      if (booking) links.push(booking);
      if (website) links.push(website);
      links.push(...merged.filter((m) => m.label !== "booking" && m.label !== "website"));
    }
  }

  // ---- Suppression + reply breakdown ------------------------------------
  const [suppressionRow] = await db
    .select({
      total: sql<number>`count(*)::int`,
      bounceHard: sql<number>`count(*) filter (where ${suppressions.reason} = 'bounce_hard')::int`,
      unsubscribe: sql<number>`count(*) filter (where ${suppressions.reason} = 'unsubscribe')::int`,
      manual: sql<number>`count(*) filter (where ${suppressions.reason} = 'manual')::int`,
    })
    .from(suppressions);

  return {
    range: {
      from: range.from.toISOString(),
      to: range.to.toISOString(),
      label: range.label,
      preset: range.preset,
      days: range.days,
    },
    funnel,
    niches,
    variants,
    dailyTrend,
    links,
    bounce: {
      count: bounced,
      rate: funnel.bounceRate,
      threshold: BOUNCE_ALERT_THRESHOLD * 100,
      alert: sent > 0 && funnel.bounceRate > BOUNCE_ALERT_THRESHOLD * 100,
    },
    suppression: {
      total: suppressionRow?.total ?? 0,
      bounceHard: suppressionRow?.bounceHard ?? 0,
      unsubscribe: suppressionRow?.unsubscribe ?? 0,
      manual: suppressionRow?.manual ?? 0,
    },
    replyBreakdown: {
      // Leads can carry repliedAt without an inbound row (manual edits or
      // grants that predate reply polling), so never report fewer genuine
      // replies than the funnel.
      genuine: Math.max(inboundCounts?.genuine ?? 0, replied),
      auto: Math.max(inboundCounts?.auto ?? 0, f?.autoReplies ?? 0),
      ooo: Math.max(inboundCounts?.ooo ?? 0, f?.ooo ?? 0),
      hard: Math.max(inboundCounts?.hard ?? 0, bounced > 0 && !inboundCounts?.soft ? bounced : 0),
      soft: inboundCounts?.soft ?? 0,
      unsubscribe: Math.max(inboundCounts?.unsubscribe ?? 0, f?.unsubscribed ?? 0),
    },
    unclassifiedSent: sent,
    generatedAt: new Date().toISOString(),
  };
}

/** Labels a destination URL for the per-link breakdown. */
export function classifyLink(url: string): string {
  const u = (url ?? "").toLowerCase();
  if (!u) return "other";
  if (/calendly|cal\.com|hubspot|book|demo|meeting|savvycal|tidycal|zoom\.us\/j/.test(u)) return "booking";
  if (/reelity\.io|reelity\.com|\.com\/?\s*$|website|home/.test(u)) return "website";
  return "other";
}

/** Fills the tracking_links mirror when a link is wrapped (best effort). */
export async function rememberTrackingLink(params: {
  token: string;
  linkId: string;
  url: string;
}): Promise<void> {
  try {
    await db
      .insert(trackingLinks)
      .values({
        token: params.token,
        linkId: params.linkId,
        url: params.url,
        label: classifyLink(params.url),
      })
      .onConflictDoUpdate({
        target: [trackingLinks.token, trackingLinks.linkId],
        set: { url: params.url, label: classifyLink(params.url) },
      });
  } catch {
    // Mirroring is nice-to-have; analytics falls back to URL heuristics.
  }
}
