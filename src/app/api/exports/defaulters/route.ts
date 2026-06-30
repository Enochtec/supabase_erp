import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/db";
import { studentFeeAccounts, students, classes } from "@/db/schema";
import { eq, and, sql, desc } from "drizzle-orm";
import { hasPermission } from "@/lib/permissions";
import { PERMISSIONS } from "@/lib/constants";
import { toNumber } from "@/lib/money";

function escapeCSV(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return "";
  const str = String(value);
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function GET() {
  const session = await auth();
  if (!session?.user) return new NextResponse("Unauthorized", { status: 401 });
  if (!hasPermission(session.user.permissions, PERMISSIONS.REPORTS_EXPORT)) {
    return new NextResponse("Forbidden", { status: 403 });
  }

  const rows = await db
    .select({
      admissionNo: students.admissionNo,
      firstName: students.firstName,
      lastName: students.lastName,
      className: classes.name,
      balance: studentFeeAccounts.balance,
      paid: studentFeeAccounts.paidAmount,
      expected: studentFeeAccounts.expectedAmount,
      status: studentFeeAccounts.status,
    })
    .from(studentFeeAccounts)
    .innerJoin(students, eq(studentFeeAccounts.studentId, students.id))
    .leftJoin(classes, eq(students.classId, classes.id))
    .where(
      and(
        eq(studentFeeAccounts.schoolId, session.user.schoolId),
        sql`${studentFeeAccounts.balance}::numeric > 0`
      )
    )
    .orderBy(desc(studentFeeAccounts.balance));

  const headers = ["Admission No", "Student Name", "Class", "Expected (KES)", "Paid (KES)", "Balance (KES)", "Status"];
  const lines = [
    headers.join(","),
    ...rows.map((r) =>
      [
        r.admissionNo,
        `${r.firstName} ${r.lastName}`,
        r.className ?? "",
        toNumber(r.expected),
        toNumber(r.paid),
        toNumber(r.balance),
        r.status,
      ]
        .map(escapeCSV)
        .join(",")
    ),
  ];

  const csv = lines.join("\r\n");
  const filename = `defaulters-${new Date().toISOString().slice(0, 10)}.csv`;

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
