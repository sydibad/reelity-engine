/**
 * Hunter.io email FINDER (v1.4) — manual only.
 *
 * **What changed and why (v1.4).** Up to v1.3 this module verified addresses,
 * and the send pipeline called a verifier automatically on every send — spending
 * Hunter credits without being asked. The user does their own manual lookup in
 * the Hunter dashboard and does not want the app competing for those credits.
 *
 * So verification is gone entirely. What remains is a single credit-consuming
 * operation, `findEmailForLead()`, which:
 *   - is only ever triggered by an explicit button press,
 *   - is never called from the scheduler, the pipeline, an import or any
 *     automatic path (enforced by a startup assertion in `assertFinderIsManual`),
 *   - uses the cheaper `domain-search` endpoint rather than a per-address
 *     verifier, so one lookup returns the domain's addresses and a confidence
 *     score in a single credit.
 *
 * If a lead already has an email, the button does nothing — there is nothing to
 * find, and looking it up would waste a credit.
 */

import { db } from "@/db";
import { leads, type Lead } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getSetting, SETTING_KEYS } from "./settings";
import { logActivity } from "./activity";
import { scheduleSheetSync } from "./sheet-sync";

export interface HunterFoundEmail {
  email: string;
  /** Hunter's confidence 0-100. */
  confidence: number;
  firstName?: string;
  lastName?: string;
  position?: string;
  /** "personal" | "generic" — generic addresses are rarely worth sending to. */
  type?: string;
}

export interface HunterDomainSearch {
  domain: string;
  organization: string | null;
  emails: HunterFoundEmail[];
}

export async function getHunterKey(): Promise<string | null> {
  const key = (await getSetting(SETTING_KEYS.hunterApiKey))?.trim();
  return key || null;
}

/**
 * Domains that must never be searched: free mailboxes and platform hosts. A
 * YouTube channel's "domain" is youtube.com; asking Hunter about it burns a
 * credit and returns nothing useful.
 */
const BLOCKED_DOMAINS = new Set([
  "youtube.com",
  "youtu.be",
  "google.com",
  "googlemail.com",
  "gmail.com",
  "outlook.com",
  "hotmail.com",
  "live.com",
  "yahoo.com",
  "icloud.com",
  "protonmail.com",
  "aol.com",
  "msn.com",
  "facebook.com",
  "instagram.com",
  "tiktok.com",
  "twitter.com",
  "x.com",
  "twitch.tv",
  "patreon.com",
  "linktr.ee",
  "beacons.ai",
  "wordpress.com",
  "blogspot.com",
  "wixsite.com",
  "squarespace.com",
  "github.io",
]);

const GENERIC_HINTS = [
  "info@",
  "contact@",
  "hello@",
  "support@",
  "admin@",
  "sales@",
  "team@",
  "business@",
  "press@",
  "media@",
];

/**
 * Picks the most plausible personal address for a lead. Personal beats generic,
 * higher confidence beats lower, and a name-ish local part beats an opaque one.
 */
export function pickBestEmail(
  emails: HunterFoundEmail[],
  channelName?: string | null
): HunterFoundEmail | null {
  if (emails.length === 0) return null;
  const nameTokens = (channelName ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 2);

  const scored = emails.map((e) => {
    const local = e.email.split("@")[0]?.toLowerCase() ?? "";
    let score = e.confidence;
    if (e.type === "personal") score += 30;
    if (GENERIC_HINTS.some((g) => e.email.toLowerCase().startsWith(g))) score -= 25;
    if (nameTokens.some((t) => local.includes(t))) score += 15;
    if (e.firstName && local.includes(e.firstName.toLowerCase().slice(0, 4))) score += 8;
    return { e, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored[0].e;
}

/**
 * Derives a searchable domain from a lead.
 *
 * Order: an email already on the channel description is handled elsewhere; here
 * we look at the channel/video URLs and any website link in the description.
 * Returns null when there is nothing better than a social/mail platform — the
 * caller then tells the user to look manually instead of burning a credit.
 */
export function deriveDomain(lead: Pick<Lead, "channelUrl" | "channelDescription" | "videoUrl">): {
  domain: string | null;
  reason?: string;
} {
  const text = `${lead.channelDescription ?? ""} ${lead.channelUrl ?? ""}`;

  // Any explicit website URL in the description is the strongest signal.
  const urls = text.match(/https?:\/\/[^\s)"'<>,]+/gi) ?? [];
  for (const raw of urls) {
    try {
      const host = new URL(raw).hostname.replace(/^www\./i, "").toLowerCase();
      if (host && !BLOCKED_DOMAINS.has(host) && host.includes(".")) {
        return { domain: host };
      }
    } catch {
      // ignore malformed links
    }
  }

  // Fall back to a bare domain mentioned as text (e.g. "acme.com").
  const bare = (lead.channelDescription ?? "").match(
    /\b([a-z0-9][a-z0-9-]{1,62}\.(?:com|net|org|io|co|ai|dev|app|studio|agency|design|tv|me|gg))\b/i
  );
  if (bare) {
    const host = bare[1].toLowerCase();
    if (!BLOCKED_DOMAINS.has(host)) return { domain: host };
  }

  return {
    domain: null,
    reason:
      "No company website found on this channel — YouTube, social and mail hosts are skipped because Hunter returns nothing for them. Look this one up manually.",
  };
}

/**
 * API base. Overridable for local testing (`HUNTER_BASE_URL`), mirroring the
 * Google Sheets pattern — the sandbox cannot reach Hunter, and we will not
 * spend a real credit to prove the happy path works.
 */
const HUNTER_BASE = (process.env.HUNTER_BASE_URL ?? "https://api.hunter.io/v2").replace(/\/+$/, "");

/** Calls Hunter's domain-search. Throws on transport/API errors. */
export async function domainSearch(domain: string): Promise<HunterDomainSearch> {
  const key = await getHunterKey();
  if (!key) throw new Error("No Hunter API key configured.");

  const res = await fetch(
    `${HUNTER_BASE}/domain-search?domain=${encodeURIComponent(domain)}&api_key=${encodeURIComponent(key)}&limit=10`,
    { headers: { Accept: "application/json" } }
  );

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    if (res.status === 401) throw new Error("Hunter rejected the API key (401). Check it in Settings.");
    if (res.status === 429) throw new Error("Hunter rate limit reached (429). Try again shortly.");
    throw new Error(`Hunter API error (HTTP ${res.status}): ${text.slice(0, 160)}`);
  }

  const data = (await res.json().catch(() => ({}))) as {
    data?: {
      domain?: string;
      organization?: string;
      emails?: Array<{
        value?: string;
        confidence?: number;
        first_name?: string;
        last_name?: string;
        position?: string;
        type?: string;
      }>;
    };
  };

  const raw = data.data ?? {};
  const emails: HunterFoundEmail[] = (raw.emails ?? [])
    .filter((e) => typeof e.value === "string" && e.value.includes("@"))
    .map((e) => ({
      email: String(e.value).toLowerCase(),
      confidence: Number(e.confidence ?? 0),
      firstName: e.first_name || undefined,
      lastName: e.last_name || undefined,
      position: e.position || undefined,
      type: e.type || undefined,
    }));

  return {
    domain: raw.domain ?? domain,
    organization: raw.organization ?? null,
    emails,
  };
}

export interface FindEmailResult {
  ok: boolean;
  configured: boolean;
  /** Set when the lead already had an address — nothing was spent. */
  skipped?: "has_email" | "no_domain" | "no_results";
  email?: string;
  confidence?: number;
  domain?: string;
  organization?: string | null;
  candidates?: HunterFoundEmail[];
  message: string;
}

/**
 * Finds an email for a lead and saves it. **Credit-consuming — button only.**
 *
 * Returns `skipped: "has_email"` without contacting Hunter when the lead is
 * already addressed, so a stray double-click cannot cost anything.
 */
export async function findEmailForLead(leadId: number): Promise<FindEmailResult> {
  const [lead] = await db.select().from(leads).where(eq(leads.id, leadId)).limit(1);
  if (!lead) {
    return { ok: false, configured: true, message: "Lead not found." };
  }
  if (lead.email && lead.email.trim()) {
    return {
      ok: false,
      configured: true,
      skipped: "has_email",
      email: lead.email,
      message: `This lead already has ${lead.email} — nothing was looked up, no credit spent.`,
    };
  }

  const key = await getHunterKey();
  if (!key) {
    return {
      ok: false,
      configured: false,
      message:
        "Hunter is not configured. Add a Hunter.io API key in Settings → Email enrichment to use Find email.",
    };
  }

  const { domain, reason } = deriveDomain(lead);
  if (!domain) {
    return {
      ok: false,
      configured: true,
      skipped: "no_domain",
      message: reason ?? "Could not derive a company domain for this channel.",
    };
  }

  try {
    const result = await domainSearch(domain);
    const best = pickBestEmail(result.emails, lead.channelName);

    if (!best) {
      await logActivity(
        `Hunter find: no addresses published for ${domain}`,
        { leadId, level: "info", stage: "hunter" }
      );
      return {
        ok: false,
        configured: true,
        skipped: "no_results",
        domain: result.domain,
        organization: result.organization,
        candidates: [],
        message: `Hunter found no public addresses for ${domain}. Nothing was saved.`,
      };
    }

    await db
      .update(leads)
      .set({
        email: best.email,
        emailSource: "hunter",
        // A lead parked in the manual-lookup queue can move on once addressed.
        ...(lead.status === "email_required" && lead.emailCopy ? { status: "ready" } : {}),
        updatedAt: new Date(),
      })
      .where(eq(leads.id, leadId));

    scheduleSheetSync();
    await logActivity(
      `Hunter found ${best.email} for ${lead.channelName ?? domain} (confidence ${best.confidence}%)`,
      { leadId, level: "success", stage: "hunter" }
    );

    return {
      ok: true,
      configured: true,
      email: best.email,
      confidence: best.confidence,
      domain: result.domain,
      organization: result.organization,
      candidates: result.emails,
      message: `Found ${best.email} (${best.confidence}% confidence). Saved to the lead.`,
    };
  } catch (e) {
    const message = e instanceof Error ? e.message : "Hunter lookup failed";
    await logActivity(`Hunter find failed for lead ${leadId}: ${message}`, {
      leadId,
      level: "warn",
      stage: "hunter",
    });
    return { ok: false, configured: true, message };
  }
}
