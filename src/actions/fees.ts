"use server";

import { db } from "@/db";
import {
  feeItems,
  feeStructures,
  feeStructureLines,
  terms,
  academicYears,
  classes,
  studentFeeAccounts,
  students,
} from "@/db/schema";
import { eq, and, desc } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { PERMISSIONS } from "@/lib/constants";
import { toNumber } from "@/lib/money";
import { requirePermission } from "@/lib/session";
import { z } from "zod";

export async function getFeeStructures() {
  const session = await requirePermission(PERMISSIONS.FEES_READ);

  return db.query.feeStructures.findMany({
    where: eq(feeStructures.schoolId, session.user.schoolId),
    with: {
      class: true,
      term: true,
      lines: { with: { feeItem: true } },
    },
    orderBy: [desc(feeStructures.createdAt)],
  });
}

export async function getFeeSetupData() {
  const session = await requirePermission(PERMISSIONS.FEES_READ);

  const [year, termList, classList, items] = await Promise.all([
    db.query.academicYears.findFirst({
      where: and(
        eq(academicYears.schoolId, session.user.schoolId),
        eq(academicYears.isCurrent, true)
      ),
    }),
    db.query.terms.findMany({
      where: eq(terms.schoolId, session.user.schoolId),
      orderBy: (t, { asc }) => [asc(t.termNumber)],
    }),
    db.query.classes.findMany({
      where: eq(classes.schoolId, session.user.schoolId),
      orderBy: (c, { asc }) => [asc(c.sortOrder)],
    }),
    db.query.feeItems.findMany({
      where: eq(feeItems.schoolId, session.user.schoolId),
    }),
  ]);

  return { year, terms: termList, classes: classList, feeItems: items };
}

const structureSchema = z.object({
  classId: z.string().uuid(),
  termId: z.string().uuid(),
  name: z.string().min(1),
  tuition: z.coerce.number().min(0),
  activity: z.coerce.number().min(0).optional(),
  lunch: z.coerce.number().min(0).optional(),
});

export async function createFeeStructure(formData: FormData) {
  const session = await requirePermission(PERMISSIONS.FEES_CREATE);

  const parsed = structureSchema.safeParse({
    classId: formData.get("classId"),
    termId: formData.get("termId"),
    name: formData.get("name"),
    tuition: formData.get("tuition"),
    activity: formData.get("activity") || 0,
    lunch: formData.get("lunch") || 0,
  });

  if (!parsed.success) {
    return { success: false, error: parsed.error.errors[0]?.message ?? "Invalid input" };
  }

  const year = await db.query.academicYears.findFirst({
    where: and(
      eq(academicYears.schoolId, session.user.schoolId),
      eq(academicYears.isCurrent, true)
    ),
  });
  if (!year) return { success: false, error: "No active academic year" };

  const items = await db.query.feeItems.findMany({
    where: eq(feeItems.schoolId, session.user.schoolId),
  });
  const itemMap = new Map(items.map((i) => [i.code, i.id]));

  const lineAmounts = [
    { code: "TUITION", amount: parsed.data.tuition },
    { code: "ACTIVITY", amount: parsed.data.activity ?? 0 },
    { code: "LUNCH", amount: parsed.data.lunch ?? 0 },
  ].filter((l) => l.amount > 0);

  const totalAmount = lineAmounts.reduce((s, l) => s + l.amount, 0);

  const [structure] = await db
    .insert(feeStructures)
    .values({
      schoolId: session.user.schoolId,
      academicYearId: year.id,
      termId: parsed.data.termId,
      classId: parsed.data.classId,
      name: parsed.data.name,
      totalAmount: totalAmount.toFixed(2),
    })
    .returning();

  for (const line of lineAmounts) {
    const feeItemId = itemMap.get(line.code);
    if (!feeItemId) continue;
    await db.insert(feeStructureLines).values({
      feeStructureId: structure.id,
      feeItemId,
      amount: line.amount.toFixed(2),
    });
  }

  revalidatePath("/fees");
  return { success: true };
}

export async function assignFeesToStudents() {
  const session = await requirePermission(PERMISSIONS.FEES_UPDATE);

  const currentTerm = await db.query.terms.findFirst({
    where: and(eq(terms.schoolId, session.user.schoolId), eq(terms.isCurrent, true)),
  });
  if (!currentTerm) return { success: false, error: "No current term configured" };

  const activeStudents = await db.query.students.findMany({
    where: and(eq(students.schoolId, session.user.schoolId), eq(students.status, "active")),
  });

  const structures = await db.query.feeStructures.findMany({
    where: and(
      eq(feeStructures.schoolId, session.user.schoolId),
      eq(feeStructures.termId, currentTerm.id),
      eq(feeStructures.isActive, true)
    ),
  });

  let assigned = 0;
  for (const student of activeStudents) {
    if (!student.classId) continue;
    const structure = structures.find((s) => s.classId === student.classId);
    if (!structure) continue;

    const existing = await db.query.studentFeeAccounts.findFirst({
      where: and(
        eq(studentFeeAccounts.studentId, student.id),
        eq(studentFeeAccounts.termId, currentTerm.id)
      ),
    });
    if (existing) continue;

    const expected = toNumber(structure.totalAmount);
    await db.insert(studentFeeAccounts).values({
      schoolId: session.user.schoolId,
      studentId: student.id,
      feeStructureId: structure.id,
      academicYearId: currentTerm.academicYearId,
      termId: currentTerm.id,
      expectedAmount: expected.toFixed(2),
      balance: expected.toFixed(2),
    });
    assigned++;
  }

  revalidatePath("/fees");
  revalidatePath("/dashboard");
  return { success: true, assigned };
}

export async function getStudentFeeSummary(studentId: string) {
  const session = await requirePermission(PERMISSIONS.FEES_READ);

  const accounts = await db.query.studentFeeAccounts.findMany({
    where: and(
      eq(studentFeeAccounts.schoolId, session.user.schoolId),
      eq(studentFeeAccounts.studentId, studentId)
    ),
    with: { feeStructure: { with: { term: true } } },
    orderBy: [desc(studentFeeAccounts.createdAt)],
  });

  return accounts.map((a) => ({
    id: a.id,
    term: a.feeStructure?.term?.name ?? "Term",
    expected: toNumber(a.expectedAmount),
    paid: toNumber(a.paidAmount),
    balance: toNumber(a.balance),
    status: a.status,
  }));
}
