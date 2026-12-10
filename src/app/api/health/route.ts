import { db } from "@/db";
import { sql } from "drizzle-orm";
import { describeError } from "@/lib/errors";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await db.execute(sql`select 1`);
    return Response.json({ ok: true });
  } catch (e) {
    // Public uptime check: do not leak database or deployment details.
    console.error("Health check database query failed", describeError(e));
    return Response.json({ ok: false }, { status: 500 });
  }
}
