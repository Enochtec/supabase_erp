import { pgTable, uuid, text, timestamp, boolean, index } from "drizzle-orm/pg-core";
import { schools } from "./schools";
import { guardians } from "./students";

export const guardianPortalTokens = pgTable(
  "guardian_portal_tokens",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    guardianId: uuid("guardian_id")
      .references(() => guardians.id, { onDelete: "cascade" })
      .notNull(),
    schoolId: uuid("school_id")
      .references(() => schools.id, { onDelete: "cascade" })
      .notNull(),
    token: text("token").notNull().unique(),
    phone: text("phone").notNull(),
    isSession: boolean("is_session").default(false).notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    usedAt: timestamp("used_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("portal_tokens_token_idx").on(t.token)]
);
