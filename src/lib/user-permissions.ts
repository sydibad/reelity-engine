import { eq } from "drizzle-orm";
import { db } from "@/db";
import { authUser, userPermissions } from "@/db/schema";
import {
  ALL_ACCESS_PERMISSIONS,
  DEFAULT_MEMBER_PERMISSIONS,
  normalizePermissions,
  type AccessPermission,
} from "@/lib/access-control";

export async function getUserPermissions(userId: string, role: string): Promise<AccessPermission[]> {
  if (role === "admin") return [...ALL_ACCESS_PERMISSIONS];
  const [record] = await db
    .select({ permissions: userPermissions.permissions })
    .from(userPermissions)
    .where(eq(userPermissions.userId, userId))
    .limit(1);
  return record ? normalizePermissions(record.permissions) : [...DEFAULT_MEMBER_PERMISSIONS];
}

export async function saveUserPermissions(userId: string, actorId: string, permissions: unknown) {
  const normalized = normalizePermissions(permissions);
  const [target] = await db
    .select({ role: authUser.role })
    .from(authUser)
    .where(eq(authUser.id, userId))
    .limit(1);
  if (!target) throw new Error("User not found");
  if (target.role === "admin") throw new Error("Administrator accounts always retain full access");

  await db
    .insert(userPermissions)
    .values({ userId, permissions: normalized, updatedBy: actorId, updatedAt: new Date() })
    .onConflictDoUpdate({
      target: userPermissions.userId,
      set: { permissions: normalized, updatedBy: actorId, updatedAt: new Date() },
    });
  return normalized;
}
