import { after } from "next/server";
import { db } from "@/db";
import { payments, studentFeeAccounts, smsMessages } from "@/db/schema";
import { eq } from "drizzle-orm";
import { calcBalance, toNumber } from "@/lib/money";
import { buildPaymentReceiptMessage, sendSMS } from "@/lib/sms";
import { sanitizeMsisdn } from "@/lib/mpesa";
import { revalidateTag } from "next/cache";

export interface DarajaCallbackBody {
  Body?: { stkCallback?: unknown };
  stkCallback?: unknown;
  [key: string]: unknown;
}

/**
 * Core handler for Safaricom Daraja STK-push callback.
 * Used by both /daraja/mpesaCallback and /api/mpesa/callback.
 */
export async function handleMpesaCallback(body: DarajaCallbackBody) {
  const payload = body?.Body?.stkCallback ?? body?.stkCallback ?? body;
  const checkoutRequestId = (payload as { CheckoutRequestID?: string })?.CheckoutRequestID;

  if (!checkoutRequestId) {
    return { success: false, error: "CheckoutRequestID missing", status: 400 };
  }

  const payment = await db.query.payments.findFirst({
    where: eq(payments.checkoutRequestId, checkoutRequestId),
    with: { student: true },
  });

  if (!payment) {
    return { success: false, error: "Payment not found", status: 404 };
  }

  const p = payload as {
    ResultCode?: number | string;
    resultCode?: number | string;
    ResultDesc?: string;
    resultDesc?: string;
    CallbackMetadata?: { Item?: { Name: string; Value: unknown }[] };
  };

  const resultCode = Number(p?.ResultCode ?? p?.resultCode ?? -1);
  const resultDesc = p?.ResultDesc ?? p?.resultDesc ?? "Unknown result";
  const items = Array.isArray(p?.CallbackMetadata?.Item) ? p.CallbackMetadata!.Item! : [];
  const meta = Object.fromEntries(items.map((item) => [item.Name, item.Value]));
  const confirmed = resultCode === 0;

  const prevPaid = toNumber(payment.prevPaid);
  const amount = toNumber(payment.amount);
  const newTotal = confirmed ? prevPaid + amount : prevPaid;

  let balance = toNumber(payment.balanceAfter);
  let overpaid = 0;

  // Atomic: update fee account + payment record together
  await db.transaction(async (tx) => {
    if (confirmed && payment.studentFeeAccountId) {
      const account = await tx.query.studentFeeAccounts.findFirst({
        where: eq(studentFeeAccounts.id, payment.studentFeeAccountId),
      });
      if (account) {
        const result = calcBalance(
          toNumber(account.expectedAmount),
          newTotal,
          toNumber(account.discountAmount),
          toNumber(account.scholarshipAmount)
        );
        balance = result.balance;
        overpaid = result.overpaid;

        await tx
          .update(studentFeeAccounts)
          .set({
            paidAmount: newTotal.toFixed(2),
            balance: balance.toFixed(2),
            status: balance === 0 ? "cleared" : "active",
            updatedAt: new Date(),
          })
          .where(eq(studentFeeAccounts.id, account.id));
      }
    }

    await tx
      .update(payments)
      .set({
        paymentStatus: confirmed ? "success" : "failed",
        resultCode,
        resultDesc,
        mpesaReceiptNo: meta.MpesaReceiptNumber ? String(meta.MpesaReceiptNumber) : null,
        callbackPayload: body as Record<string, unknown>,
        totalPaid: newTotal.toFixed(2),
        balanceAfter: balance.toFixed(2),
        overpaid: overpaid.toFixed(2),
        receiptNo: confirmed ? `MPESA-${meta.MpesaReceiptNumber ?? Date.now()}` : null,
        updatedAt: new Date(),
      })
      .where(eq(payments.id, payment.id));
  });

  // Invalidate per-school dashboard cache
  revalidateTag(`school:${payment.schoolId}:dashboard`);

  // SMS after response — never block the Daraja webhook
  if (confirmed && payment.student) {
    const smsText = buildPaymentReceiptMessage({
      guardianName: payment.guardianName,
      amount,
      studentName: `${payment.student.firstName} ${payment.student.lastName}`,
      admissionNo: payment.student.admissionNo,
      balance,
    });

    const rawPhone = payment.guardianPhone || payment.mpesaPhone;
    const paymentId = payment.id;
    const schoolId = payment.schoolId;
    const studentId = payment.studentId;

    after(async () => {
      if (!rawPhone) return;

      let smsResult = {
        status: "Skipped",
        messageId: null as string | null,
        cost: null as string | null,
      };
      try {
        smsResult = await sendSMS(sanitizeMsisdn(rawPhone), smsText);
      } catch {
        smsResult = { status: "SMS Failed", messageId: null, cost: null };
      }

      await Promise.all([
        db
          .update(payments)
          .set({
            smsStatus: smsResult.status,
            smsMessageId: smsResult.messageId,
            smsCost: smsResult.cost,
            smsMessage: smsText,
          })
          .where(eq(payments.id, paymentId)),
        db.insert(smsMessages).values({
          schoolId,
          phone: rawPhone,
          message: smsText,
          status: smsResult.status,
          messageId: smsResult.messageId,
          cost: smsResult.cost,
          studentId,
          paymentId,
        }),
      ]);
    });
  }

  return { success: true, status: 200 };
}
