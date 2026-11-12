// Google Sheets reader using a service account (JWT / RS256) — no SDK needed.
// Least privilege: read-only scope. Share the sheet with the service account
// email as Viewer (or Editor) and that's the whole connection.

import crypto from "node:crypto";

const SCOPE = "https://www.googleapis.com/auth/spreadsheets.readonly";
const TOKEN_URL = "https://oauth2.googleapis.com/token";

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
export async function getAccessToken(sa: ServiceAccount): Promise<string> {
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

  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: `${signingInput}.${signature}`,
    }),
  });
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
