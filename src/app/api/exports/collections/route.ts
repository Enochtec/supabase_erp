import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/db";
import { payments } from "@/db/schema";
import { eq, and, desc, gte } from "drizzle-orm";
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

const PERIOD_MS = {
  daily: 24 * 3600 * 1000,
  weekly: 7 * 24 * 3600 * 1000,
  monthly: 30 * 24 * 3600 * 1000,
  annual: 365 * 24 * 3600 * 1000,
} as const;

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return new NextResponse("Unauthorized", { status: 401 });
  if (!hasPermission(session.user.permissions, PERMISSIONS.REPORTS_EXPORT)) {
    return new NextResponse("Forbidden", { status: 403 });
  }

  const period = (req.nextUrl.searchParams.get("period") ?? "monthly") as keyof typeof PERIOD_MS;
  const since = new Date(Date.now() - (PERIOD_MS[period] ?? PERIOD_MS.monthly));

  const rows = await db.query.payments.findMany({
    where: and(
      eq(payments.schoolId, session.user.schoolId),
      eq(payments.paymentStatus, "success"),
      gte(payments.createdAt, since)
    ),
    with: { student: { with: { class: true } }, recordedBy: true },
    orderBy: [desc(payments.createdAt)],
  });

  const headers = [
    "Date",
    "Receipt No",
    "Student Name",
    "Admission No",
    "Class",
    "Amount (KES)",
    "Method",
    "Source",
    "Guardian Phone",
    "Recorded By",
  ];

  const lines = [
    headers.join(","),
    ...rows.map((p) =>
      [
        new Date(p.createdAt).toLocaleDateString("en-KE"),
        p.receiptNo ?? "",
        p.student ? `${p.student.firstName} ${p.student.lastName}` : "",
        p.student?.admissionNo ?? "",
        p.student?.class?.name ?? "",
        toNumber(p.amount),
        p.paymentMethod,
        p.source,
        p.guardianPhone ?? "",
        p.recordedBy?.name ?? "System",
      ]
        .map(escapeCSV)
        .join(",")
    ),
  ];

  const csv = lines.join("\r\n");
  const filename = `collections-${period}-${new Date().toISOString().slice(0, 10)}.csv`;

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
