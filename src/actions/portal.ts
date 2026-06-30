"use server";

import { db } from "@/db";
import {
  guardians,
  guardianPortalTokens,
  studentGuardians,
  studentFeeAccounts,
  payments,
} from "@/db/schema";
import { eq, and, desc, gt } from "drizzle-orm";
import { cookies } from "next/headers";
import crypto from "crypto";
import { sendSMS, isSmsConfigured } from "@/lib/sms";
import { toNumber } from "@/lib/money";

const PORTAL_COOKIE = "portal_token";
const SESSION_MAX_AGE_DAYS = 7;
const MAGIC_LINK_MINUTES = 15;

function generateToken(bytes = 32): string {
  return crypto.randomBytes(bytes).toString("hex");
}

export async function requestPortalToken(phone: string) {
  const normalised = phone.replace(/\D/g, "");
  if (!normalised || normalised.length < 9) {
    return { success: false, error: "Enter a valid phone number" };
  }

  const guardian = await db.query.guardians.findFirst({
    where: and(eq(guardians.phone, normalised), eq(guardians.portalEnabled, true)),
  });

  if (!guardian) {
    return {
      success: false,
      error: "Phone number not registered or portal access not enabled. Contact the school office.",
    };
  }

  const token = generateToken();
  const expiresAt = new Date(Date.now() + MAGIC_LINK_MINUTES * 60 * 1000);

  await db.insert(guardianPortalTokens).values({
    guardianId: guardian.id,
    schoolId: guardian.schoolId,
    token,
    phone: normalised,
    isSession: false,
    expiresAt,
  });

  const appUrl = process.env.AUTH_URL ?? "http://localhost:3000";
  const link = `${appUrl}/portal/verify?token=${token}`;
  const message = `EduFee Pro: Click to access your fee portal (valid 15 min): ${link}`;

  if (isSmsConfigured()) {
    try {
      await sendSMS(`+${normalised}`, message);
    } catch {
      // SMS failure is non-fatal — show the link in dev
    }
  }

  return {
    success: true,
    devLink: process.env.NODE_ENV === "development" ? link : undefined,
    message: isSmsConfigured()
      ? "Access link sent via SMS. Check your phone."
      : `Dev mode: ${link}`,
  };
}

export async function verifyPortalToken(token: string) {
  if (!token) return { success: false, error: "Missing token" };

  const row = await db.query.guardianPortalTokens.findFirst({
    where: and(
      eq(guardianPortalTokens.token, token),
      eq(guardianPortalTokens.isSession, false),
      gt(guardianPortalTokens.expiresAt, new Date())
    ),
    with: { guardian: true },
  });

  if (!row) return { success: false, error: "Invalid or expired link. Request a new one." };

  await db
    .update(guardianPortalTokens)
    .set({ usedAt: new Date() })
    .where(eq(guardianPortalTokens.id, row.id));

  const sessionToken = generateToken();
  const sessionExpiry = new Date(Date.now() + SESSION_MAX_AGE_DAYS * 24 * 3600 * 1000);

  await db.insert(guardianPortalTokens).values({
    guardianId: row.guardianId,
    schoolId: row.schoolId,
    token: sessionToken,
    phone: row.phone,
    isSession: true,
    expiresAt: sessionExpiry,
  });

  const jar = await cookies();
  jar.set(PORTAL_COOKIE, sessionToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    expires: sessionExpiry,
    path: "/",
  });

  return { success: true };
}

export async function getPortalSession() {
  const jar = await cookies();
  const token = jar.get(PORTAL_COOKIE)?.value;
  if (!token) return null;

  const row = await db.query.guardianPortalTokens.findFirst({
    where: and(
      eq(guardianPortalTokens.token, token),
      eq(guardianPortalTokens.isSession, true),
      gt(guardianPortalTokens.expiresAt, new Date())
    ),
    with: { guardian: true },
  });

  return row ?? null;
}

export async function getPortalDashboard() {
  const session = await getPortalSession();
  if (!session) return null;

  const links = await db.query.studentGuardians.findMany({
    where: eq(studentGuardians.guardianId, session.guardianId),
    with: {
      student: {
        with: {
          class: true,
          feeAccounts: {
            with: { feeStructure: { with: { term: true } } },
            orderBy: [desc(studentFeeAccounts.createdAt)],
            limit: 1,
          },
        },
      },
    },
  });

  const studentData = await Promise.all(
    links.map(async (link) => {
      const s = link.student;
      const account = s.feeAccounts[0];

      const recentPayments = await db.query.payments.findMany({
        where: and(
          eq(payments.studentId, s.id),
          eq(payments.paymentStatus, "success")
        ),
        orderBy: [desc(payments.createdAt)],
        limit: 5,
      });

      return {
        id: s.id,
        admissionNo: s.admissionNo,
        name: `${s.firstName} ${s.lastName}`,
        class: s.class?.name ?? "—",
        relationship: link.relationship,
        account: account
          ? {
              term: account.feeStructure?.term?.name ?? "—",
              expected: toNumber(account.expectedAmount),
              paid: toNumber(account.paidAmount),
              balance: toNumber(account.balance),
              status: account.status,
            }
          : null,
        recentPayments: recentPayments.map((p) => ({
          id: p.id,
          amount: toNumber(p.amount),
          method: p.paymentMethod,
          receiptNo: p.receiptNo,
          date: p.createdAt,
        })),
      };
    })
  );

  return {
    guardian: {
      id: session.guardian.id,
      name: `${session.guardian.firstName} ${session.guardian.lastName}`,
      phone: session.guardian.phone,
    },
    students: studentData,
  };
}

export async function portalLogout() {
  const jar = await cookies();
  jar.delete(PORTAL_COOKIE);
}
