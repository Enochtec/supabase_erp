"use server";

import { db } from "@/db";
import { schools } from "@/db/schema";
import { eq } from "drizzle-orm";
import { revalidateTag } from "next/cache";
import { hasPermission } from "@/lib/permissions";
import { PERMISSIONS } from "@/lib/constants";
import { getSession } from "@/lib/session";

export async function updateSchoolName(name: string) {
  const session = await getSession();
  if (!session?.user) return { success: false, error: "Unauthorized" };
  if (!hasPermission(session.user.permissions, PERMISSIONS.SETTINGS_UPDATE)) {
    return { success: false, error: "Admin access required" };
  }
  const trimmed = name.trim();
  if (!trimmed || trimmed.length < 2) return { success: false, error: "Name too short" };

  await db
    .update(schools)
    .set({ name: trimmed, updatedAt: new Date() })
    .where(eq(schools.id, session.user.schoolId));

  revalidateTag("dashboard");
  return { success: true, name: trimmed };
}
