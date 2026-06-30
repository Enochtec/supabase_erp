You are a Senior Next.js, PostgreSQL, and Drizzle ORM Performance Engineer. Your task is to analyze and optimize my existing School Fee Management System without changing its features or business logic. The goal is to make the application extremely fast, scalable, and production-ready for schools with over 50,000 students and millions of payment records.

Current Stack:

* Next.js 15 (App Router)
* React 19
* TypeScript 5
* Drizzle ORM
* PostgreSQL 18
* postgres.js driver
* NextAuth v5
* Tailwind CSS v4
* Recharts
* Zod
* M-Pesa Daraja API
* Africa's Talking SMS

Project Structure:

* Uses Server Actions
* Uses React Server Components
* Uses unstable_cache()
* Uses revalidateTag()
* Uses JWT authentication
* Multi-school architecture
* RBAC implemented
* Audit logs implemented

The application is functionally complete, but performance is poor even with a small dataset. Perform a complete optimization without breaking existing functionality.

==========================
DATABASE OPTIMIZATION
=====================

1. Analyze every Drizzle query and eliminate unnecessary joins.

2. Replace expensive nested "with" queries with optimized SQL joins where appropriate.

3. Never use SELECT *.

4. Select only required columns.

5. Add missing indexes for frequently queried columns including:

* students.school_id

* students.admission_no

* students.class_id

* students.status

* payments.school_id

* payments.student_id

* payments.payment_date

* payments.status

* payments.mpesa_receipt

* guardians.phone

* student_fee_accounts.student_id

* student_fee_accounts.balance

* audit_logs.created_at

6. Add composite indexes wherever multiple WHERE conditions are commonly used.

7. Use EXPLAIN ANALYZE to identify slow queries.

8. Rewrite slow queries.

9. Optimize aggregation queries.

10. Prevent sequential scans whenever indexes can be used.

11. Use PostgreSQL prepared statements where appropriate.

12. Optimize connection pooling.

13. Review PostgreSQL configuration for:

* shared_buffers
* work_mem
* effective_cache_size
* maintenance_work_mem
* max_connections

14. Recommend PostgreSQL tuning for production deployment.

==========================
NEXT.JS OPTIMIZATION
====================

1. Split the dashboard into independent Server Components.

2. Never wait for the entire dashboard before rendering.

Instead:

* Dashboard Cards
* Charts
* Recent Payments
* Notifications
* Activity Feed

must stream independently using Suspense.

3. Add loading skeletons.

4. Lazy load all charts.

5. Lazy load reports.

6. Lazy load payment history.

7. Lazy load communication history.

8. Reduce unnecessary Server Action execution.

9. Optimize Server Components.

10. Prevent unnecessary React re-renders.

11. Optimize hydration.

12. Optimize bundle size.

13. Remove unnecessary client components.

==========================
CACHING
=======

Improve the caching strategy.

Current dashboard cache:

["dashboard-stats"]

Replace with:

["dashboard", schoolId]

Cache:

Dashboard Stats
60–120 seconds

Reports
5–10 minutes

Class Lists
24 hours

Fee Structures
24 hours

School Settings
24 hours

Invalidate cache only when data changes.

==========================
SEARCH OPTIMIZATION
===================

Move all searching into PostgreSQL.

Never filter records using JavaScript after fetching.

Implement:

Server-side pagination

Server-side searching

Server-side filtering

Debounced searching (300–500 ms)

Support searching by:

Admission Number

Student Name

Guardian Name

Phone Number

Receipt Number

==========================
PAGINATION
==========

Implement proper pagination for:

Students

Guardians

Payments

Reports

Audit Logs

Communication Logs

Never load entire tables.

Default page size:

20–50 records.

==========================
PAYMENT OPTIMIZATION
====================

Optimize M-Pesa processing.

Payment flow should be:

Receive Callback

↓

Validate Transaction

↓

Start Database Transaction

↓

Save Payment

↓

Update Student Fee Account

↓

Update Dashboard Statistics

↓

Write Audit Log

↓

Commit Transaction

↓

Send SMS asynchronously

↓

Invalidate Cache

↓

Return Success

Database writes must be transactional.

==========================
SMS OPTIMIZATION
================

Move SMS sending into a background queue.

The user should never wait for SMS delivery before the page responds.

==========================
REPORT OPTIMIZATION
===================

Large reports should:

Run asynchronously.

Support pagination.

Support CSV export.

Support PDF generation.

Support background generation for huge datasets.

==========================
DASHBOARD IMPROVEMENTS
======================

Dashboard must load in this order:

1. KPI Cards (<100 ms)

2. Charts

3. Recent Payments

4. Outstanding Fees

5. Class Statistics

6. Activity Feed

Never block rendering waiting for all queries.

==========================
UI IMPROVEMENTS
===============

Improve perceived performance by:

Skeleton Loaders

Optimistic Updates

Instant Navigation

Smooth Transitions

Loading Indicators

Progress Bars

Toast Notifications

Virtualized Tables

Sticky Table Headers

==========================
DATABASE DESIGN
===============

Review schema normalization.

Identify redundant columns.

Identify expensive relationships.

Recommend materialized views for reports if necessary.

Recommend summary/statistics tables for dashboard totals.

==========================
SECURITY
========

Review:

Authentication

Authorization

SQL Injection protection

Rate Limiting

Audit Logging

Session Management

API Security

Input Validation

==========================
CODE QUALITY
============

Refactor duplicated code.

Improve readability.

Improve folder organization.

Improve naming conventions.

Improve TypeScript typing.

Improve error handling.

Improve logging.

==========================
EXPECTED RESULT
===============

After optimization:

Dashboard loads in under 500 ms.

Student search under 100 ms.

Payment recording under 300 ms.

Dashboard cards stream independently.

Charts load lazily.

Pagination on all large datasets.

Database queries fully indexed.

No JavaScript filtering.

Minimal React re-rendering.

No unnecessary joins.

No N+1 queries.

No unnecessary API calls.

No unnecessary database reads.

Production-ready architecture capable of supporting thousands of concurrent users and millions of records.

Do not rewrite the application. Preserve all existing features, business logic, APIs, and UI while improving performance, scalability, maintainability, and user experience.
