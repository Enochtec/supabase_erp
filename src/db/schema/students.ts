import {
  pgTable,
  uuid,
  text,
  timestamp,
  boolean,
  date,
  jsonb,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";
import { schools } from "./schools";
import { classes, streams } from "./academic";

export const students = pgTable(
  "students",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    schoolId: uuid("school_id")
      .references(() => schools.id, { onDelete: "cascade" })
      .notNull(),
    admissionNo: text("admission_no").notNull(),
    firstName: text("first_name").notNull(),
    lastName: text("last_name").notNull(),
    gender: text("gender"),
    dateOfBirth: date("date_of_birth"),
    photoUrl: text("photo_url"),
    classId: uuid("class_id").references(() => classes.id),
    streamId: uuid("stream_id").references(() => streams.id),
    status: text("status").default("active").notNull(),
    enrolledAt: date("enrolled_at"),
    graduatedAt: date("graduated_at"),
    transferDetails: jsonb("transfer_details"),
    notes: text("notes"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("students_school_admission_idx").on(t.schoolId, t.admissionNo),
    index("students_class_idx").on(t.classId),
    index("students_status_idx").on(t.schoolId, t.status),
  ]
);

export const guardians = pgTable(
  "guardians",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    schoolId: uuid("school_id")
      .references(() => schools.id, { onDelete: "cascade" })
      .notNull(),
    firstName: text("first_name").notNull(),
    lastName: text("last_name").notNull(),
    phone: text("phone").notNull(),
    email: text("email"),
    idNumber: text("id_number"),
    address: text("address"),
    portalEnabled: boolean("portal_enabled").default(false).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("guardians_school_phone_idx").on(t.schoolId, t.phone)]
);

export const studentGuardians = pgTable(
  "student_guardians",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    studentId: uuid("student_id")
      .references(() => students.id, { onDelete: "cascade" })
      .notNull(),
    guardianId: uuid("guardian_id")
      .references(() => guardians.id, { onDelete: "cascade" })
      .notNull(),
    relationship: text("relationship").notNull(),
    isPrimary: boolean("is_primary").default(false).notNull(),
    receivesSms: boolean("receives_sms").default(true).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("student_guardian_idx").on(t.studentId, t.guardianId)]
);
