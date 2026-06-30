"use server";

import { db } from "@/db";
import { students, classes } from "@/db/schema";
import { eq, and, or, ilike, desc, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { generateAdmissionNo } from "@/lib/admission";
import { createAuditLog } from "@/lib/audit";
import { hasPermission } from "@/lib/permissions";
import { PERMISSIONS } from "@/lib/constants";
import { requireSession } from "@/lib/session";
import { z } from "zod";

const studentSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  gender: z.enum(["male", "female", "other"]).optional(),
  dateOfBirth: z.string().optional(),
  classId: z.string().uuid().optional().nullable(),
  streamId: z.string().uuid().optional().nullable(),
  status: z.enum(["active", "transferred", "graduated", "suspended"]).default("active"),
  notes: z.string().optional(),
});

async function requireAuth(permission?: string) {
  const session = await requireSession();
  if (permission && !hasPermission(session.user.permissions, permission)) {
    throw new Error("Forbidden");
  }
  return session;
}

const DEFAULT_PAGE_SIZE = 50;

export async function getStudents(
  search?: string,
  status?: string,
  page = 1,
  limit = DEFAULT_PAGE_SIZE
) {
  const session = await requireAuth(PERMISSIONS.STUDENTS_READ);
  const offset = (page - 1) * limit;

  const conditions = [eq(students.schoolId, session.user.schoolId)];

  if (status && status !== "all") {
    conditions.push(eq(students.status, status));
  }

  if (search?.trim()) {
    const term = `%${search.trim()}%`;
    conditions.push(
      or(
        ilike(students.firstName, term),
        ilike(students.lastName, term),
        ilike(students.admissionNo, term)
      )!
    );
  }

  const where = and(...conditions);

  const [rows, [countRow]] = await Promise.all([
    db.query.students.findMany({
      where,
      with: { class: true, stream: true },
      orderBy: [desc(students.createdAt)],
      limit,
      offset,
    }),
    db.select({ total: sql<number>`count(*)::int` }).from(students).where(where),
  ]);

  return { students: rows, total: countRow?.total ?? 0, page, limit };
}

export async function getStudent(id: string) {
  const session = await requireAuth(PERMISSIONS.STUDENTS_READ);

  return db.query.students.findFirst({
    where: and(eq(students.id, id), eq(students.schoolId, session.user.schoolId)),
    with: {
      class: true,
      stream: true,
      guardians: { with: { guardian: true } },
    },
  });
}

export async function getClassesAndStreams() {
  const session = await requireAuth(PERMISSIONS.STUDENTS_READ);

  const classList = await db.query.classes.findMany({
    where: eq(classes.schoolId, session.user.schoolId),
    with: { streams: true },
    orderBy: (c, { asc }) => [asc(c.sortOrder)],
  });

  return classList;
}

export async function createStudent(formData: FormData) {
  const session = await requireAuth(PERMISSIONS.STUDENTS_CREATE);

  const parsed = studentSchema.safeParse({
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    gender: formData.get("gender") || undefined,
    dateOfBirth: formData.get("dateOfBirth") || undefined,
    classId: formData.get("classId") || null,
    streamId: formData.get("streamId") || null,
    status: formData.get("status") || "active",
    notes: formData.get("notes") || undefined,
  });

  if (!parsed.success) {
    return { success: false, error: parsed.error.errors[0]?.message ?? "Invalid input" };
  }

  const admissionNo = await generateAdmissionNo({ schoolId: session.user.schoolId });

  const [student] = await db
    .insert(students)
    .values({
      schoolId: session.user.schoolId,
      admissionNo,
      firstName: parsed.data.firstName,
      lastName: parsed.data.lastName,
      gender: parsed.data.gender ?? null,
      dateOfBirth: parsed.data.dateOfBirth ?? null,
      classId: parsed.data.classId ?? null,
      streamId: parsed.data.streamId ?? null,
      status: parsed.data.status,
      enrolledAt: new Date().toISOString().split("T")[0],
      notes: parsed.data.notes ?? null,
    })
    .returning();

  await createAuditLog({
    schoolId: session.user.schoolId,
    userId: session.user.id,
    action: "create",
    entity: "students",
    entityId: student.id,
    newValues: { admissionNo, ...parsed.data },
  });

  revalidatePath("/students");
  return { success: true, studentId: student.id, admissionNo };
}

export async function updateStudent(id: string, formData: FormData) {
  const session = await requireAuth(PERMISSIONS.STUDENTS_UPDATE);

  const existing = await db.query.students.findFirst({
    where: and(eq(students.id, id), eq(students.schoolId, session.user.schoolId)),
  });

  if (!existing) return { success: false, error: "Student not found" };

  const parsed = studentSchema.safeParse({
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    gender: formData.get("gender") || undefined,
    dateOfBirth: formData.get("dateOfBirth") || undefined,
    classId: formData.get("classId") || null,
    streamId: formData.get("streamId") || null,
    status: formData.get("status") || "active",
    notes: formData.get("notes") || undefined,
  });

  if (!parsed.success) {
    return { success: false, error: parsed.error.errors[0]?.message ?? "Invalid input" };
  }

  await db
    .update(students)
    .set({
      ...parsed.data,
      classId: parsed.data.classId ?? null,
      streamId: parsed.data.streamId ?? null,
      updatedAt: new Date(),
    })
    .where(eq(students.id, id));

  await createAuditLog({
    schoolId: session.user.schoolId,
    userId: session.user.id,
    action: "update",
    entity: "students",
    entityId: id,
    oldValues: existing,
    newValues: parsed.data,
  });

  revalidatePath("/students");
  revalidatePath(`/students/${id}`);
  return { success: true };
}

export async function deleteStudent(id: string) {
  const session = await requireAuth(PERMISSIONS.STUDENTS_DELETE);

  const existing = await db.query.students.findFirst({
    where: and(eq(students.id, id), eq(students.schoolId, session.user.schoolId)),
  });

  if (!existing) return { success: false, error: "Student not found" };

  await db.delete(students).where(eq(students.id, id));

  await createAuditLog({
    schoolId: session.user.schoolId,
    userId: session.user.id,
    action: "delete",
    entity: "students",
    entityId: id,
    oldValues: existing,
  });

  revalidatePath("/students");
  return { success: true };
}

export async function getStudentStats() {
  const session = await requireAuth(PERMISSIONS.DASHBOARD_READ);

  const [result] = await db
    .select({
      total: sql<number>`count(*)::int`,
      active: sql<number>`count(*) filter (where ${students.status} = 'active')::int`,
      graduated: sql<number>`count(*) filter (where ${students.status} = 'graduated')::int`,
      transferred: sql<number>`count(*) filter (where ${students.status} = 'transferred')::int`,
    })
    .from(students)
    .where(eq(students.schoolId, session.user.schoolId));

  return result ?? { total: 0, active: 0, graduated: 0, transferred: 0 };
}
