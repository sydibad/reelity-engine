/** Unwraps nested error causes (drizzle wraps pg errors) into a human-readable message. */
export function describeError(e: unknown): string {
  // Walk the cause chain to the root error.
  let cur: unknown = e;
  let root = e;
  const seen = new Set<unknown>();
  while (cur instanceof Error && !seen.has(cur)) {
    seen.add(cur);
    const inner = (cur as { cause?: unknown }).cause;
    if (inner instanceof Error) {
      root = inner;
      cur = inner;
    } else {
      root = cur;
      break;
    }
  }

  const msg = root instanceof Error ? root.message : String(e);
  const lower = msg.toLowerCase();

  // Translate common failures into actionable guidance.
  if (lower.includes("relation") && lower.includes("does not exist")) {
    return `Tables are missing in app_db — run "npx drizzle-kit push --force" in the project folder. (${msg})`;
  }
  if (lower.includes("database") && lower.includes("does not exist")) {
    return `The database named in DATABASE_URL does not exist — create it (pgAdmin → Databases → Create). (${msg})`;
  }
  if (lower.includes("password authentication failed")) {
    return `Postgres rejected the password — check DATABASE_URL in your .env file. (${msg})`;
  }
  if (lower.includes("econnrefused") || lower.includes("could not connect")) {
    return `Postgres is not reachable — the service is not running or the host/port is wrong. (${msg})`;
  }
  if (lower.includes("getaddrinfo") || lower.includes("enotfound")) {
    return `Postgres hostname in DATABASE_URL cannot be resolved. (${msg})`;
  }
  if (lower.includes("no password supplied") || lower.includes("password")) {
    return `Problem with the database credentials in DATABASE_URL. (${msg})`;
  }
  return msg;
}
