// Google Sheets access using a service account (JWT / RS256) — no SDK needed.
//
// v1.2 reversed the direction of this integration: the app no longer imports
// leads FROM the sheet, it exports them TO it. That requires the read-write
// `spreadsheets` scope (the old `spreadsheets.readonly` scope makes every write
// fail with 403), and the spreadsheet must be shared with the service account
// email as **Editor**, not Viewer.

import crypto from "node:crypto";

const SCOPE = "https://www.googleapis.com/auth/spreadsheets";
// Overridable so the sync path can be exercised against a local mock in
// tests/CI without reaching Google. Defaults are the real endpoints.
const TOKEN_URL = `${
  (process.env.GOOGLE_OAUTH_BASE_URL ?? "https://oauth2.googleapis.com").replace(/\/+$/, "")
}/token`;

export interface ServiceAccount {
  client_email: string;
  private_key: string;
  project_id?: string;
}

export function parseServiceAccount(raw: string): ServiceAccount {
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    throw new Error(
      "Service account JSON is not valid JSON — paste the entire downloaded key file."
    );
  }
  const sa = json as Partial<ServiceAccount>;
  if (!sa.client_email || !sa.private_key) {
    throw new Error(
      'Service account JSON is missing "client_email" or "private_key". Use the JSON key you downloaded from Google Cloud.'
    );
  }
  return {
    client_email: sa.client_email,
    private_key: sa.private_key.replace(/\\n/g, "\n"),
    project_id: sa.project_id,
  };
}

function b64url(input: string | Buffer): string {
  return Buffer.from(input).toString("base64url");
}

/** Exchange a signed JWT assertion for a short-lived access token. */
// Service-account tokens are valid for an hour. Without a cache every single
// Sheets call (clear, write, append, list) did its own OAuth round-trip, which
// is 6-9 token exchanges per sync and a needless failure point.
const tokenCache = new Map<string, { token: string; expiresAt: number }>();

export async function getAccessToken(sa: ServiceAccount): Promise<string> {
  const cacheKey = sa.client_email;
  const cached = tokenCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) return cached.token;
  const fresh = await fetchAccessToken(sa);
  // Refresh 5 minutes early to avoid using a token that expires mid-flight.
  tokenCache.set(cacheKey, { token: fresh, expiresAt: Date.now() + 55 * 60 * 1000 });
  return fresh;
}

async function fetchAccessToken(sa: ServiceAccount): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const header = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claims = b64url(
    JSON.stringify({
      iss: sa.client_email,
      scope: SCOPE,
      aud: TOKEN_URL,
      iat: now,
      exp: now + 3600,
    })
  );
  const signingInput = `${header}.${claims}`;

  let signature: string;
  try {
    const signer = crypto.createSign("RSA-SHA256");
    signer.update(signingInput);
    signer.end();
    signature = signer.sign(sa.private_key).toString("base64url");
  } catch {
    throw new Error(
      "Could not sign with the service account private key — the JSON key looks corrupted. Re-download it."
    );
  }

  let res: Response;
  try {
    res = await fetch(TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
        assertion: `${signingInput}.${signature}`,
      }),
    });
  } catch (e) {
    // A bare "fetch failed" tells the user nothing. The realistic causes are
    // no internet, a corporate proxy, or DNS/SSL interception.
    throw new Error(
      `Could not reach Google to exchange the service-account token (${
        e instanceof Error ? e.message : "network error"
      }). Check this machine's internet connection, any proxy/VPN, and that https://oauth2.googleapis.com is reachable.`
    );
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.access_token) {
    const detail = data?.error_description ?? data?.error ?? `HTTP ${res.status}`;
    if (String(detail).includes("invalid_grant")) {
      throw new Error(
        "Google rejected the service account (invalid_grant). Check the system clock and that the key is still active."
      );
    }
    throw new Error(`Google auth failed: ${detail}`);
  }
  return data.access_token as string;
}

/** Accepts a full Sheets URL or a bare spreadsheet ID. */
export function parseSpreadsheetId(input: string): string {
  const s = input.trim();
  const m = s.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (m) return m[1];
  return s.replace(/^\/+|\/+$/g, "");
}

export interface SheetTable {
  headers: string[];
  rows: string[][];
  /** 1-based sheet row number for each entry in `rows` (header row excluded). */
  rowNumbers: number[];
  title: string;
}

export async function fetchSheetValues(params: {
  sa: ServiceAccount;
  spreadsheetId: string;
  tab?: string | null;
}): Promise<SheetTable> {
  const token = await getAccessToken(params.sa);
  const range = params.tab?.trim() ? params.tab.trim() : "A1:BZ100000";

  const url =
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(params.spreadsheetId)}` +
    `/values/${encodeURIComponent(range)}?majorDimension=ROWS&valueRenderOption=UNFORMATTED_VALUE`;

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const msg: string = data?.error?.message ?? `HTTP ${res.status}`;
    if (res.status === 403) {
      throw new Error(
        "Access denied — share the spreadsheet with the service account email (Viewer is enough), and make sure the Google Sheets API is enabled."
      );
    }
    if (res.status === 404) {
      throw new Error("Spreadsheet not found — check the sheet URL/ID.");
    }
    if (res.status === 400 && msg.toLowerCase().includes("unable to parse range")) {
      throw new Error(
        `Tab "${params.tab}" was not found in that spreadsheet. Check the exact tab name at the bottom of the sheet.`
      );
    }
    throw new Error(`Sheets API error: ${msg}`);
  }

  const values: unknown[][] = data.values ?? [];
  if (values.length === 0) {
    return { headers: [], rows: [], rowNumbers: [], title: range };
  }

  const headers = (values[0] ?? []).map((v) => String(v ?? "").trim());
  const rows: string[][] = [];
  const rowNumbers: number[] = [];
  for (let i = 1; i < values.length; i++) {
    const row = (values[i] ?? []).map((v) => (v === null || v === undefined ? "" : String(v)));
    if (row.every((cell) => cell.trim() === "")) continue; // skip blank rows
    rows.push(row);
    rowNumbers.push(i + 1);
  }
  return { headers, rows, rowNumbers, title: range };
}

/** Normalizes a header for fuzzy matching: "Video URL " → "videourl". */
function norm(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]/g, "");
}

/** Finds the index of the first header matching any of the candidates. */
export function findColumn(headers: string[], candidates: string[]): number {
  const normalized = headers.map(norm);
  for (const c of candidates) {
    const idx = normalized.indexOf(norm(c));
    if (idx !== -1) return idx;
  }
  // fall back to "contains"
  for (const c of candidates) {
    const nc = norm(c);
    const idx = normalized.findIndex((h) => h.includes(nc) && nc.length > 3);
    if (idx !== -1) return idx;
  }
  return -1;
}

// ---------------------------------------------------------------------------
// Write path (v1.2 — the sheet is now an output/mirror, not an input)
// ---------------------------------------------------------------------------

const API = `${
  (process.env.GOOGLE_SHEETS_BASE_URL ?? "https://sheets.googleapis.com/v4").replace(/\/+$/, "")
}/spreadsheets`;

/** Raised when Google rejects a write because the sheet is not shared as Editor. */
export class SheetPermissionError extends Error {
  constructor(detail: string) {
    super(
      `Google refused the write (${detail}). The spreadsheet must be shared with the ` +
        `service account email as **Editor**, not Viewer — re-share it in the Google Sheets ` +
        `"Share" dialog, then press Sync now. Also confirm the Google Sheets API is enabled ` +
        `in the same Google Cloud project as the service account.`
    );
    this.name = "SheetPermissionError";
  }
}

async function sheetsFetch(
  url: string,
  token: string,
  init: { method: string; body?: unknown }
): Promise<unknown> {
  let res: Response;
  try {
    res = await fetch(url, {
      method: init.method,
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
      cache: "no-store",
    });
  } catch (e) {
    throw new Error(
      `Could not reach the Google Sheets API (${
        e instanceof Error ? e.message : "network error"
      }). Check the internet connection / proxy on this machine.`
    );
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg: string = (data as { error?: { message?: string } })?.error?.message ?? `HTTP ${res.status}`;
    if (res.status === 403) throw new SheetPermissionError(msg);
    if (res.status === 404) throw new Error("Spreadsheet not found — check the sheet URL/ID.");
    throw new Error(`Sheets API error: ${msg}`);
  }
  return data;
}

/** A1 range for a tab name. Quotes the tab so spaces and punctuation are safe. */
export function a1Range(tab: string, cells = ""): string {
  const safe = tab.replace(/'/g, "''");
  return cells ? `'${safe}'!${cells}` : `'${safe}'`;
}

/** Lists the tab titles present in the spreadsheet. */
export async function listTabs(params: {
  sa: ServiceAccount;
  spreadsheetId: string;
}): Promise<string[]> {
  const token = await getAccessToken(params.sa);
  const data = (await sheetsFetch(
    `${API}/${encodeURIComponent(params.spreadsheetId)}?fields=sheets.properties.title`,
    token,
    { method: "GET" }
  )) as { sheets?: Array<{ properties?: { title?: string } }> };
  return (data.sheets ?? [])
    .map((s) => s.properties?.title ?? "")
    .filter((t) => t.length > 0);
}

/** Creates the tab when it does not exist. Returns true if it was created. */
export async function ensureTab(params: {
  sa: ServiceAccount;
  spreadsheetId: string;
  tab: string;
  rows?: number;
  cols?: number;
}): Promise<boolean> {
  const existing = await listTabs({ sa: params.sa, spreadsheetId: params.spreadsheetId });
  if (existing.includes(params.tab)) return false;
  const token = await getAccessToken(params.sa);
  await sheetsFetch(`${API}/${encodeURIComponent(params.spreadsheetId)}:batchUpdate`, token, {
    method: "POST",
    body: {
      requests: [
        {
          addSheet: {
            properties: {
              title: params.tab,
              gridProperties: {
                rowCount: Math.max(params.rows ?? 200, 10),
                columnCount: Math.max(params.cols ?? 26, 1),
              },
            },
          },
        },
      ],
    },
  });
  return true;
}

/** Overwrites a whole tab: clears it, then writes `values` from A1. */
export async function replaceSheetValues(params: {
  sa: ServiceAccount;
  spreadsheetId: string;
  tab: string;
  values: unknown[][];
}): Promise<void> {
  const token = await getAccessToken(params.sa);

  // Clear first — otherwise rows left over from a previous, larger snapshot
  // (or a deleted lead) survive at the bottom of the tab.
  await sheetsFetch(
    `${API}/${encodeURIComponent(params.spreadsheetId)}/values/${encodeURIComponent(
      a1Range(params.tab)
    )}:clear`,
    token,
    { method: "POST", body: {} }
  );

  if (params.values.length === 0) return;

  await sheetsFetch(
    `${API}/${encodeURIComponent(params.spreadsheetId)}/values/${encodeURIComponent(
      a1Range(params.tab, "A1")
    )}?valueInputOption=RAW`,
    token,
    { method: "PUT", body: { majorDimension: "ROWS", values: params.values } }
  );
}

/**
 * Appends rows to the first empty line of a tab. Used for the Activity tab so
 * history is never rewritten. Returns the number of appended rows.
 */
export async function appendSheetValues(params: {
  sa: ServiceAccount;
  spreadsheetId: string;
  tab: string;
  values: unknown[][];
}): Promise<number> {
  if (params.values.length === 0) return 0;
  const token = await getAccessToken(params.sa);
  const data = (await sheetsFetch(
    `${API}/${encodeURIComponent(params.spreadsheetId)}/values/${encodeURIComponent(
      a1Range(params.tab, "A1")
    )}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`,
    token,
    { method: "POST", body: { majorDimension: "ROWS", values: params.values } }
  )) as { updates?: { updatedRows?: number } };
  return data.updates?.updatedRows ?? params.values.length;
}
