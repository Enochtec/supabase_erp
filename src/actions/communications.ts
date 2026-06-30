"use server";

import { db } from "@/db";
import { smsMessages, smsBroadcasts, guardians } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { PERMISSIONS } from "@/lib/constants";
import { sendSMS } from "@/lib/sms";
import { sanitizeMsisdn } from "@/lib/mpesa";
import { requirePermission } from "@/lib/session";
import { z } from "zod";

export async function getSmsHistory() {
  const session = await requirePermission(PERMISSIONS.COMMUNICATIONS_READ);

  const [messages, broadcasts] = await Promise.all([
    db.query.smsMessages.findMany({
      where: eq(smsMessages.schoolId, session.user.schoolId),
      orderBy: [desc(smsMessages.createdAt)],
      limit: 50,
    }),
    db.query.smsBroadcasts.findMany({
      where: eq(smsBroadcasts.schoolId, session.user.schoolId),
      orderBy: [desc(smsBroadcasts.createdAt)],
      limit: 20,
    }),
  ]);

  return { messages, broadcasts };
}

const smsSchema = z.object({
  phone: z.string().min(10),
  message: z.string().min(1).max(480),
});

export async function sendManualSms(formData: FormData) {
  const session = await requirePermission(PERMISSIONS.COMMUNICATIONS_SEND);

  const parsed = smsSchema.safeParse({
    phone: formData.get("phone"),
    message: formData.get("message"),
  });

  if (!parsed.success) {
    return { success: false, error: parsed.error.errors[0]?.message ?? "Invalid input" };
  }

  let result = { status: "Skipped", messageId: null as string | null, cost: null as string | null };
  try {
    result = await sendSMS(sanitizeMsisdn(parsed.data.phone), parsed.data.message);
  } catch {
    result = { status: "Failed", messageId: null, cost: null };
  }

  await db.insert(smsMessages).values({
    schoolId: session.user.schoolId,
    phone: parsed.data.phone,
    message: parsed.data.message,
    status: result.status,
    messageId: result.messageId,
    cost: result.cost,
    sentById: session.user.id,
  });

  revalidatePath("/communications");
  return { success: true, status: result.status };
}

export async function sendBulkSms(formData: FormData) {
  const session = await requirePermission(PERMISSIONS.COMMUNICATIONS_SEND);

  const message = formData.get("message") as string;
  if (!message?.trim()) return { success: false, error: "Message required" };

  const allGuardians = await db.query.guardians.findMany({
    where: eq(guardians.schoolId, session.user.schoolId),
    columns: { phone: true },
  });

  const phones = [...new Set(allGuardians.map((g) => g.phone))];
  if (!phones.length) return { success: false, error: "No guardian phones found" };

  const results = [];
  for (const phone of phones) {
    try {
      const r = await sendSMS(sanitizeMsisdn(phone), message);
      results.push({ phone, status: r.status });
    } catch {
      results.push({ phone, status: "Failed" });
    }
  }

  const ok = results.filter((r) => r.status === "Success" || r.status === "Sent").length;
  const fail = results.length - ok;

  await db.insert(smsBroadcasts).values({
    schoolId: session.user.schoolId,
    message,
    target: "all",
    successCount: ok,
    failCount: fail,
    sentById: session.user.id,
  });

  revalidatePath("/communications");
  return { success: true, successCount: ok, failCount: fail, total: phones.length };
}
