import { db } from "@/db";
import { permissions, rolePermissions } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function getUserPermissions(roleId: string): Promise<string[]> {
  const rows = await db
    .select({ module: permissions.module, action: permissions.action })
    .from(rolePermissions)
    .innerJoin(permissions, eq(rolePermissions.permissionId, permissions.id))
    .where(eq(rolePermissions.roleId, roleId));

  return rows.map((r) => `${r.module}.${r.action}`);
}

export { hasPermission, hasAnyPermission } from "./permissions";
