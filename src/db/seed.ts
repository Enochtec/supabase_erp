import "dotenv/config";
import { db } from "./index";
import {
  schools,
  roles,
  permissions,
  rolePermissions,
  users,
  classes,
  streams,
  academicYears,
  terms,
  feeItems,
  feeStructures,
  feeStructureLines,
  smsTemplates,
} from "./schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";

const SYSTEM_PERMISSIONS = [
  { module: "dashboard", action: "read", description: "View dashboard" },
  { module: "students", action: "read", description: "View students" },
  { module: "students", action: "create", description: "Create students" },
  { module: "students", action: "update", description: "Update students" },
  { module: "students", action: "delete", description: "Delete students" },
  { module: "guardians", action: "read", description: "View guardians" },
  { module: "guardians", action: "create", description: "Create guardians" },
  { module: "guardians", action: "update", description: "Update guardians" },
  { module: "fees", action: "read", description: "View fee structures" },
  { module: "fees", action: "create", description: "Create fee structures" },
  { module: "fees", action: "update", description: "Update fee structures" },
  { module: "payments", action: "read", description: "View payments" },
  { module: "payments", action: "create", description: "Record payments" },
  { module: "payments", action: "refund", description: "Process refunds" },
  { module: "reports", action: "read", description: "View reports" },
  { module: "reports", action: "export", description: "Export reports" },
  { module: "communications", action: "read", description: "View communications" },
  { module: "communications", action: "send", description: "Send SMS/email" },
  { module: "users", action: "read", description: "View users" },
  { module: "users", action: "create", description: "Create users" },
  { module: "users", action: "update", description: "Update users" },
  { module: "settings", action: "read", description: "View settings" },
  { module: "settings", action: "update", description: "Update settings" },
  { module: "audit", action: "read", description: "View audit logs" },
] as const;

const ROLE_DEFINITIONS = [
  {
    slug: "super_admin",
    name: "Super Admin",
    description: "Full system access",
    permissions: SYSTEM_PERMISSIONS.map((p) => `${p.module}.${p.action}`),
  },
  {
    slug: "admin",
    name: "School Administrator",
    description: "Manage school operations",
    permissions: [
      "dashboard.read",
      "students.read",
      "students.create",
      "students.update",
      "guardians.read",
      "guardians.create",
      "guardians.update",
      "fees.read",
      "fees.create",
      "fees.update",
      "payments.read",
      "reports.read",
      "communications.read",
      "communications.send",
      "users.read",
      "settings.read",
      "settings.update",
      "audit.read",
    ],
  },
  {
    slug: "finance",
    name: "Finance Officer",
    description: "Manage fees and payments",
    permissions: [
      "dashboard.read",
      "students.read",
      "guardians.read",
      "fees.read",
      "fees.create",
      "fees.update",
      "payments.read",
      "payments.create",
      "reports.read",
      "reports.export",
      "communications.read",
      "communications.send",
    ],
  },
  {
    slug: "accountant",
    name: "Accountant",
    description: "Financial reporting and reconciliation",
    permissions: [
      "dashboard.read",
      "students.read",
      "payments.read",
      "payments.create",
      "reports.read",
      "reports.export",
    ],
  },
  {
    slug: "principal",
    name: "Principal",
    description: "School oversight and reports",
    permissions: ["dashboard.read", "students.read", "guardians.read", "reports.read"],
  },
  {
    slug: "teacher",
    name: "Teacher",
    description: "View student information",
    permissions: ["dashboard.read", "students.read"],
  },
] as const;

async function seedPhase2(schoolId: string, yearId: string) {
  const existingTerm = await db.query.terms.findFirst({
    where: eq(terms.schoolId, schoolId),
  });
  if (existingTerm) return;

  const [term1] = await db
    .insert(terms)
    .values([
      {
        schoolId,
        academicYearId: yearId,
        name: "Term 1",
        termNumber: 1,
        startDate: `${new Date().getFullYear()}-01-01`,
        endDate: `${new Date().getFullYear()}-04-30`,
        isCurrent: true,
      },
      {
        schoolId,
        academicYearId: yearId,
        name: "Term 2",
        termNumber: 2,
        startDate: `${new Date().getFullYear()}-05-01`,
        endDate: `${new Date().getFullYear()}-08-31`,
        isCurrent: false,
      },
      {
        schoolId,
        academicYearId: yearId,
        name: "Term 3",
        termNumber: 3,
        startDate: `${new Date().getFullYear()}-09-01`,
        endDate: `${new Date().getFullYear()}-12-31`,
        isCurrent: false,
      },
    ])
    .returning();

  const items = await db
    .insert(feeItems)
    .values([
      { schoolId, name: "Tuition", code: "TUITION", description: "Core tuition fees" },
      { schoolId, name: "Activity Fee", code: "ACTIVITY", description: "Sports and clubs" },
      { schoolId, name: "Lunch Fee", code: "LUNCH", description: "School lunch program" },
    ])
    .returning();

  const itemMap = new Map(items.map((i) => [i.code, i.id]));
  const classList = await db.query.classes.findMany({ where: eq(classes.schoolId, schoolId) });

  for (const cls of classList) {
    const baseAmount = 15000 + cls.level! * 2500;
    const [structure] = await db
      .insert(feeStructures)
      .values({
        schoolId,
        academicYearId: yearId,
        termId: term1.id,
        classId: cls.id,
        name: `${term1.name} — ${cls.name}`,
        totalAmount: (baseAmount + 5000).toFixed(2),
      })
      .returning();

    await db.insert(feeStructureLines).values([
      { feeStructureId: structure.id, feeItemId: itemMap.get("TUITION")!, amount: baseAmount.toFixed(2) },
      { feeStructureId: structure.id, feeItemId: itemMap.get("ACTIVITY")!, amount: "2000.00" },
      { feeStructureId: structure.id, feeItemId: itemMap.get("LUNCH")!, amount: "3000.00" },
    ]);
  }

  await db.insert(smsTemplates).values([
    {
      schoolId,
      name: "Payment Receipt",
      slug: "payment_receipt",
      body: "Dear {{parent_name}}, your payment of KES {{amount}} for {{student_name}} (Adm: {{admission_no}}) has been confirmed. Balance: KES {{balance}}.",
    },
    {
      schoolId,
      name: "Fee Reminder",
      slug: "fee_reminder",
      body: "Dear {{parent_name}}, this is a reminder that {{student_name}} has an outstanding balance of KES {{balance}}. Please pay via Paybill {{paybill}} Account {{admission_no}}.",
    },
  ]);

  console.log(`   Phase 2: Terms, fee items, structures for ${classList.length} classes`);
}

async function seed() {
  console.log("🌱 Seeding database...");

  const existingSchool = await db.query.schools.findFirst({
    where: eq(schools.slug, "demo-school"),
  });

  if (existingSchool) {
    const year = await db.query.academicYears.findFirst({
      where: eq(academicYears.schoolId, existingSchool.id),
    });
    if (year) await seedPhase2(existingSchool.id, year.id);
    console.log("✅ Database already seeded. Phase 2 data upserted.");
    process.exit(0);
  }

  const [school] = await db
    .insert(schools)
    .values({
      name: "Demo Secondary School",
      slug: "demo-school",
      paybillNumber: "123456",
      settings: { admissionPrefix: "ADM", admissionYear: new Date().getFullYear() },
    })
    .returning();

  const insertedPerms = await db
    .insert(permissions)
    .values([...SYSTEM_PERMISSIONS])
    .returning();

  const permMap = new Map(
    insertedPerms.map((p) => [`${p.module}.${p.action}`, p.id])
  );

  for (const roleDef of ROLE_DEFINITIONS) {
    const [role] = await db
      .insert(roles)
      .values({
        schoolId: school.id,
        name: roleDef.name,
        slug: roleDef.slug,
        description: roleDef.description,
        isSystem: true,
      })
      .returning();

    const permIds = roleDef.permissions
      .map((key) => permMap.get(key))
      .filter(Boolean) as string[];

    if (permIds.length) {
      await db.insert(rolePermissions).values(
        permIds.map((permissionId) => ({ roleId: role.id, permissionId }))
      );
    }
  }

  const adminRole = await db.query.roles.findFirst({
    where: eq(roles.slug, "super_admin"),
  });

  const passwordHash = await bcrypt.hash("admin123", 12);

  await db.insert(users).values({
    schoolId: school.id,
    roleId: adminRole!.id,
    email: "admin@school.local",
    passwordHash,
    name: "System Administrator",
    status: "active",
  });

  const [year] = await db
    .insert(academicYears)
    .values({
      schoolId: school.id,
      name: `${new Date().getFullYear()}/${new Date().getFullYear() + 1}`,
      startDate: `${new Date().getFullYear()}-01-01`,
      endDate: `${new Date().getFullYear() + 1}-12-31`,
      isCurrent: true,
    })
    .returning();

  const classData = [
    { name: "Form 1", level: 1 },
    { name: "Form 2", level: 2 },
    { name: "Form 3", level: 3 },
    { name: "Form 4", level: 4 },
  ];

  for (const cls of classData) {
    const [createdClass] = await db
      .insert(classes)
      .values({ schoolId: school.id, name: cls.name, level: cls.level, sortOrder: cls.level })
      .returning();

    await db.insert(streams).values([
      { classId: createdClass.id, name: "East" },
      { classId: createdClass.id, name: "West" },
    ]);
  }

  await seedPhase2(school.id, year.id);

  console.log("✅ Seed complete!");
  console.log(`   School: ${school.name}`);
  console.log(`   Academic Year: ${year.name}`);
  console.log(`   Admin login: admin@school.local / admin123`);
  process.exit(0);
}

seed().catch((err) => {
  console.error("❌ Seed failed:", err);
  process.exit(1);
});
