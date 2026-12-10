import { eq } from "drizzle-orm";
import { db } from "@/db";
import { userDesignations } from "@/db/schema";

const MAX_DESIGNATIONS = 20;
const MAX_DESIGNATION_LENGTH = 40;

export function normalizeDesignations(value: unknown): string[] {
  if (!Array.isArray(value)) throw new Error("Provide a designation list");
  if (value.length > MAX_DESIGNATIONS) throw new Error(`Use no more than ${MAX_DESIGNATIONS} designations`);

  const result: string[] = [];
  const seen = new Set<string>();
  for (const item of value) {
    if (typeof item !== "string") throw new Error("Designations must be text labels");
    const label = item.trim().replace(/\s+/g, " ");
    if (!label) continue;
    if (label.length > MAX_DESIGNATION_LENGTH) {
      throw new Error(`Each designation must be ${MAX_DESIGNATION_LENGTH} characters or fewer`);
    }
    const key = label.toLocaleLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(label);
    }
  }
  return result;
}

export async function getUserDesignations(userId: string): Promise<string[]> {
  const [record] = await db.select({ designations: userDesignations.designations })
    .from(userDesignations)
    .where(eq(userDesignations.userId, userId))
    .limit(1);
  return record?.designations ?? [];
}

export async function saveUserDesignations(userId: string, actorId: string, value: unknown) {
  const designations = normalizeDesignations(value);
  await db.insert(userDesignations)
    .values({ userId, designations, updatedBy: actorId, updatedAt: new Date() })
    .onConflictDoUpdate({
      target: userDesignations.userId,
      set: { designations, updatedBy: actorId, updatedAt: new Date() },
    });
  return designations;
}
