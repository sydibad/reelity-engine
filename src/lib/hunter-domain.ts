export interface HunterDomainLead {
  channelUrl?: string | null;
  channelDescription?: string | null;
  videoUrl?: string | null;
}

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

const WRAPPED_TARGET_PARAMS = ["q", "url", "u", "target", "redirect", "redirect_url", "to"];

function decodeText(value: string): string {
  return value
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">");
}

function stripTrailingPunctuation(value: string): string {
  return value.replace(/[),.;:!?\]}>'"`]+$/g, "");
}

function looksLikeDomain(value: string): boolean {
  return /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(value);
}

function candidatesIn(text: string): string[] {
  const decoded = decodeText(text);
  const found: string[] = [];
  const seen = new Set<string>();
  const add = (raw: string) => {
    const candidate = stripTrailingPunctuation(raw.trim());
    if (candidate && !seen.has(candidate)) {
      seen.add(candidate);
      found.push(candidate);
    }
  };

  // URLs with schemes, scheme-less www links, and bare domains with any valid
  // alphabetic TLD. The old parser only accepted a short hard-coded TLD list.
  for (const match of decoded.matchAll(/(?:https?:\/\/|www\.)[^\s<>"']+/gi)) add(match[0]);
  const bareDomainRe = /(?:^|[\s([{,;])((?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63})(?::\d+)?(?:\/[^\s<>"']*)?/gi;
  for (const match of decoded.matchAll(bareDomainRe)) add(match[0].replace(/^[\s([{,;]+/, ""));
  return found;
}

function isBlockedHost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^www\./i, "").replace(/\.$/, "");
  return [...BLOCKED_DOMAINS].some((blocked) => host === blocked || host.endsWith(`.${blocked}`));
}

function resolveCandidate(raw: string, depth = 0): string | null {
  if (depth > 3) return null;
  const candidate = stripTrailingPunctuation(raw.trim());
  const withScheme = /^https?:\/\//i.test(candidate) ? candidate : `https://${candidate}`;
  let url: URL;
  try {
    url = new URL(withScheme);
  } catch {
    return null;
  }

  const host = url.hostname.toLowerCase().replace(/^www\./i, "");
  if (!host || !host.includes(".")) return null;
  if (!isBlockedHost(host)) return host;

  // YouTube and social platforms wrap outbound links in redirect URLs. Unwrap
  // their destination instead of incorrectly treating the platform host as the
  // prospect's website (or claiming no site was found).
  const wrapper = /(?:^|\.)youtube\.com$/.test(host) ||
    host === "youtu.be" ||
    host === "l.facebook.com" ||
    host === "lm.facebook.com" ||
    host === "l.instagram.com";
  if (wrapper) {
    for (const key of WRAPPED_TARGET_PARAMS) {
      const value = url.searchParams.get(key);
      if (!value) continue;
      const decoded = value.replace(/&amp;/gi, "&");
      for (const nested of candidatesIn(decoded)) {
        const result = resolveCandidate(nested, depth + 1);
        if (result) return result;
      }
      const result = resolveCandidate(decoded, depth + 1);
      if (result) return result;
    }
  }
  return null;
}

/** Finds the first non-platform website domain in a lead's stored channel data. */
export function deriveDomain(lead: HunterDomainLead): { domain: string | null; reason?: string } {
  const sourceText = [lead.channelDescription, lead.channelUrl, lead.videoUrl]
    .filter((value): value is string => Boolean(value?.trim()))
    .join("\n");
  for (const candidate of candidatesIn(sourceText)) {
    const domain = resolveCandidate(candidate);
    if (domain) return { domain };
  }

  return {
    domain: null,
    reason:
      "No external website domain could be extracted from the channel text or links. Platform, social, and mail hosts are skipped. Check that the channel description is loaded, or add the website URL to it and retry.",
  };
}
