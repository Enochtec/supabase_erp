# EduFee Pro — Project Structure

## Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript 5 |
| Auth | NextAuth v5 (JWT, credentials provider) |
| ORM | Drizzle ORM |
| Database | PostgreSQL (postgres.js driver) |
| Styling | Tailwind CSS v4 |
| Charts | Recharts |
| UI Primitives | Radix UI / shadcn-style components |
| Payments | M-Pesa (Daraja API) |
| SMS | Africa's Talking |
| Validation | Zod |

---

## Root

```
fee_erp/
├── .env                        # Environment variables (DB, auth, M-Pesa, SMS)
├── .env.example                # Template for .env
├── .gitignore
├── drizzle.config.ts           # Drizzle Kit config (migrations)
├── next.config.ts              # Next.js config
├── package.json
├── postcss.config.mjs
├── tsconfig.json
├── README.md
└── structure.md                # This file
```

---

## Source Tree

```
src/
├── auth.ts                     # NextAuth config — JWT strategy, session shape, permissions loaded on login
├── middleware.ts               # Route protection — public: /login, /portal, /api/auth, /api/mpesa
│
├── app/
│   ├── layout.tsx              # Root layout — SessionProvider, ThemeProvider
│   ├── globals.css             # Global styles + CSS variables (navy #000080 theme)
│   ├── page.tsx                # Root redirect → /dashboard
│   │
│   ├── login/
│   │   ├── page.tsx            # Login page (server component)
│   │   └── login-form.tsx      # Login form (client) — email/password, NextAuth signIn()
│   │
│   ├── (dashboard)/            # Route group — requires auth, shares AppShell layout
│   │   ├── layout.tsx          # Reads session, renders AppShell with schoolName from JWT
│   │   ├── dashboard/
│   │   │   └── page.tsx        # Dashboard — single Suspense, Promise.all for all stats
│   │   ├── students/
│   │   │   ├── page.tsx        # Students list
│   │   │   ├── new/page.tsx    # Add student form
│   │   │   └── [id]/page.tsx   # Student detail — fee accounts, payments, guardians
│   │   ├── fees/
│   │   │   └── page.tsx        # Fee structures management
│   │   ├── payments/
│   │   │   └── page.tsx        # Payments list — receipt print, refund dialog
│   │   ├── guardians/
│   │   │   └── page.tsx        # Guardians management
│   │   ├── reports/
│   │   │   └── page.tsx        # Reports — defaulters, collections, CSV exports
│   │   ├── communications/
│   │   │   └── page.tsx        # SMS communications
│   │   └── settings/
│   │       ├── page.tsx        # Settings — account info + school name (admin only)
│   │       └── school-name-editor.tsx  # Client component — edits school name, updates JWT session
│   │
│   ├── portal/                 # Parent portal (separate auth, no NextAuth)
│   │   ├── layout.tsx          # Portal layout — reads portal_token cookie
│   │   ├── page.tsx            # Phone entry — request magic-link SMS token
│   │   ├── verify/page.tsx     # Token verification page
│   │   └── dashboard/page.tsx  # Parent dashboard — fee balances per child
│   │
│   └── api/
│       ├── auth/[...nextauth]/
│       │   └── route.ts        # NextAuth handler
│       ├── mpesa/callback/
│       │   └── route.ts        # M-Pesa STK push callback — updates payment status
│       ├── receipts/[paymentId]/
│       │   └── route.ts        # Printable HTML receipt (no PDF lib)
│       └── exports/
│           ├── defaulters/route.ts     # CSV export — defaulters list
│           └── collections/route.ts    # CSV export — collections report
│
├── actions/                    # Server Actions — all use cache(auth) for deduplication
│   ├── dashboard.ts            # getDashboardStats, getCollectionTrends, getClassWiseStats
│   │                           #   → unstable_cache (30s TTL, "dashboard" tag)
│   ├── students.ts             # CRUD for students, admission number generation
│   ├── fees.ts                 # Fee structures, student fee account assignment
│   ├── payments.ts             # Record payment, M-Pesa STK push initiation
│   ├── refunds.ts              # processRefund — reverses balance, marks payment refunded
│   ├── guardians.ts            # CRUD for guardians, link to students
│   ├── reports.ts              # Defaulters query, collections summary
│   ├── communications.ts       # Bulk/individual SMS via Africa's Talking
│   ├── portal.ts               # requestPortalToken, verifyPortalToken, getPortalDashboard
│   └── settings.ts             # updateSchoolName — persists to DB, revalidates "dashboard" tag
│
├── components/
│   ├── layout/
│   │   ├── app-shell.tsx       # Client shell — manages sidebar collapse state
│   │   ├── sidebar.tsx         # Nav sidebar — school name + "Finance & Administration System"
│   │   └── topbar.tsx          # Top header — user pill, theme toggle (no border)
│   ├── dashboard/
│   │   └── charts.tsx          # Recharts wrappers — bar, line, pie charts (navy palette)
│   ├── payments/
│   │   └── payments-client.tsx # Payments table — receipt button, refund dialog
│   ├── students/
│   │   ├── student-form.tsx    # New student form
│   │   └── student-detail-form.tsx  # Edit student + fee account detail
│   ├── providers/
│   │   └── session-provider.tsx     # NextAuth SessionProvider wrapper
│   ├── theme-provider.tsx      # next-themes ThemeProvider wrapper
│   ├── theme-toggle.tsx        # Light/dark toggle button
│   └── ui/                     # Primitive UI components (shadcn-style)
│       ├── badge.tsx
│       ├── button.tsx
│       ├── card.tsx            # No border (removed border-border class)
│       └── input.tsx
│
├── db/
│   ├── index.ts                # Drizzle client — singleton on globalThis (prevents "too many clients")
│   ├── schema/
│   │   └── index.ts            # All table definitions:
│   │                           #   schools, users, roles, role_permissions, permissions
│   │                           #   classes, students, guardians, student_guardians
│   │                           #   fee_structures, fee_items, student_fee_accounts
│   │                           #   payments, audit_logs, guardian_portal_tokens
│   ├── seed.ts                 # Seed script — demo school, roles, permissions, classes
│   └── create-user.ts          # CLI utility — create/update a staff user account
│
└── lib/
    ├── constants.ts            # PERMISSIONS, ROLE_SLUGS, NAV_ITEMS
    ├── permissions.ts          # hasPermission() helper
    ├── rbac.ts                 # Role-based access control utilities
    ├── money.ts                # toNumber() — safe numeric parsing for DB decimals
    ├── admission.ts            # Admission number generation logic
    ├── audit.ts                # Audit log writer
    ├── mpesa.ts                # M-Pesa Daraja API client (STK push)
    ├── sms.ts                  # Africa's Talking SMS client
    └── utils.ts                # cn() — Tailwind class merger
```

---

## Database Schema (tables)

| Table | Purpose |
|---|---|
| `schools` | Multi-tenant root — one row per school |
| `roles` | e.g. super_admin, admin, bursar, teacher |
| `permissions` | Granular permission slugs |
| `role_permissions` | Many-to-many: roles ↔ permissions |
| `users` | Staff accounts (email + bcrypt password) |
| `classes` | School classes with sort order |
| `students` | Student records linked to class |
| `guardians` | Parent/guardian contacts |
| `student_guardians` | Many-to-many: students ↔ guardians |
| `fee_structures` | Fee templates (e.g. "Term 1 2025") |
| `fee_items` | Line items within a fee structure |
| `student_fee_accounts` | Per-student running balance (expected, paid, discount, scholarship) |
| `payments` | Individual payment records (cash / M-Pesa) |
| `audit_logs` | Immutable action log |
| `guardian_portal_tokens` | Magic-link tokens for parent portal SMS auth |

---

## Auth Flow

```
Staff login:  /login → NextAuth credentials → JWT (permissions + schoolName embedded)
                     → session.user available in all server components via auth()

Parent portal: /portal → phone entry → SMS token → /portal/verify → portal_token cookie
                       → getPortalDashboard() reads cookie server-side
```

---

## Caching Strategy

| Layer | Mechanism | TTL |
|---|---|---|
| Per-request auth dedup | `React.cache(auth)` | Request lifetime |
| Dashboard DB queries | `unstable_cache` + tag `"dashboard"` | 30 seconds |
| School name in session | JWT claim (`token.schoolName`) | 8-hour session |
| Cache invalidation | `revalidateTag("dashboard")` on payment/settings update | Immediate |

---

## Key Scripts

```bash
npm run dev          # Start dev server
npm run build        # Production build
npm run db:push      # Push schema changes to DB (no migration file)
npm run db:migrate   # Run generated migrations
npm run db:studio    # Open Drizzle Studio (DB GUI)
npm run db:seed      # Seed demo data
npx tsx src/db/create-user.ts   # Create/update a staff user
```
