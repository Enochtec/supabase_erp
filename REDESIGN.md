# EduFee Pro — System Analysis & Redesign Plan

## Executive Summary

**fee_erp** (EduFee Pro) is the Next.js 15 enterprise rewrite of the original **demo** Express.js fee system. Phase 1 delivered auth, RBAC, students, and app shell. **Phase 2** (now implemented) adds fee structures, payments, M-Pesa, SMS, analytics dashboard, guardians, reports, and communications — matching and exceeding the demo's core capabilities.

---

## Demo vs fee_erp Comparison

| Capability | Demo (Express) | fee_erp Phase 2 |
|---|---|---|
| Architecture | Monolithic Express + static HTML | Next.js 15 App Router + Server Actions |
| Database | Raw SQL, flat `payments` table | Normalized PostgreSQL + Drizzle ORM |
| Auth | None | NextAuth v5 + JWT + RBAC |
| Students | Admission no only (in payments) | Full CRUD, classes, streams, status |
| Fee model | Single `total_fees` setting | Class + term fee structures with line items |
| M-Pesa | Daraja STK + callback | Ported to `/api/mpesa/callback` |
| SMS | Africa's Talking | Same API, logged in `sms_messages` |
| Dashboard | Admin analytics API | Live charts (Recharts), KPI cards |
| Multi-school | No | Schema-ready (`school_id` on all tables) |
| Audit | No | Full audit log on mutations |
| Dark mode | No | Yes (next-themes) |

---

## Gap Analysis (Remaining Work)

### Missing Modules (Phase 3+)

| Module | Priority | Notes |
|---|---|---|
| Parent Portal | High | Mobile-friendly read-only balance + receipts |
| PDF/Excel Export | High | Reports page stub ready |
| 2FA (TOTP) | Medium | `mfa_enabled` column exists |
| Password Reset | Medium | Email flow needed |
| Refund Management | Medium | Permission exists, UI pending |
| Bank Reconciliation | Medium | Match bank slips to payments |
| Fee Forecasting | Low | ML/heuristic on historical data |
| Email Notifications | Low | SMS done; add Resend/SendGrid |
| API Keys / Webhooks | Low | External integrations |
| Multi-school Admin UI | Low | Schema supports; UI for super admin |

### Database Improvements Done in Phase 2

```
terms → fee_structures → fee_structure_lines → fee_items
students → student_fee_accounts → payments → sms_messages
guardians → student_guardians (many-to-many)
sms_templates, sms_broadcasts
```

### Security Gaps & Mitigations

| Gap | Risk | Mitigation |
|---|---|---|
| No rate limiting on login | Brute force | Add `@upstash/ratelimit` on `/login` |
| M-Pesa callback unauthenticated | Spoofed callbacks | Validate Safaricom IP + checkout ID lookup |
| No CSRF on forms | CSRF | Next.js Server Actions have built-in protection |
| Password policy weak | Weak passwords | Add zod validation (min 8, complexity) |
| No session revocation | Stolen JWT | Add session blocklist in Redis |
| Secrets in .env | Leak | Use Vercel/env vault in production |

### Scalability

- **Current:** Single PostgreSQL, serverless-friendly Next.js
- **Bottleneck:** Bulk SMS loop (sequential) — move to queue (BullMQ/Inngest)
- **Recommendation:** Read replicas for reports; Redis cache for dashboard stats

---

## Page Layout Wireframes

### Dashboard
```
┌─────────────────────────────────────────────────────────────┐
│ [Sidebar]  │  Dashboard                              [User ▼]│
│            │  ─────────────────────────────────────────────  │
│ Dashboard  │  [Students] [Expected] [Collected] [Outstanding]│
│ Students   │  [Today's Collections]                          │
│ Guardians  │  ┌──────────────────┐ ┌──────────────────┐     │
│ Fees       │  │ Collection Trend │ │ Class-wise Chart │     │
│ Payments   │  └──────────────────┘ └──────────────────┘     │
│ Reports    │  ┌──────────────────┐ ┌──────────────────┐     │
│ Comms      │  │ Payment Sources  │ │ Class Progress   │     │
│ Settings   │  └──────────────────┘ └──────────────────┘     │
│            │  Recent Transactions Table                       │
└─────────────────────────────────────────────────────────────┘
```

### Payment Recording (Bursar)
```
Admission No: [ADM-2026-0001] [Lookup]
┌─────────────────────────────────────┐
│ Jane Doe · Form 2 East              │
│ Balance: KES 12,000 · Paid: KES 8K  │
└─────────────────────────────────────┘
Amount: [5000]  Phone: [254712345678]  Method: [Cash ▼]
[Record Manual]  [Send M-Pesa STK Push]
```

---

## Implementation Roadmap

### Phase 2 ✅ (Current)
- Fee structures per class/term
- Student fee account assignment
- Manual + M-Pesa payments
- SMS receipts and broadcasts
- Analytics dashboard
- Guardian management
- Financial reports (defaulters, collections)

### Phase 3 ✅ (Implemented)
- Parent portal (`/portal`) with SMS magic-link auth + session cookie
- Printable HTML receipt at `/api/receipts/[paymentId]` (print button in payments table)
- CSV export for defaulters + collections at `/api/exports/*` (download buttons in reports)
- Refund workflow — refund dialog in payments table, reverses fee account balance
- Duplicate payment detection — blocks same amount/method/student within 5 minutes
- M-Pesa callback + `/portal` routes added to middleware public list

### Phase 4 (6–10 weeks)
- 2FA (TOTP)
- Bank reconciliation module
- Multi-school super admin
- School branding (logo, colors in settings)
- REST API with API keys
- Mobile PWA for parents

### Phase 5 (Enterprise)
- Fee forecasting dashboard
- Academic results module (from demo)
- HR/payroll integration hooks
- Data backup automation
- SOC2-ready audit exports

---

## Running Phase 2

```bash
cd Desktop/projects/fee_erp
npm install
cp .env.example .env
npm run db:push
npm run db:seed
npm run dev
```

Login: `admin@school.local` / `admin123`

**Workflow:**
1. Register students (Students → New)
2. Add guardians and link to students
3. Fee Structures → Assign Fees to Active Students
4. Payments → Lookup by admission no → Record payment or STK push
5. Dashboard shows live analytics

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 15, React 19, Tailwind CSS 4 |
| Charts | Recharts |
| Backend | Server Actions + API Routes |
| Database | PostgreSQL + Drizzle ORM |
| Auth | NextAuth v5 (JWT, 8h sessions) |
| Payments | Safaricom Daraja M-Pesa |
| SMS | Africa's Talking |
