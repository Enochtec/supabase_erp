"use server";

import { db } from "@/db";
import { payments, studentFeeAccounts } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { hasPermission } from "@/lib/permissions";
import { PERMISSIONS } from "@/lib/constants";
import { createAuditLog } from "@/lib/audit";
import { toNumber, calcBalance } from "@/lib/money";
import { getSession } from "@/lib/session";

export async function processRefund(paymentId: string, reason: string) {
  const session = await getSession();
  if (!session?.user) return { success: false, error: "Unauthorized" };
  if (!hasPermission(session.user.permissions, PERMISSIONS.PAYMENTS_REFUND)) {
    return { success: false, error: "Insufficient permissions" };
  }

  const payment = await db.query.payments.findFirst({
    where: and(
      eq(payments.id, paymentId),
      eq(payments.schoolId, session.user.schoolId)
    ),
  });

  if (!payment) return { success: false, error: "Payment not found" };
  if (payment.paymentStatus !== "success") {
    return { success: false, error: "Only successful payments can be refunded" };
  }

  await db
    .update(payments)
    .set({
      paymentStatus: "refunded",
      notes: payment.notes ? `${payment.notes} | REFUND: ${reason}` : `REFUND: ${reason}`,
      updatedAt: new Date(),
    })
    .where(eq(payments.id, paymentId));

  if (payment.studentFeeAccountId) {
    const account = await db.query.studentFeeAccounts.findFirst({
      where: eq(studentFeeAccounts.id, payment.studentFeeAccountId),
    });
    if (account) {
      const refundedAmount = toNumber(payment.amount);
      const newPaid = Math.max(0, toNumber(account.paidAmount) - refundedAmount);
      const { balance } = calcBalance(
        toNumber(account.expectedAmount),
        newPaid,
        toNumber(account.discountAmount),
        toNumber(account.scholarshipAmount)
      );
      await db
        .update(studentFeeAccounts)
        .set({
          paidAmount: newPaid.toFixed(2),
          balance: balance.toFixed(2),
          status: balance > 0 ? "active" : "cleared",
          updatedAt: new Date(),
        })
        .where(eq(studentFeeAccounts.id, account.id));
    }
  }

  await createAuditLog({
    schoolId: session.user.schoolId,
    userId: session.user.id,
    action: "update",
    entity: "payments",
    entityId: paymentId,
    oldValues: { status: "success" },
    newValues: { status: "refunded", reason },
  });

  revalidatePath("/payments");
  revalidatePath("/dashboard");
  return { success: true };
}
