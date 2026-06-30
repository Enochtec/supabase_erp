import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/db";
import { payments, schools } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { toNumber } from "@/lib/money";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ paymentId: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const { paymentId } = await params;

  const payment = await db.query.payments.findFirst({
    where: and(eq(payments.id, paymentId), eq(payments.schoolId, session.user.schoolId)),
    with: {
      student: { with: { class: true } },
      recordedBy: true,
    },
  });

  if (!payment) {
    return new NextResponse("Payment not found", { status: 404 });
  }

  const schoolInfo = await db.query.schools.findFirst({
    where: eq(schools.id, session.user.schoolId),
  });

  const student = payment.student;
  const amount = toNumber(payment.amount);
  const balance = toNumber(payment.balanceAfter);
  const paid = toNumber(payment.totalPaid);
  const date = new Date(payment.createdAt).toLocaleDateString("en-KE", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const methodLabels: Record<string, string> = {
    mpesa: "M-Pesa",
    cash: "Cash",
    bank: "Bank Transfer",
    cheque: "Cheque",
  };

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Receipt ${payment.receiptNo ?? payment.id.slice(0, 8).toUpperCase()}</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'Segoe UI', Arial, sans-serif; background: #f5f5f5; padding: 24px; }
  .receipt {
    max-width: 480px; margin: 0 auto; background: #fff;
    border-radius: 8px; box-shadow: 0 2px 16px rgba(0,0,0,0.08);
    overflow: hidden;
  }
  .header {
    background: #1d4ed8; color: #fff; padding: 24px; text-align: center;
  }
  .header h1 { font-size: 22px; font-weight: 700; }
  .header p { font-size: 13px; opacity: 0.8; margin-top: 4px; }
  .badge {
    display: inline-block; background: #22c55e; color: #fff;
    border-radius: 20px; padding: 4px 14px; font-size: 12px;
    font-weight: 600; margin-top: 10px;
  }
  .body { padding: 24px; }
  .amount-block { text-align: center; padding: 20px 0; border-bottom: 1px dashed #e5e7eb; }
  .amount-block .label { font-size: 12px; color: #6b7280; text-transform: uppercase; letter-spacing: .05em; }
  .amount-block .amount { font-size: 36px; font-weight: 700; color: #1d4ed8; margin-top: 4px; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-top: 20px; }
  .field { }
  .field .label { font-size: 11px; color: #6b7280; text-transform: uppercase; letter-spacing: .05em; margin-bottom: 2px; }
  .field .value { font-size: 14px; font-weight: 500; color: #111827; }
  .balance-row {
    display: flex; justify-content: space-between; align-items: center;
    background: #f9fafb; border-radius: 6px; padding: 12px 16px; margin-top: 20px;
    border: 1px solid #e5e7eb;
  }
  .balance-row .label { font-size: 13px; color: #374151; }
  .balance-row .value { font-size: 16px; font-weight: 700; }
  .balance-row .value.clear { color: #22c55e; }
  .balance-row .value.owed { color: #f59e0b; }
  .footer { text-align: center; padding: 16px 24px; font-size: 11px; color: #9ca3af; border-top: 1px solid #f3f4f6; }
  @media print {
    body { background: #fff; padding: 0; }
    .receipt { box-shadow: none; }
    .no-print { display: none; }
  }
</style>
</head>
<body>
<div class="receipt">
  <div class="header">
    <h1>${schoolInfo?.name ?? "School Finance Office"}</h1>
    <p>Official Fee Receipt</p>
    <span class="badge">${payment.paymentStatus === "refunded" ? "REFUNDED" : "PAID"}</span>
  </div>
  <div class="body">
    <div class="amount-block">
      <div class="label">Amount Received</div>
      <div class="amount">KES ${amount.toLocaleString()}</div>
    </div>
    <div class="grid">
      <div class="field">
        <div class="label">Receipt No</div>
        <div class="value">${payment.receiptNo ?? "—"}</div>
      </div>
      <div class="field">
        <div class="label">Date</div>
        <div class="value">${date}</div>
      </div>
      <div class="field">
        <div class="label">Student</div>
        <div class="value">${student ? `${student.firstName} ${student.lastName}` : "—"}</div>
      </div>
      <div class="field">
        <div class="label">Admission No</div>
        <div class="value">${student?.admissionNo ?? "—"}</div>
      </div>
      <div class="field">
        <div class="label">Class</div>
        <div class="value">${student?.class?.name ?? "—"}</div>
      </div>
      <div class="field">
        <div class="label">Method</div>
        <div class="value">${methodLabels[payment.paymentMethod] ?? payment.paymentMethod}</div>
      </div>
      ${payment.mpesaReceiptNo ? `
      <div class="field">
        <div class="label">M-Pesa Ref</div>
        <div class="value">${payment.mpesaReceiptNo}</div>
      </div>` : ""}
      ${payment.guardianName ? `
      <div class="field">
        <div class="label">Received From</div>
        <div class="value">${payment.guardianName}</div>
      </div>` : ""}
      <div class="field">
        <div class="label">Total Paid (Term)</div>
        <div class="value">KES ${paid.toLocaleString()}</div>
      </div>
      <div class="field">
        <div class="label">Recorded By</div>
        <div class="value">${payment.recordedBy?.name ?? "System"}</div>
      </div>
    </div>
    <div class="balance-row">
      <span class="label">Outstanding Balance</span>
      <span class="value ${balance === 0 ? "clear" : "owed"}">
        ${balance === 0 ? "FULLY PAID" : `KES ${balance.toLocaleString()}`}
      </span>
    </div>
  </div>
  <div class="footer">
    This is a computer-generated receipt. For queries contact the Finance Office.
  </div>
</div>
<div class="no-print" style="text-align:center;margin-top:16px">
  <button onclick="window.print()" style="background:#1d4ed8;color:#fff;border:none;border-radius:6px;padding:10px 24px;font-size:14px;cursor:pointer;">
    Print Receipt
  </button>
</div>
</body>
</html>`;

  return new NextResponse(html, {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
