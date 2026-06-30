"use server";

import { unstable_cache } from "next/cache";
import { db } from "@/db";
import {
  students,
  payments,
  studentFeeAccounts,
  classes,
} from "@/db/schema";
import { eq, and, sql, desc, gte } from "drizzle-orm";
import { hasPermission } from "@/lib/permissions";
import { PERMISSIONS } from "@/lib/constants";
import { toNumber } from "@/lib/money";
import { requireSession } from "@/lib/session";

async function requireAuth() {
  const session = await requireSession();
  if (!hasPermission(session.user.permissions, PERMISSIONS.DASHBOARD_READ)) {
    throw new Error("Forbidden");
  }
  return session;
}

async function _getDashboardStats(schoolId: string) {

  const [studentStats, feeStats, todayStats, recentPayments] = await Promise.all([
    db
      .select({
        total: sql<number>`count(*)::int`,
        active: sql<number>`count(*) filter (where ${students.status} = 'active')::int`,
      })
      .from(students)
      .where(eq(students.schoolId, schoolId)),

    db
      .select({
        expected: sql<string>`coalesce(sum(${studentFeeAccounts.expectedAmount} - ${studentFeeAccounts.discountAmount} - ${studentFeeAccounts.scholarshipAmount}), 0)`,
        collected: sql<string>`coalesce(sum(${studentFeeAccounts.paidAmount}), 0)`,
        outstanding: sql<string>`coalesce(sum(${studentFeeAccounts.balance}), 0)`,
      })
      .from(studentFeeAccounts)
      .where(eq(studentFeeAccounts.schoolId, schoolId)),

    db
      .select({
        total: sql<string>`coalesce(sum(${payments.amount}), 0)`,
        count: sql<number>`count(*)::int`,
      })
      .from(payments)
      .where(
        and(
          eq(payments.schoolId, schoolId),
          eq(payments.paymentStatus, "success"),
          gte(payments.createdAt, sql`date_trunc('day', now())`)
        )
      ),

    db.query.payments.findMany({
      where: and(eq(payments.schoolId, schoolId), eq(payments.paymentStatus, "success")),
      with: { student: { with: { class: true } } },
      orderBy: [desc(payments.createdAt)],
      limit: 8,
    }),
  ]);

  return {
    totalStudents: studentStats[0]?.total ?? 0,
    activeStudents: studentStats[0]?.active ?? 0,
    totalExpected: toNumber(feeStats[0]?.expected),
    totalCollected: toNumber(feeStats[0]?.collected),
    outstanding: toNumber(feeStats[0]?.outstanding),
    todayCollections: toNumber(todayStats[0]?.total),
    todayCount: todayStats[0]?.count ?? 0,
    recentPayments: recentPayments.map((p) => ({
      id: p.id,
      amount: toNumber(p.amount),
      method: p.paymentMethod,
      source: p.source,
      studentName: p.student ? `${p.student.firstName} ${p.student.lastName}` : "Unknown",
      admissionNo: p.student?.admissionNo ?? "",
      className: p.student?.class?.name ?? "",
      createdAt: p.createdAt.toISOString(),
    })),
  };
}

export async function getDashboardStats() {
  const session = await requireAuth();
  const schoolId = session.user.schoolId;
  return unstable_cache(
    (id: string) => _getDashboardStats(id),
    ["dashboard-stats", schoolId],
    { revalidate: 60, tags: ["dashboard", `school:${schoolId}:dashboard`] }
  )(schoolId);
}

async function _getCollectionTrends(schoolId: string) {
  const [daily, monthly, sources] = await Promise.all([
    db
      .select({
        label: sql<string>`to_char(${payments.createdAt}, 'Mon DD')`,
        total: sql<string>`coalesce(sum(${payments.amount}), 0)`,
        count: sql<number>`count(*)::int`,
      })
      .from(payments)
      .where(
        and(
          eq(payments.schoolId, schoolId),
          eq(payments.paymentStatus, "success"),
          gte(payments.createdAt, sql`now() - interval '7 days'`)
        )
      )
      .groupBy(sql`date(${payments.createdAt})`, sql`to_char(${payments.createdAt}, 'Mon DD')`)
      .orderBy(sql`date(${payments.createdAt})`),

    db
      .select({
        label: sql<string>`to_char(${payments.createdAt}, 'Mon YYYY')`,
        total: sql<string>`coalesce(sum(${payments.amount}), 0)`,
        count: sql<number>`count(*)::int`,
      })
      .from(payments)
      .where(
        and(
          eq(payments.schoolId, schoolId),
          eq(payments.paymentStatus, "success"),
          gte(payments.createdAt, sql`now() - interval '6 months'`)
        )
      )
      .groupBy(
        sql`date_trunc('month', ${payments.createdAt})`,
        sql`to_char(${payments.createdAt}, 'Mon YYYY')`
      )
      .orderBy(sql`date_trunc('month', ${payments.createdAt})`),

    db
      .select({
        source: payments.source,
        total: sql<string>`coalesce(sum(${payments.amount}), 0)`,
        count: sql<number>`count(*)::int`,
      })
      .from(payments)
      .where(and(eq(payments.schoolId, schoolId), eq(payments.paymentStatus, "success")))
      .groupBy(payments.source),
  ]);

  return {
    daily: daily.map((d) => ({ ...d, total: toNumber(d.total) })),
    monthly: monthly.map((m) => ({ ...m, total: toNumber(m.total) })),
    sources: sources.map((s) => ({ ...s, total: toNumber(s.total) })),
  };
}

export async function getCollectionTrends() {
  const session = await requireAuth();
  const schoolId = session.user.schoolId;
  return unstable_cache(
    (id: string) => _getCollectionTrends(id),
    ["collection-trends", schoolId],
    { revalidate: 120, tags: ["dashboard", `school:${schoolId}:dashboard`] }
  )(schoolId);
}

async function _getClassWiseStats(schoolId: string) {
  const rows = await db
    .select({
      className: classes.name,
      expected: sql<string>`coalesce(sum(${studentFeeAccounts.expectedAmount} - ${studentFeeAccounts.discountAmount} - ${studentFeeAccounts.scholarshipAmount}), 0)`,
      collected: sql<string>`coalesce(sum(${studentFeeAccounts.paidAmount}), 0)`,
      outstanding: sql<string>`coalesce(sum(${studentFeeAccounts.balance}), 0)`,
      studentCount: sql<number>`count(distinct ${students.id})::int`,
    })
    .from(studentFeeAccounts)
    .innerJoin(students, eq(studentFeeAccounts.studentId, students.id))
    .leftJoin(classes, eq(students.classId, classes.id))
    .where(eq(studentFeeAccounts.schoolId, schoolId))
    .groupBy(classes.name, classes.sortOrder)
    .orderBy(classes.sortOrder);

  return rows.map((r) => ({
    className: r.className ?? "Unassigned",
    expected: toNumber(r.expected),
    collected: toNumber(r.collected),
    outstanding: toNumber(r.outstanding),
    studentCount: r.studentCount,
    percentage:
      toNumber(r.expected) > 0
        ? Math.round((toNumber(r.collected) / toNumber(r.expected)) * 100)
        : 0,
  }));
}

export async function getClassWiseStats() {
  const session = await requireAuth();
  const schoolId = session.user.schoolId;
  return unstable_cache(
    (id: string) => _getClassWiseStats(id),
    ["class-wise-stats", schoolId],
    { revalidate: 120, tags: ["dashboard", `school:${schoolId}:dashboard`] }
  )(schoolId);
}

export async function invalidateDashboardCache(schoolId: string) {
  const { revalidateTag } = await import("next/cache");
  revalidateTag(`school:${schoolId}:dashboard`);
}

async function _getRecentPayments(schoolId: string) {
  const recentPayments = await db.query.payments.findMany({
    where: and(eq(payments.schoolId, schoolId), eq(payments.paymentStatus, "success")),
    with: { student: { with: { class: true } } },
    orderBy: [desc(payments.createdAt)],
    limit: 8,
  });

  return recentPayments.map((p) => ({
    id: p.id,
    amount: toNumber(p.amount),
    method: p.paymentMethod,
    source: p.source,
    studentName: p.student ? `${p.student.firstName} ${p.student.lastName}` : "Unknown",
    admissionNo: p.student?.admissionNo ?? "",
    className: p.student?.class?.name ?? "",
    createdAt: p.createdAt.toISOString(),
  }));
}

export async function getRecentPayments() {
  const session = await requireAuth();
  const schoolId = session.user.schoolId;
  return unstable_cache(
    (id: string) => _getRecentPayments(id),
    ["recent-payments", schoolId],
    { revalidate: 60, tags: ["dashboard", `school:${schoolId}:dashboard`] }
  )(schoolId);
}
