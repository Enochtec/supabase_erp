"use server";

import { db } from "@/db";
import { guardians, studentGuardians, students } from "@/db/schema";
import { eq, and, or, ilike, desc, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { PERMISSIONS } from "@/lib/constants";
import { createAuditLog } from "@/lib/audit";
import { requirePermission } from "@/lib/session";
import { z } from "zod";

const DEFAULT_PAGE_SIZE = 50;

export async function getGuardians(search?: string, page = 1, limit = DEFAULT_PAGE_SIZE) {
  const session = await requirePermission(PERMISSIONS.GUARDIANS_READ);
  const offset = (page - 1) * limit;

  const searchTerm = search?.trim() ? `%${search.trim()}%` : null;
  const searchCondition = searchTerm
    ? or(
        ilike(guardians.firstName, searchTerm),
        ilike(guardians.lastName, searchTerm),
        ilike(guardians.phone, searchTerm),
        ilike(guardians.email, searchTerm)
      )
    : undefined;

  const where = and(eq(guardians.schoolId, session.user.schoolId), searchCondition);

  const [rows, [countRow]] = await Promise.all([
    db.query.guardians.findMany({
      where,
      with: {
        students: {
          with: { student: { with: { class: true } } },
        },
      },
      orderBy: [desc(guardians.createdAt)],
      limit,
      offset,
    }),
    db
      .select({ total: sql<number>`count(*)::int` })
      .from(guardians)
      .where(where),
  ]);

  return { guardians: rows, total: countRow?.total ?? 0, page, limit };
}

const guardianSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  phone: z.string().min(10),
  email: z.string().email().optional().or(z.literal("")),
  idNumber: z.string().optional(),
  address: z.string().optional(),
  portalEnabled: z.coerce.boolean().optional(),
  studentId: z.string().uuid().optional(),
  relationship: z.enum(["father", "mother", "guardian", "other"]).optional(),
  isPrimary: z.coerce.boolean().optional(),
});

export async function createGuardian(formData: FormData) {
  const session = await requirePermission(PERMISSIONS.GUARDIANS_CREATE);

  const parsed = guardianSchema.safeParse({
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    phone: formData.get("phone"),
    email: formData.get("email") || undefined,
    idNumber: formData.get("idNumber") || undefined,
    address: formData.get("address") || undefined,
    portalEnabled: formData.get("portalEnabled") === "on",
    studentId: formData.get("studentId") || undefined,
    relationship: formData.get("relationship") || "guardian",
    isPrimary: formData.get("isPrimary") === "on",
  });

  if (!parsed.success) {
    return { success: false, error: parsed.error.errors[0]?.message ?? "Invalid input" };
  }

  const [guardian] = await db
    .insert(guardians)
    .values({
      schoolId: session.user.schoolId,
      firstName: parsed.data.firstName,
      lastName: parsed.data.lastName,
      phone: parsed.data.phone,
      email: parsed.data.email || null,
      idNumber: parsed.data.idNumber ?? null,
      address: parsed.data.address ?? null,
      portalEnabled: parsed.data.portalEnabled ?? false,
    })
    .returning();

  if (parsed.data.studentId) {
    await db.insert(studentGuardians).values({
      studentId: parsed.data.studentId,
      guardianId: guardian.id,
      relationship: parsed.data.relationship ?? "guardian",
      isPrimary: parsed.data.isPrimary ?? true,
    });
  }

  await createAuditLog({
    schoolId: session.user.schoolId,
    userId: session.user.id,
    action: "create",
    entity: "guardians",
    entityId: guardian.id,
    newValues: parsed.data,
  });

  revalidatePath("/guardians");
  return { success: true, guardianId: guardian.id };
}

export async function linkGuardianToStudent(formData: FormData) {
  const session = await requirePermission(PERMISSIONS.GUARDIANS_UPDATE);

  const studentId = formData.get("studentId") as string;
  const guardianId = formData.get("guardianId") as string;
  const relationship = (formData.get("relationship") as string) || "guardian";
  const isPrimary = formData.get("isPrimary") === "on";

  if (!studentId || !guardianId) {
    return { success: false, error: "Student and guardian required" };
  }

  const [student, guardian] = await Promise.all([
    db.query.students.findFirst({
      where: and(eq(students.id, studentId), eq(students.schoolId, session.user.schoolId)),
      columns: { id: true },
    }),
    db.query.guardians.findFirst({
      where: and(eq(guardians.id, guardianId), eq(guardians.schoolId, session.user.schoolId)),
      columns: { id: true },
    }),
  ]);

  if (!student || !guardian) {
    return { success: false, error: "Student or guardian not found" };
  }

  await db.insert(studentGuardians).values({
    studentId,
    guardianId,
    relationship,
    isPrimary,
  });

  revalidatePath("/guardians");
  revalidatePath(`/students/${studentId}`);
  return { success: true };
}

export async function getStudentsForLinking() {
  const session = await requirePermission(PERMISSIONS.GUARDIANS_READ);

  return db.query.students.findMany({
    where: and(eq(students.schoolId, session.user.schoolId), eq(students.status, "active")),
    columns: { id: true, firstName: true, lastName: true, admissionNo: true },
    orderBy: [desc(students.createdAt)],
    limit: 200,
  });
}
