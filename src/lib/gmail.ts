// Gmail OAuth2 + API client — pure REST.
// The user connects reelity.io@gmail.com once via Google consent; tokens are
// stored server-side in the settings table and refreshed automatically.

import {
  getSetting,
  setSetting,
  SETTING_KEYS,
} from "./settings";
import type { MailAttachment } from "./mail-attachments";

/** The readonly scope is what reply / bounce / unsubscribe polling needs. */
export const REPLY_SCOPE = "https://www.googleapis.com/auth/gmail.readonly";

// gmail.readonly is REQUIRED for reply, bounce and unsubscribe detection.
// If a stored grant predates it, the user must reconnect Gmail (the Settings
// page and /api/replies surface this).
export const GMAIL_SCOPES = [
  "https://www.googleapis.com/auth/gmail.compose",
  "https://www.googleapis.com/auth/gmail.send",
  REPLY_SCOPE,
].join(" ");

export interface GmailTokens {
  access_token: string;
  refresh_token?: string;
  expiry_date: number; // epoch ms
  email?: string;
  /** Space-separated scopes Google actually granted (from the token response). */
  scope?: string;
}

/** True when the stored grant includes the readonly scope (i.e. reply polling works). */
export async function hasReplyScope(): Promise<boolean> {
  const tokens = await getGmailTokens();
  if (!tokens) return false;
  // Older grants did not persist `scope`; treat as unknown → assume missing so
  // the UI keeps asking for a reconnect instead of silently showing zeros.
  if (!tokens.scope) return false;
  return tokens.scope.includes(REPLY_SCOPE);
}

export async function getGmailTokens(): Promise<GmailTokens | null> {
  const raw = await getSetting(SETTING_KEYS.gmailTokens);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as GmailTokens;
  } catch {
    return null;
  }
}

export async function buildAuthUrl(origin: string, state: string): Promise<string | null> {
  const clientId = await getSetting(SETTING_KEYS.gmailClientId);
  if (!clientId) return null;
  const redirectUri = `${origin}/api/gmail/callback`;
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: GMAIL_SCOPES,
    access_type: "offline",
    prompt: "consent",
    state,
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

async function fetchGmailProfileEmail(accessToken: string): Promise<string | null> {
  try {
    const res = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/profile", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.emailAddress ?? null;
  } catch {
    return null;
  }
}

export async function exchangeCode(code: string, origin: string): Promise<string | null> {
  const clientId = await getSetting(SETTING_KEYS.gmailClientId);
  const clientSecret = await getSetting(SETTING_KEYS.gmailClientSecret);
  if (!clientId || !clientSecret) throw new Error("Gmail client credentials are not configured.");
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: `${origin}/api/gmail/callback`,
      grant_type: "authorization_code",
    }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error_description ?? data?.error ?? "Token exchange failed");
  }
  const tokens: GmailTokens = {
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    expiry_date: Date.now() + (data.expires_in ?? 3600) * 1000,
    scope: typeof data.scope === "string" ? data.scope : undefined,
  };
  tokens.email = (await fetchGmailProfileEmail(tokens.access_token)) ?? undefined;
  await setSetting(SETTING_KEYS.gmailTokens, JSON.stringify(tokens));
  return tokens.email ?? null;
}

async function refreshAccessToken(tokens: GmailTokens): Promise<GmailTokens> {
  const clientId = await getSetting(SETTING_KEYS.gmailClientId);
  const clientSecret = await getSetting(SETTING_KEYS.gmailClientSecret);
  if (!tokens.refresh_token || !clientId || !clientSecret) {
    throw new Error("Gmail is not connected (missing refresh token). Reconnect in Settings.");
  }
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: tokens.refresh_token,
      grant_type: "refresh_token",
    }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error("Gmail token refresh failed — reconnect Gmail in Settings.");
  }
  const next: GmailTokens = {
    ...tokens,
    access_token: data.access_token,
    refresh_token: data.refresh_token ?? tokens.refresh_token,
    expiry_date: Date.now() + (data.expires_in ?? 3600) * 1000,
  };
  await setSetting(SETTING_KEYS.gmailTokens, JSON.stringify(next));
  return next;
}

export async function getValidAccessToken(): Promise<{ token: string; email: string | null }> {
  let tokens = await getGmailTokens();
  if (!tokens) throw new Error("Gmail is not connected. Connect it in Settings.");
  if (Date.now() > tokens.expiry_date - 60_000) {
    tokens = await refreshAccessToken(tokens);
  }
  return { token: tokens.access_token, email: tokens.email ?? null };
}

export interface GmailFrom {
  email: string;
  name?: string;
}

export function formatGmailFrom(from: GmailFrom): string {
  const email = from.email.trim();
  if (!/^[^\s<>@]+@[^\s<>@]+$/.test(email)) {
    throw new Error("The selected sender address is invalid.");
  }
  const name = (from.name ?? "").replace(/[\r\n]+/g, " ").trim();
  const formattedName = name
    ? `=?UTF-8?B?${Buffer.from(name, "utf-8").toString("base64")}?= `
    : "";
  return `${formattedName}<${email}>`;
}

function buildMime(params: {
  to: string;
  subject: string;
  body: string;
  html?: string;
  from?: GmailFrom;
  attachments?: MailAttachment[];
}): string {
  const subjectB64 = Buffer.from(params.subject, "utf-8").toString("base64");
  const headers = [
    `To: ${params.to}`,
    `Subject: =?UTF-8?B?${subjectB64}?=`,
    "MIME-Version: 1.0",
  ];
  if (params.from) headers.unshift(`From: ${formatGmailFrom(params.from)}`);

  if (params.attachments?.length) {
    const mixedBoundary = `reelity_mixed_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    const alternativeBoundary = `reelity_alt_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    headers.push(`Content-Type: multipart/mixed; boundary="${mixedBoundary}"`);
    const parts: string[] = [...headers, "", `--${mixedBoundary}`];
    if (params.html) {
      parts.push(
        `Content-Type: multipart/alternative; boundary="${alternativeBoundary}"`,
        "",
        `--${alternativeBoundary}`,
        'Content-Type: text/plain; charset="UTF-8"',
        "Content-Transfer-Encoding: base64",
        "",
        Buffer.from(params.body, "utf-8").toString("base64"),
        `--${alternativeBoundary}`,
        'Content-Type: text/html; charset="UTF-8"',
        "Content-Transfer-Encoding: base64",
        "",
        Buffer.from(params.html, "utf-8").toString("base64"),
        `--${alternativeBoundary}--`
      );
    } else {
      parts.push(
        'Content-Type: text/plain; charset="UTF-8"',
        "Content-Transfer-Encoding: base64",
        "",
        Buffer.from(params.body, "utf-8").toString("base64")
      );
    }
    for (const attachment of params.attachments) {
      const safeName = attachment.filename.replace(/["\\\r\n]/g, "_");
      const base64 = attachment.data.toString("base64").replace(/.{1,76}/g, "$&\r\n").trimEnd();
      parts.push(
        `--${mixedBoundary}`,
        `Content-Type: ${attachment.contentType}; name="${safeName}"`,
        "Content-Transfer-Encoding: base64",
        `Content-Disposition: attachment; filename="${safeName}"`,
        "",
        base64
      );
    }
    parts.push(`--${mixedBoundary}--`);
    return Buffer.from(parts.join("\r\n"), "utf-8").toString("base64url");
  }

  if (params.html) {
    // Multipart/alternative: plain text + HTML. The HTML part contains the
    // tracking pixel; the plain part is a clean fallback for text-only clients.
    const boundary = `reelity_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    const textPartB64 = Buffer.from(params.body, "utf-8").toString("base64");
    const htmlPartB64 = Buffer.from(params.html, "utf-8").toString("base64");

    headers.push(`Content-Type: multipart/alternative; boundary="${boundary}"`);
    const mime = [
      ...headers,
      "",
      `--${boundary}`,
      'Content-Type: text/plain; charset="UTF-8"',
      "Content-Transfer-Encoding: base64",
      "",
      textPartB64,
      `--${boundary}`,
      'Content-Type: text/html; charset="UTF-8"',
      "Content-Transfer-Encoding: base64",
      "",
      htmlPartB64,
      `--${boundary}--`,
    ].join("\r\n");
    return Buffer.from(mime, "utf-8").toString("base64url");
  }

  // Plain text only — no HTML part, no pixel.
  headers.push('Content-Type: text/plain; charset="UTF-8"');
  headers.push("Content-Transfer-Encoding: base64");
  const bodyB64 = Buffer.from(params.body, "utf-8").toString("base64");
  const mime = [...headers, "", bodyB64].join("\r\n");
  return Buffer.from(mime, "utf-8").toString("base64url");
}

export function gmailApiError(status: number, details: string): Error {
  if (/invalid from|from.*(?:not allowed|not authorized)|(?:send.?as|alias).*(?:invalid|unauthorized|not configured)|unauthorized.*from|not authorized to send as|not allowed to send as/i.test(details)) {
    return new Error(
      `Gmail rejected the selected From address. Add and verify it in Gmail Settings → Accounts and Import → Send mail as for the connected account. POP alone only retrieves mail. Google response: ${details.slice(0, 200)}`
    );
  }
  return new Error(`Gmail API error (HTTP ${status}): ${details.slice(0, 200)}`);
}

async function gmailFetch(token: string, path: string, init?: RequestInit) {
  const res = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw gmailApiError(res.status, text);
  }
  return res.json().catch(() => ({}));
}

export async function createDraft(params: {
  to: string;
  subject: string;
  body: string;
  html?: string;
  from?: GmailFrom;
  attachments?: MailAttachment[];
}): Promise<string> {
  const { token } = await getValidAccessToken();
  const raw = buildMime(params);
  const data = await gmailFetch(token, "drafts", {
    method: "POST",
    body: JSON.stringify({ message: { raw } }),
  });
  return data?.id ?? "";
}

export async function sendMessage(params: {
  to: string;
  subject: string;
  body: string;
  html?: string;
  from?: GmailFrom;
  attachments?: MailAttachment[];
}): Promise<string> {
  const { token } = await getValidAccessToken();
  const raw = buildMime(params);
  const data = await gmailFetch(token, "messages/send", {
    method: "POST",
    body: JSON.stringify({ raw }),
  });
  return data?.id ?? "";
}

export async function deleteDraft(draftId: string): Promise<void> {
  try {
    const { token } = await getValidAccessToken();
    await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/drafts/${draftId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
  } catch {
    // non-fatal — leftover draft in Gmail is harmless
  }
}

export async function testGmail(): Promise<string> {
  const { token } = await getValidAccessToken();
  const data = await gmailFetch(token, "profile", { method: "GET" });
  return data?.emailAddress ? `Connected as ${data.emailAddress}` : "Connected.";
}
