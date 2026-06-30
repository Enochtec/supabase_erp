import {
  pgTable,
  uuid,
  text,
  timestamp,
  integer,
  index,
  numeric,
  jsonb,
} from "drizzle-orm/pg-core";
import { schools } from "./schools";
import { users } from "./identity";
import { students } from "./students";
import { studentFeeAccounts } from "./fees";

export const payments = pgTable(
  "payments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    schoolId: uuid("school_id")
      .references(() => schools.id, { onDelete: "cascade" })
      .notNull(),
    studentId: uuid("student_id")
      .references(() => students.id, { onDelete: "cascade" })
      .notNull(),
    studentFeeAccountId: uuid("student_fee_account_id").references(() => studentFeeAccounts.id),
    amount: numeric("amount", { precision: 12, scale: 2 }).notNull(),
    prevPaid: numeric("prev_paid", { precision: 12, scale: 2 }).default("0").notNull(),
    totalPaid: numeric("total_paid", { precision: 12, scale: 2 }).default("0").notNull(),
    balanceAfter: numeric("balance_after", { precision: 12, scale: 2 }).default("0").notNull(),
    overpaid: numeric("overpaid", { precision: 12, scale: 2 }).default("0").notNull(),
    paymentMethod: text("payment_method").notNull(),
    paymentStatus: text("payment_status").default("success").notNull(),
    reference: text("reference"),
    receiptNo: text("receipt_no"),
    slipRef: text("slip_ref"),
    notes: text("notes"),
    source: text("source").default("bursar").notNull(),
    merchantRequestId: text("merchant_request_id"),
    checkoutRequestId: text("checkout_request_id"),
    mpesaReceiptNo: text("mpesa_receipt_no"),
    mpesaPhone: text("mpesa_phone"),
    resultCode: integer("result_code"),
    resultDesc: text("result_desc"),
    requestPayload: jsonb("request_payload"),
    responsePayload: jsonb("response_payload"),
    callbackPayload: jsonb("callback_payload"),
    guardianPhone: text("guardian_phone"),
    guardianName: text("guardian_name"),
    smsStatus: text("sms_status"),
    smsMessageId: text("sms_message_id"),
    smsCost: text("sms_cost"),
    smsMessage: text("sms_message"),
    recordedById: uuid("recorded_by_id").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index("payments_school_created_idx").on(t.schoolId, t.createdAt),
    index("payments_student_idx").on(t.studentId),
    index("payments_checkout_idx").on(t.checkoutRequestId),
    index("payments_status_idx").on(t.schoolId, t.paymentStatus),
    index("payments_school_status_date_idx").on(t.schoolId, t.paymentStatus, t.createdAt),
    index("payments_mpesa_receipt_idx").on(t.mpesaReceiptNo),
  ]
);
