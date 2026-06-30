"use server";

import { after } from "next/server";
import { db } from "@/db";
import {
  payments,
  students,
  classes,
  studentFeeAccounts,
  studentGuardians,
  smsMessages,
} from "@/db/schema";
import { eq, and, desc, or, ilike, gte, sql } from "drizzle-orm";
import { revalidatePath, revalidateTag } from "next/cache";
import { PERMISSIONS } from "@/lib/constants";
import { calcBalance, toNumber } from "@/lib/money";
import { buildPaymentReceiptMessage, sendSMS } from "@/lib/sms";
import { initiateStkPush, sanitizeMsisdn, isMpesaConfigured } from "@/lib/mpesa";
import { createAuditLog } from "@/lib/audit";
import { requirePermission } from "@/lib/session";
import { z } from "zod";

async function getCurrentFeeAccount(studentId: string, schoolId: string) {
  return db.query.studentFeeAccounts.findFirst({
    where: and(
      eq(studentFeeAccounts.studentId, studentId),
      eq(studentFeeAccounts.schoolId, schoolId)
    ),
    orderBy: [desc(studentFeeAccounts.createdAt)],
  });
}

async function getPrimaryGuardian(studentId: string) {
  const links = await db.query.studentGuardians.findMany({
    where: eq(studentGuardians.studentId, studentId),
    with: { guardian: true },
  });
  const primary = links.find((l) => l.isPrimary) ?? links[0];
  return primary?.guardian ?? null;
}

const DEFAULT_PAGE_SIZE = 50;

export async function getPayments(search?: string, page = 1, limit = DEFAULT_PAGE_SIZE) {
  const session = await requirePermission(PERMISSIONS.PAYMENTS_READ);
  const offset = (page - 1) * limit;
  const schoolId = session.user.schoolId;

  const searchTerm = search?.trim() ? `%${search.trim()}%` : null;
  const searchCondition = searchTerm
    ? or(
        ilike(students.admissionNo, searchTerm),
        ilike(students.firstName, searchTerm),
        ilike(students.lastName, searchTerm),
        ilike(payments.receiptNo, searchTerm),
        ilike(payments.mpesaReceiptNo, searchTerm)
      )
    : undefined;

  const where = and(eq(payments.schoolId, schoolId), searchCondition);

  const [rows, [countRow]] = await Promise.all([
    db
      .select({
        id: payments.id,
        amount: payments.amount,
        paymentMethod: payments.paymentMethod,
        paymentStatus: payments.paymentStatus,
        source: payments.source,
        receiptNo: payments.receiptNo,
        createdAt: payments.createdAt,
        studentFirstName: students.firstName,
        studentLastName: students.lastName,
        studentAdmissionNo: students.admissionNo,
        className: classes.name,
      })
      .from(payments)
      .innerJoin(students, eq(payments.studentId, students.id))
      .leftJoin(classes, eq(students.classId, classes.id))
      .where(where)
      .orderBy(desc(payments.createdAt))
      .limit(limit)
      .offset(offset),

    db
      .select({ total: sql<number>`count(*)::int` })
      .from(payments)
      .innerJoin(students, eq(payments.studentId, students.id))
      .where(where),
  ]);

  return {
    payments: rows.map((r) => ({
      id: r.id,
      amount: r.amount,
      paymentMethod: r.paymentMethod,
      paymentStatus: r.paymentStatus,
      source: r.source,
      receiptNo: r.receiptNo,
      createdAt: r.createdAt,
      student: {
        firstName: r.studentFirstName,
        lastName: r.studentLastName,
        admissionNo: r.studentAdmissionNo,
        class: r.className ? { name: r.className } : null,
      },
    })),
    total: countRow?.total ?? 0,
    page,
    limit,
  };
}

export async function getStudentForPayment(admissionNo: string) {
  const session = await requirePermission(PERMISSIONS.PAYMENTS_READ);

  const student = await db.query.students.findFirst({
    where: and(
      eq(students.schoolId, session.user.schoolId),
      or(
        ilike(students.admissionNo, admissionNo),
        ilike(students.admissionNo, admissionNo.toUpperCase())
      )
    ),
    with: {
      class: true,
      guardians: { with: { guardian: true } },
    },
  });

  if (!student) return null;

  const account = await getCurrentFeeAccount(student.id, session.user.schoolId);
  const guardian =
    student.guardians.find((g) => g.isPrimary)?.guardian ?? student.guardians[0]?.guardian;

  return {
    student,
    account,
    guardian,
    balance: account ? toNumber(account.balance) : 0,
    paid: account ? toNumber(account.paidAmount) : 0,
    expected: account ? toNumber(account.expectedAmount) : 0,
  };
}

const manualPaymentSchema = z.object({
  studentId: z.string().uuid(),
  amount: z.coerce.number().positive(),
  paymentMethod: z.enum(["cash", "bank", "cheque"]),
  slipRef: z.string().optional(),
  notes: z.string().optional(),
  guardianPhone: z.string().optional(),
  guardianName: z.string().optional(),
});

export async function recordManualPayment(formData: FormData) {
  const session = await requirePermission(PERMISSIONS.PAYMENTS_CREATE);
  const schoolId = session.user.schoolId;

  const parsed = manualPaymentSchema.safeParse({
    studentId: formData.get("studentId"),
    amount: formData.get("amount"),
    paymentMethod: formData.get("paymentMethod"),
    slipRef: formData.get("slipRef") || undefined,
    notes: formData.get("notes") || undefined,
    guardianPhone: formData.get("guardianPhone") || undefined,
    guardianName: formData.get("guardianName") || undefined,
  });

  if (!parsed.success) {
    return { success: false, error: parsed.error.errors[0]?.message ?? "Invalid input" };
  }

  const student = await db.query.students.findFirst({
    where: and(eq(students.id, parsed.data.studentId), eq(students.schoolId, schoolId)),
  });
  if (!student) return { success: false, error: "Student not found" };

  // Duplicate check
  const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
  const duplicate = await db.query.payments.findFirst({
    where: and(
      eq(payments.studentId, student.id),
      eq(payments.paymentStatus, "success"),
      eq(payments.paymentMethod, parsed.data.paymentMethod),
      sql`${payments.amount}::numeric = ${parsed.data.amount}`,
      gte(payments.createdAt, fiveMinutesAgo)
    ),
  });
  if (duplicate) {
    return {
      success: false,
      error: `Possible duplicate: a ${parsed.data.paymentMethod} payment of the same amount was recorded ${Math.round((Date.now() - duplicate.createdAt.getTime()) / 1000)}s ago (receipt ${duplicate.receiptNo ?? duplicate.id.slice(0, 8)}). Contact admin if intentional.`,
    };
  }

  const guardian = parsed.data.guardianPhone
    ? {
        phone: parsed.data.guardianPhone,
        firstName: parsed.data.guardianName ?? "Parent",
        lastName: "",
      }
    : await getPrimaryGuardian(student.id);

  const guardianName = guardian
    ? `${guardian.firstName} ${guardian.lastName}`.trim()
    : (parsed.data.guardianName ?? null);

  // Atomic: save payment + update fee account in one transaction
  const { payment, balance } = await db.transaction(async (tx) => {
    const account = await tx.query.studentFeeAccounts.findFirst({
      where: and(
        eq(studentFeeAccounts.studentId, student.id),
        eq(studentFeeAccounts.schoolId, schoolId)
      ),
      orderBy: [desc(studentFeeAccounts.createdAt)],
    });

    const prevPaid = account ? toNumber(account.paidAmount) : 0;
    const expected = account ? toNumber(account.expectedAmount) : 0;
    const discount = account ? toNumber(account.discountAmount) : 0;
    const scholarship = account ? toNumber(account.scholarshipAmount) : 0;
    const newTotal = prevPaid + parsed.data.amount;
    const { balance, overpaid } = calcBalance(expected, newTotal, discount, scholarship);

    const smsText = buildPaymentReceiptMessage({
      guardianName,
      amount: parsed.data.amount,
      studentName: `${student.firstName} ${student.lastName}`,
      admissionNo: student.admissionNo,
      balance,
    });

    const [payment] = await tx
      .insert(payments)
      .values({
        schoolId,
        studentId: student.id,
        studentFeeAccountId: account?.id ?? null,
        amount: parsed.data.amount.toFixed(2),
        prevPaid: prevPaid.toFixed(2),
        totalPaid: newTotal.toFixed(2),
        balanceAfter: balance.toFixed(2),
        overpaid: overpaid.toFixed(2),
        paymentMethod: parsed.data.paymentMethod,
        paymentStatus: "success",
        source: "bursar",
        slipRef: parsed.data.slipRef ?? null,
        notes: parsed.data.notes ?? null,
        guardianPhone: guardian?.phone ?? null,
        guardianName: guardianName ?? null,
        smsStatus: "Pending",
        smsMessage: smsText,
        receiptNo: `RCP-${Date.now()}`,
        recordedById: session.user.id,
      })
      .returning();

    if (account) {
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

    return { payment, balance };
  });

  await createAuditLog({
    schoolId,
    userId: session.user.id,
    action: "create",
    entity: "payments",
    entityId: payment.id,
    newValues: { amount: parsed.data.amount, method: parsed.data.paymentMethod },
  });

  // SMS sent after response — user never waits for SMS delivery
  if (guardian?.phone) {
    const smsText = payment.smsMessage!;
    const phone = sanitizeMsisdn(guardian.phone);
    const guardianPhone = guardian.phone;
    const paymentId = payment.id;
    const studentId = student.id;

    after(async () => {
      let smsResult = {
        status: "Skipped",
        messageId: null as string | null,
        cost: null as string | null,
      };
      try {
        smsResult = await sendSMS(phone, smsText);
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
          })
          .where(eq(payments.id, paymentId)),
        db.insert(smsMessages).values({
          schoolId,
          phone: guardianPhone,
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

  revalidateTag(`school:${schoolId}:dashboard`);
  revalidatePath("/payments");
  return { success: true, paymentId: payment.id, balance };
}

export async function initiateMpesaPayment(formData: FormData) {
  const session = await requirePermission(PERMISSIONS.PAYMENTS_CREATE);
  const schoolId = session.user.schoolId;

  if (!isMpesaConfigured()) {
    return {
      success: false,
      error: "M-Pesa is not configured. Add Daraja credentials to .env",
    };
  }

  const studentId = formData.get("studentId") as string;
  const amount = parseFloat(formData.get("amount") as string);
  const phone = formData.get("phone") as string;

  if (!studentId || !amount || !phone) {
    return { success: false, error: "Student, amount, and phone are required" };
  }

  const student = await db.query.students.findFirst({
    where: and(eq(students.id, studentId), eq(students.schoolId, schoolId)),
  });
  if (!student) return { success: false, error: "Student not found" };

  const account = await getCurrentFeeAccount(student.id, schoolId);
  const prevPaid = account ? toNumber(account.paidAmount) : 0;
  const balanceBefore = account ? toNumber(account.balance) : 0;
  const guardian = await getPrimaryGuardian(student.id);

  const callbackUrl =
    process.env.DARAJA_CALLBACK_URL ||
    `${process.env.AUTH_URL || "http://localhost:3000"}/api/mpesa/callback`;

  let stk;
  try {
    stk = await initiateStkPush({
      amount,
      phone,
      accountReference: student.admissionNo.toUpperCase(),
      description: `${student.firstName} school fees`,
      callbackUrl,
    });
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "STK push failed" };
  }

  const [payment] = await db
    .insert(payments)
    .values({
      schoolId,
      studentId: student.id,
      studentFeeAccountId: account?.id ?? null,
      amount: amount.toFixed(2),
      prevPaid: prevPaid.toFixed(2),
      totalPaid: prevPaid.toFixed(2),
      balanceAfter: balanceBefore.toFixed(2),
      paymentMethod: "mpesa",
      paymentStatus: "pending",
      source: "mpesa",
      merchantRequestId: stk.response.MerchantRequestID ?? null,
      checkoutRequestId: stk.response.CheckoutRequestID ?? null,
      requestPayload: stk.request,
      responsePayload: stk.response,
      mpesaPhone: sanitizeMsisdn(phone),
      guardianPhone: guardian?.phone ?? phone,
      guardianName: guardian ? `${guardian.firstName} ${guardian.lastName}` : null,
      smsStatus: "Pending",
      smsMessage: `STK push sent to ${phone}`,
      recordedById: session.user.id,
    })
    .returning();

  revalidatePath("/payments");
  return {
    success: true,
    checkoutRequestId: stk.response.CheckoutRequestID,
    customerMessage: stk.response.CustomerMessage,
    paymentId: payment.id,
  };
}

export async function getPaymentStats() {
  const session = await requirePermission(PERMISSIONS.PAYMENTS_READ);

  const [result] = await db
    .select({
      total: sql<string>`coalesce(sum(${payments.amount}), 0)`,
      count: sql<number>`count(*)::int`,
      mpesa: sql<string>`coalesce(sum(${payments.amount}) filter (where ${payments.source} = 'mpesa'), 0)`,
      bursar: sql<string>`coalesce(sum(${payments.amount}) filter (where ${payments.source} = 'bursar'), 0)`,
    })
    .from(payments)
    .where(
      and(
        eq(payments.schoolId, session.user.schoolId),
        eq(payments.paymentStatus, "success")
      )
    );

  return {
    total: toNumber(result?.total),
    count: result?.count ?? 0,
    mpesa: toNumber(result?.mpesa),
    bursar: toNumber(result?.bursar),
  };
}
