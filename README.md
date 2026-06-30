# EduFee Pro — School Fee Management System

Enterprise-grade school fee management for primary schools, secondary schools, colleges, and universities. Built as a modern Next.js rewrite of the original **demo** Express fee system.

## Stack

- **Next.js 15** (App Router) + TypeScript + React 19
- **Tailwind CSS 4** + dark mode
- **PostgreSQL** + **Drizzle ORM**
- **NextAuth v5** (credentials, JWT, RBAC)
- **Recharts** analytics dashboard
- **M-Pesa Daraja** + **Africa's Talking SMS**

## Quick Start

```bash
npm install
cp .env.example .env
npm run db:push
npm run db:seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

**Login:** `admin@school.local` / `admin123`

## Features

| Module | Status |
|--------|--------|
| Auth + RBAC (8 roles) | ✅ |
| Student management + admission numbers | ✅ |
| Guardian profiles + multi-student linking | ✅ |
| Term-based fee structures per class | ✅ |
| Manual + M-Pesa payments | ✅ |
| SMS receipts + bulk broadcast | ✅ |
| Analytics dashboard with charts | ✅ |
| Financial reports (defaulters, collections) | ✅ |
| Audit logging | ✅ |
| Parent portal | Phase 3 |
| PDF/Excel export | Phase 3 |

## Typical Workflow

1. **Students** — Register students with class/stream assignment
2. **Guardians** — Add parents and link to students
3. **Fee Structures** — Create term fees, then **Assign Fees to Active Students**
4. **Payments** — Lookup by admission number, record cash/bank or send M-Pesa STK push
5. **Dashboard** — View collection trends, class progress, recent transactions

## M-Pesa Setup

Add Daraja sandbox credentials to `.env`:

```env
DARAJA_CONSUMER_KEY=...
DARAJA_CONSUMER_SECRET=...
DARAJA_SHORTCODE=...
DARAJA_PASSKEY=...
DARAJA_CALLBACK_URL=https://your-domain.com/api/mpesa/callback
```

Account reference = student admission number (matches demo behavior).

## Documentation

See [REDESIGN.md](./REDESIGN.md) for full gap analysis, database design, wireframes, and implementation roadmap.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run db:push` | Push schema to database |
| `npm run db:seed` | Seed demo school + fee structures |
# fee_erp
