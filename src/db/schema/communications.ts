import {
  pgTable,
  uuid,
  text,
  timestamp,
  boolean,
  integer,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";
import { schools } from "./schools";
import { users } from "./identity";
import { students } from "./students";
import { payments } from "./payments";

export const smsTemplates = pgTable(
  "sms_templates",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    schoolId: uuid("school_id")
      .references(() => schools.id, { onDelete: "cascade" })
      .notNull(),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    body: text("body").notNull(),
    isActive: boolean("is_active").default(true).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("sms_templates_school_slug_idx").on(t.schoolId, t.slug)]
);

export const smsMessages = pgTable(
  "sms_messages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    schoolId: uuid("school_id")
      .references(() => schools.id, { onDelete: "cascade" })
      .notNull(),
    phone: text("phone").notNull(),
    message: text("message").notNull(),
    templateId: uuid("template_id").references(() => smsTemplates.id),
    status: text("status").default("pending").notNull(),
    messageId: text("message_id"),
    cost: text("cost"),
    studentId: uuid("student_id").references(() => students.id),
    paymentId: uuid("payment_id").references(() => payments.id),
    sentById: uuid("sent_by_id").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("sms_messages_school_created_idx").on(t.schoolId, t.createdAt)]
);

export const smsBroadcasts = pgTable("sms_broadcasts", {
  id: uuid("id").primaryKey().defaultRandom(),
  schoolId: uuid("school_id")
    .references(() => schools.id, { onDelete: "cascade" })
    .notNull(),
  message: text("message").notNull(),
  target: text("target").default("all").notNull(),
  successCount: integer("success_count").default(0).notNull(),
  failCount: integer("fail_count").default(0).notNull(),
  sentById: uuid("sent_by_id").references(() => users.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});
