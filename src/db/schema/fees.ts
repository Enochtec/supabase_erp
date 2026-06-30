import {
  pgTable,
  uuid,
  text,
  timestamp,
  boolean,
  integer,
  date,
  uniqueIndex,
  index,
  numeric,
} from "drizzle-orm/pg-core";
import { schools } from "./schools";
import { academicYears, classes } from "./academic";
import { students } from "./students";

export const terms = pgTable(
  "terms",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    schoolId: uuid("school_id")
      .references(() => schools.id, { onDelete: "cascade" })
      .notNull(),
    academicYearId: uuid("academic_year_id")
      .references(() => academicYears.id, { onDelete: "cascade" })
      .notNull(),
    name: text("name").notNull(),
    termNumber: integer("term_number").notNull(),
    startDate: date("start_date").notNull(),
    endDate: date("end_date").notNull(),
    isCurrent: boolean("is_current").default(false).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("terms_school_year_idx").on(t.schoolId, t.academicYearId)]
);

export const feeItems = pgTable(
  "fee_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    schoolId: uuid("school_id")
      .references(() => schools.id, { onDelete: "cascade" })
      .notNull(),
    name: text("name").notNull(),
    code: text("code").notNull(),
    description: text("description"),
    isActive: boolean("is_active").default(true).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("fee_items_school_code_idx").on(t.schoolId, t.code)]
);

export const feeStructures = pgTable(
  "fee_structures",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    schoolId: uuid("school_id")
      .references(() => schools.id, { onDelete: "cascade" })
      .notNull(),
    academicYearId: uuid("academic_year_id")
      .references(() => academicYears.id, { onDelete: "cascade" })
      .notNull(),
    termId: uuid("term_id")
      .references(() => terms.id, { onDelete: "cascade" })
      .notNull(),
    classId: uuid("class_id")
      .references(() => classes.id, { onDelete: "cascade" })
      .notNull(),
    name: text("name").notNull(),
    totalAmount: numeric("total_amount", { precision: 12, scale: 2 }).notNull(),
    isActive: boolean("is_active").default(true).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("fee_structures_unique_idx").on(
      t.schoolId,
      t.academicYearId,
      t.termId,
      t.classId
    ),
  ]
);

export const feeStructureLines = pgTable("fee_structure_lines", {
  id: uuid("id").primaryKey().defaultRandom(),
  feeStructureId: uuid("fee_structure_id")
    .references(() => feeStructures.id, { onDelete: "cascade" })
    .notNull(),
  feeItemId: uuid("fee_item_id")
    .references(() => feeItems.id, { onDelete: "cascade" })
    .notNull(),
  amount: numeric("amount", { precision: 12, scale: 2 }).notNull(),
  isOptional: boolean("is_optional").default(false).notNull(),
});

export const studentFeeAccounts = pgTable(
  "student_fee_accounts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    schoolId: uuid("school_id")
      .references(() => schools.id, { onDelete: "cascade" })
      .notNull(),
    studentId: uuid("student_id")
      .references(() => students.id, { onDelete: "cascade" })
      .notNull(),
    feeStructureId: uuid("fee_structure_id")
      .references(() => feeStructures.id)
      .notNull(),
    academicYearId: uuid("academic_year_id")
      .references(() => academicYears.id)
      .notNull(),
    termId: uuid("term_id")
      .references(() => terms.id)
      .notNull(),
    expectedAmount: numeric("expected_amount", { precision: 12, scale: 2 }).notNull(),
    discountAmount: numeric("discount_amount", { precision: 12, scale: 2 }).default("0").notNull(),
    scholarshipAmount: numeric("scholarship_amount", { precision: 12, scale: 2 }).default("0").notNull(),
    paidAmount: numeric("paid_amount", { precision: 12, scale: 2 }).default("0").notNull(),
    balance: numeric("balance", { precision: 12, scale: 2 }).default("0").notNull(),
    status: text("status").default("active").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("student_fee_account_idx").on(t.studentId, t.termId),
    index("student_fee_accounts_school_idx").on(t.schoolId, t.status),
    index("student_fee_accounts_student_date_idx").on(t.studentId, t.createdAt),
    index("student_fee_accounts_school_balance_idx").on(t.schoolId, t.balance),
  ]
);
