import { db } from "@/db";
import { students, schools } from "@/db/schema";
import { eq, and, sql } from "drizzle-orm";

interface GenerateAdmissionNoParams {
  schoolId: string;
  year?: number;
}

export async function generateAdmissionNo({
  schoolId,
  year = new Date().getFullYear(),
}: GenerateAdmissionNoParams): Promise<string> {
  const school = await db.query.schools.findFirst({
    where: eq(schools.id, schoolId),
  });

  const settings = (school?.settings as { admissionPrefix?: string }) ?? {};
  const prefix = settings.admissionPrefix ?? "ADM";

  const pattern = `${prefix}-${year}-%`;

  const [result] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(students)
    .where(
      and(
        eq(students.schoolId, schoolId),
        sql`${students.admissionNo} LIKE ${pattern}`
      )
    );

  const nextNum = (result?.count ?? 0) + 1;
  return `${prefix}-${year}-${String(nextNum).padStart(4, "0")}`;
}
