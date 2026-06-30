import { db } from "@/db";
import { auditLogs } from "@/db/schema";

export type AuditAction = "create" | "update" | "delete" | "login" | "logout";

interface AuditParams {
  schoolId: string;
  userId?: string | null;
  action: AuditAction;
  entity: string;
  entityId?: string;
  oldValues?: Record<string, unknown> | null;
  newValues?: Record<string, unknown> | null;
  ipAddress?: string | null;
  userAgent?: string | null;
}

export async function createAuditLog(params: AuditParams) {
  await db.insert(auditLogs).values({
    schoolId: params.schoolId,
    userId: params.userId ?? null,
    action: params.action,
    entity: params.entity,
    entityId: params.entityId ?? null,
    oldValues: params.oldValues ?? null,
    newValues: params.newValues ?? null,
    ipAddress: params.ipAddress ?? null,
    userAgent: params.userAgent ?? null,
  });
}
