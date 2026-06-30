"use server";

import { db } from "@/db";
import { payments, studentFeeAccounts, students } from "@/db/schema";
import { eq, and, sql, desc, gte } from "drizzle-orm";
import { hasPermission } from "@/lib/permissions";
import { PERMISSIONS } from "@/lib/constants";
import { toNumber } from "@/lib/money";
import { requireSession } from "@/lib/session";

async function requireAuth() {
  const session = await requireSession();
  if (!hasPermission(session.user.permissions, PERMISSIONS.REPORTS_READ)) {
    throw new Error("Forbidden");
  }
  return session;
}

const PERIOD_INTERVALS = {
  daily: sql`now() - interval '1 day'`,
  weekly: sql`now() - interval '7 days'`,
  monthly: sql`now() - interval '30 days'`,
  annual: sql`now() - interval '365 days'`,
} as const;

export async function getDefaultersReport() {
  const session = await requireAuth();

  const rows = await db
    .select({
      admissionNo: students.admissionNo,
      firstName: students.firstName,
      lastName: students.lastName,
      balance: studentFeeAccounts.balance,
      paid: studentFeeAccounts.paidAmount,
      expected: studentFeeAccounts.expectedAmount,
    })
    .from(studentFeeAccounts)
    .innerJoin(students, eq(studentFeeAccounts.studentId, students.id))
    .where(
      and(
        eq(studentFeeAccounts.schoolId, session.user.schoolId),
        sql`${studentFeeAccounts.balance}::numeric > 0`
      )
    )
    .orderBy(desc(studentFeeAccounts.balance))
    .limit(100);

  return rows.map((r) => ({
    ...r,
    balance: toNumber(r.balance),
    paid: toNumber(r.paid),
    expected: toNumber(r.expected),
    studentName: `${r.firstName} ${r.lastName}`,
  }));
}

export async function getCollectionReport(period: "daily" | "weekly" | "monthly" | "annual") {
  const session = await requireAuth();
  const since = PERIOD_INTERVALS[period];

  const [summary, rows] = await Promise.all([
    db
      .select({
        total: sql<string>`coalesce(sum(${payments.amount}), 0)`,
        count: sql<number>`count(*)::int`,
      })
      .from(payments)
      .where(
        and(
          eq(payments.schoolId, session.user.schoolId),
          eq(payments.paymentStatus, "success"),
          gte(payments.createdAt, since)
        )
      ),

    db.query.payments.findMany({
      where: and(
        eq(payments.schoolId, session.user.schoolId),
        eq(payments.paymentStatus, "success"),
        gte(payments.createdAt, since)
      ),
      with: { student: true },
      orderBy: [desc(payments.createdAt)],
      limit: 50,
    }),
  ]);

  return {
    total: toNumber(summary[0]?.total),
    count: summary[0]?.count ?? 0,
    payments: rows,
  };
}
