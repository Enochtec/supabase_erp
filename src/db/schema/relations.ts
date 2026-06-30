import { relations } from "drizzle-orm";
import { schools } from "./schools";
import { roles, rolePermissions, users } from "./identity";
import { academicYears, classes, streams } from "./academic";
import { students, guardians, studentGuardians } from "./students";
import { terms, feeItems, feeStructures, feeStructureLines, studentFeeAccounts } from "./fees";
import { payments } from "./payments";
import { guardianPortalTokens } from "./portal";

export const schoolsRelations = relations(schools, ({ many }) => ({
  users: many(users),
  roles: many(roles),
  students: many(students),
  classes: many(classes),
  academicYears: many(academicYears),
  guardians: many(guardians),
}));

export const rolesRelations = relations(roles, ({ one, many }) => ({
  school: one(schools, { fields: [roles.schoolId], references: [schools.id] }),
  users: many(users),
  rolePermissions: many(rolePermissions),
}));

export const usersRelations = relations(users, ({ one }) => ({
  school: one(schools, { fields: [users.schoolId], references: [schools.id] }),
  role: one(roles, { fields: [users.roleId], references: [roles.id] }),
}));

export const studentsRelations = relations(students, ({ one, many }) => ({
  school: one(schools, { fields: [students.schoolId], references: [schools.id] }),
  class: one(classes, { fields: [students.classId], references: [classes.id] }),
  stream: one(streams, { fields: [students.streamId], references: [streams.id] }),
  guardians: many(studentGuardians),
  feeAccounts: many(studentFeeAccounts),
  payments: many(payments),
}));

export const termsRelations = relations(terms, ({ one }) => ({
  school: one(schools, { fields: [terms.schoolId], references: [schools.id] }),
  academicYear: one(academicYears, {
    fields: [terms.academicYearId],
    references: [academicYears.id],
  }),
}));

export const feeStructuresRelations = relations(feeStructures, ({ one, many }) => ({
  school: one(schools, { fields: [feeStructures.schoolId], references: [schools.id] }),
  class: one(classes, { fields: [feeStructures.classId], references: [classes.id] }),
  term: one(terms, { fields: [feeStructures.termId], references: [terms.id] }),
  lines: many(feeStructureLines),
}));

export const feeStructureLinesRelations = relations(feeStructureLines, ({ one }) => ({
  feeStructure: one(feeStructures, {
    fields: [feeStructureLines.feeStructureId],
    references: [feeStructures.id],
  }),
  feeItem: one(feeItems, { fields: [feeStructureLines.feeItemId], references: [feeItems.id] }),
}));

export const studentFeeAccountsRelations = relations(studentFeeAccounts, ({ one }) => ({
  student: one(students, { fields: [studentFeeAccounts.studentId], references: [students.id] }),
  feeStructure: one(feeStructures, {
    fields: [studentFeeAccounts.feeStructureId],
    references: [feeStructures.id],
  }),
}));

export const paymentsRelations = relations(payments, ({ one }) => ({
  student: one(students, { fields: [payments.studentId], references: [students.id] }),
  recordedBy: one(users, { fields: [payments.recordedById], references: [users.id] }),
}));

export const guardiansRelations = relations(guardians, ({ one, many }) => ({
  school: one(schools, { fields: [guardians.schoolId], references: [schools.id] }),
  students: many(studentGuardians),
  portalTokens: many(guardianPortalTokens),
}));

export const guardianPortalTokensRelations = relations(guardianPortalTokens, ({ one }) => ({
  guardian: one(guardians, { fields: [guardianPortalTokens.guardianId], references: [guardians.id] }),
  school: one(schools, { fields: [guardianPortalTokens.schoolId], references: [schools.id] }),
}));

export const studentGuardiansRelations = relations(studentGuardians, ({ one }) => ({
  student: one(students, { fields: [studentGuardians.studentId], references: [students.id] }),
  guardian: one(guardians, { fields: [studentGuardians.guardianId], references: [guardians.id] }),
}));

export const classesRelations = relations(classes, ({ one, many }) => ({
  school: one(schools, { fields: [classes.schoolId], references: [schools.id] }),
  streams: many(streams),
  students: many(students),
}));

export const streamsRelations = relations(streams, ({ one }) => ({
  class: one(classes, { fields: [streams.classId], references: [classes.id] }),
}));
