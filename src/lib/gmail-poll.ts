// Reply, bounce and unsubscribe detection through the existing Gmail OAuth.
//
// Flow (src/lib/replies.ts):
//   1. Pull new messages since the stored cursor with the Gmail REST API
//      (gmail.readonly scope — GMAIL_SCOPES already requests it).
//   2. Skip anything we sent ourselves.
//   3. Match the message to a lead by, in order:
//        a. gmail_thread_id
//        b. In-Reply-To / References against leads.gmail_message_id
//        c. sender address against leads.email
//   4. Classify: genuine reply, auto-reply, out-of-office, hard bounce,
//      soft bounce, unsubscribe request.
//   5. Update the lead + suppression list. Every processed message is written
//      to inbound_messages with a unique Gmail message id, so a repeated run is
//      always safe.

import { formatGmailFrom, gmailApiError, getValidAccessToken, type GmailFrom } from "./gmail";

export interface GmailMessagePart {
  mimeType?: string;
  headers?: Array<{ name: string; value: string }>;
  body?: { data?: string; size?: number };
  parts?: GmailMessagePart[];
}

export interface GmailMessageMeta {
  id: string;
  threadId: string;
  internalDate?: string;
  snippet?: string;
  labelIds?: string[];
  payload?: GmailMessagePart;
}

export interface GmailFullMessage extends GmailMessageMeta {
  raw?: string;
}

async function gmailGet<T>(token: string, path: string): Promise<T> {
  const res = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Gmail API error (HTTP ${res.status}): ${text.slice(0, 200)}`);
  }
  return (await res.json()) as T;
}

/**
 * Lists message ids newer than `afterMs`. When `afterMs` is 0 the caller is
 * doing a first run and we only look back a bounded window (7 days) so the
 * initial sync cannot walk an entire mailbox.
 */
export async function listInboundMessageIds(
  afterMs: number,
  maxResults = 100
): Promise<Array<{ id: string; threadId: string }>> {
  const { token } = await getValidAccessToken();
  const query =
    afterMs > 0
      ? `after:${Math.floor(afterMs / 1000)} -in:sent`
      : `newer_than:7d -in:sent`;
  const out: Array<{ id: string; threadId: string }> = [];
  let pageToken: string | undefined;

  while (out.length < maxResults) {
    const params = new URLSearchParams({
      q: query,
      maxResults: String(Math.min(100, maxResults - out.length)),
      includeSpamTrash: "false",
    });
    if (pageToken) params.set("pageToken", pageToken);
    const page = await gmailGet<{
      messages?: Array<{ id: string; threadId: string }>;
      nextPageToken?: string;
    }>(token, `messages?${params.toString()}`);
    out.push(...(page.messages ?? []));
    if (!page.nextPageToken) break;
    pageToken = page.nextPageToken;
  }
  return out;
}

export async function getMessage(id: string): Promise<GmailFullMessage> {
  const { token } = await getValidAccessToken();
  return gmailGet<GmailFullMessage>(
    token,
    `messages/${encodeURIComponent(id)}?format=full`
  );
}

/** Decodes a base64url Gmail body part into UTF-8 text. */
function decodeBody(data: string | undefined): string {
  if (!data) return "";
  try {
    return Buffer.from(data.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf-8");
  } catch {
    return "";
  }
}

export function header(part: GmailMessagePart | undefined, name: string): string {
  const h = part?.headers?.find((x) => x.name.toLowerCase() === name.toLowerCase());
  return h?.value ?? "";
}

/** Walks the MIME tree and returns the best available text body. */
export function extractBody(payload: GmailMessagePart | undefined): string {
  if (!payload) return "";
  const plain = findPart(payload, "text/plain");
  if (plain) return decodeBody(plain.body?.data);
  const html = findPart(payload, "text/html");
  if (html) {
    return decodeBody(html.body?.data)
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/(p|div|tr)>/gi, "\n")
      .replace(/<[^>]+>/g, " ")
      .replace(/&nbsp;/gi, " ")
      .replace(/&amp;/gi, "&")
      .replace(/&lt;/gi, "<")
      .replace(/&gt;/gi, ">")
      .replace(/&quot;/gi, '"')
      .replace(/[ \t]+/g, " ");
  }
  if (payload.body?.data) return decodeBody(payload.body.data);
  return "";
}

function findPart(part: GmailMessagePart, mime: string): GmailMessagePart | null {
  if (part.mimeType === mime && part.body?.data) return part;
  for (const child of part.parts ?? []) {
    const hit = findPart(child, mime);
    if (hit) return hit;
  }
  return null;
}

/** Parses `Display Name <addr@host>` → { name, email }. */
export function parseAddress(raw: string): { name: string; email: string } {
  const m = raw.match(/^\s*"?([^"<]*)"?\s*<([^>]+)>\s*$/);
  if (m) return { name: m[1].trim(), email: m[2].trim().toLowerCase() };
  return { name: "", email: raw.trim().replace(/[<>]/g, "").toLowerCase() };
}

/** All addresses inside a References / In-Reply-To header value. */
export function parseMessageIdList(raw: string): string[] {
  const found = raw.match(/<[^>]+>/g);
  if (found) return found.map((s) => s.replace(/[<>]/g, "").trim()).filter(Boolean);
  return raw
    .split(/\s+/)
    .map((s) => s.replace(/[<>]/g, "").trim())
    .filter((s) => s.length > 8 && s.includes("@"));
}

/** Sends a reply into an existing thread (used by the follow-up engine). */
export async function sendThreadReply(params: {
  to: string;
  subject: string;
  body: string;
  threadId: string;
  inReplyTo?: string | null;
  references?: string[] | null;
  from?: GmailFrom;
}): Promise<{ id: string; threadId: string }> {
  const { token } = await getValidAccessToken();
  const headers = [
    `To: ${params.to}`,
    `Subject: ${params.subject}`,
    "MIME-Version: 1.0",
    'Content-Type: text/plain; charset="UTF-8"',
    "Content-Transfer-Encoding: base64",
  ];
  if (params.from) headers.unshift(`From: ${formatGmailFrom(params.from)}`);
  if (params.inReplyTo) headers.push(`In-Reply-To: <${params.inReplyTo}>`);
  if (params.references?.length) {
    headers.push(`References: ${params.references.map((r) => `<${r}>`).join(" ")}`);
  }
  const bodyB64 = Buffer.from(params.body, "utf-8").toString("base64");
  const mime = [...headers, "", bodyB64].join("\r\n");
  const raw = Buffer.from(mime, "utf-8").toString("base64url");

  const res = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ raw, threadId: params.threadId }),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw gmailApiError(res.status, text);
  }
  const data = (await res.json()) as { id: string; threadId: string };
  return { id: data.id, threadId: data.threadId };
}

/** Lightweight health probe: does the current token have readonly access? */
export async function testReplyScope(): Promise<string> {
  const { token } = await getValidAccessToken();
  const data = await gmailGet<{ messages?: unknown[] }>(token, "messages?maxResults=1&q=newer_than:1d");
  return `Reply polling OK — readonly access confirmed (${data.messages?.length ?? 0} recent message(s) visible).`;
}
