export const ROLE_SLUGS = {
  SUPER_ADMIN: "super_admin",
  ADMIN: "admin",
  FINANCE: "finance",
  ACCOUNTANT: "accountant",
  PRINCIPAL: "principal",
  TEACHER: "teacher",
  PARENT: "parent",
} as const;

export type RoleSlug = (typeof ROLE_SLUGS)[keyof typeof ROLE_SLUGS];

export const PERMISSIONS = {
  DASHBOARD_READ: "dashboard.read",
  STUDENTS_READ: "students.read",
  STUDENTS_CREATE: "students.create",
  STUDENTS_UPDATE: "students.update",
  STUDENTS_DELETE: "students.delete",
  GUARDIANS_READ: "guardians.read",
  GUARDIANS_CREATE: "guardians.create",
  GUARDIANS_UPDATE: "guardians.update",
  FEES_READ: "fees.read",
  FEES_CREATE: "fees.create",
  FEES_UPDATE: "fees.update",
  PAYMENTS_READ: "payments.read",
  PAYMENTS_CREATE: "payments.create",
  PAYMENTS_REFUND: "payments.refund",
  REPORTS_READ: "reports.read",
  REPORTS_EXPORT: "reports.export",
  COMMUNICATIONS_READ: "communications.read",
  COMMUNICATIONS_SEND: "communications.send",
  USERS_READ: "users.read",
  USERS_CREATE: "users.create",
  USERS_UPDATE: "users.update",
  SETTINGS_READ: "settings.read",
  SETTINGS_UPDATE: "settings.update",
  AUDIT_READ: "audit.read",
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export const NAV_ITEMS = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: "LayoutDashboard",
    permission: PERMISSIONS.DASHBOARD_READ,
  },
  {
    label: "Students",
    href: "/students",
    icon: "GraduationCap",
    permission: PERMISSIONS.STUDENTS_READ,
  },
  {
    label: "Guardians",
    href: "/guardians",
    icon: "Users",
    permission: PERMISSIONS.GUARDIANS_READ,
  },
  {
    label: "Fee Structures",
    href: "/fees",
    icon: "Wallet",
    permission: PERMISSIONS.FEES_READ,
  },
  {
    label: "Payments",
    href: "/payments",
    icon: "CreditCard",
    permission: PERMISSIONS.PAYMENTS_READ,
  },
  {
    label: "Reports",
    href: "/reports",
    icon: "BarChart3",
    permission: PERMISSIONS.REPORTS_READ,
  },
  {
    label: "Communications",
    href: "/communications",
    icon: "MessageSquare",
    permission: PERMISSIONS.COMMUNICATIONS_READ,
  },
  {
    label: "Settings",
    href: "/settings",
    icon: "Settings",
    permission: PERMISSIONS.SETTINGS_READ,
  },
] as const;

export const PAYMENT_STATUS = {
  PENDING: "pending",
  SUCCESS: "success",
  FAILED: "failed",
  REFUNDED: "refunded",
} as const;

export const PAYMENT_METHODS = {
  MPESA: "mpesa",
  CASH: "cash",
  BANK: "bank",
  CHEQUE: "cheque",
} as const;
