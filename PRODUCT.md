# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary: KEC's timetabling / academic admin (role `admin`).** Each semester they build and publish conflict-free weekly class routines for the whole institution: maintain master data (departments, programmes, semesters, classes, teachers, subjects, rooms, days, periods, shifts), generate or hand-edit routines, resolve conflicts, and publish.
- **Secondary: teachers on viewer accounts (role `viewer`).** They view class, teacher, and lab routines plus the academic calendar. *(Inferred from the viewer-visible routes; not explicitly confirmed.)*

KEC is the only institution using the product today (user-confirmed). The multi-tenant SaaS layer is built but dormant.

## Product Purpose

The authoritative system at KEC for producing valid, conflict-free class routines and publishing them where people look. Success means a routine that has no double-booked teacher, room, or period — verified by the solver or conflict checks, not discovered by a teacher standing in the wrong room — and a published record the institution and its teachers rely on every semester.

## Positioning

Conflict-free routine generation is the core (user-confirmed): a backend constraint solver produces valid routines, and teacher-conflict checks guard every manual edit. That is the mechanism a spreadsheet workflow cannot match — clashes in spreadsheets are caught, if at all, at print time.

## Operating Context

- **Academic structure is load-bearing:** Department → Programme → Semester → Class; semester classes carry subjects and assigned teachers, edited in a visual flow hierarchy (AcademicHierarchy page). UIs must match how the institution is actually organized.
- **Routines are weekly grids** per class and per teacher, built from days, periods, and shifts; lab schedules are maintained separately.
- **The academic calendar runs on two calendars:** Gregorian and Nepali (Vikram Samvat), both first-class.
- **Teacher payments run off the routine:** Finance holds position payment rates (NPR per period) used to calculate teacher pay.
- **Distribution is dual-channel:** the web app is a PWA with offline support, and a desktop app (Electron wrapper + PyInstaller launcher) ships to users.
- **Roles:** `super_admin` (SaaS provider), `admin` (institution), `viewer`.
- **Communication:** broadcast notices, a notification service, and email delivery.

## Capabilities and Constraints

**Confirmed functionality**

- CRUD: departments, programmes, semesters, classes, teachers, subjects, days, periods, shifts, rooms; teacher–subject and class–subject assignments.
- Manual class-routine editing with teacher-conflict checks; automatic routine generation (constraint solver in `backend/app/services/routine_solver.py` / `routine_solve_new.py`).
- Lab schedule, academic calendar (Gregorian + VS), broadcast notices, notifications, Finance (position rates in NPR), user management, change password.
- Multi-tenant SaaS machinery: tenants, plans (Trial/Basic/Standard/Premium with teacher/student/class limits), subscriptions, payment tracking, `super_admin` control panel. **Built but unused — KEC is the only live user. Do not design as if other tenants are live.**

**Durable constraints (user-confirmed — future work must preserve these)**

1. Nepali (VS) calendar stays first-class in the academic calendar.
2. Offline / PWA support keeps working; users rely on it with unreliable internet.
3. The desktop app (Electron/PyInstaller) is a real distribution channel, not legacy.
4. The academic hierarchy model (Department → Programme → Semester → Class) mirrors the institution's real structure; UIs must match it.

**Tech stack (as built)**

- Backend: FastAPI, SQLAlchemy, Pydantic, PostgreSQL (per-tenant schemas), Redis, JWT auth; Docker Compose stack (postgres, redis, backend, frontend, pgadmin, redis-commander).
- Frontend: React 18, Vite, MUI 5, React Router, Axios, React Flow/dagre (hierarchy editor), Excel/xlsx export, PWA (vite-plugin-pwa) with offline page.

**Open / undecided**

- Exact scope of the `viewer` role: teachers only, or also staff/students?
- Whether Finance grows beyond payment rates (actual payment records, payslips) is undecided.
- No KEC branding commitment was made binding (name/logo may change with the user's approval).

## Evidence on Hand

- Docs: `README.md`, `QUICKSTART.md`, `QUICKSTART_GUIDE.md`, `ADMIN_PANEL_README.md`, `docs/saas-migration/` (migration guide + SaaS schema).
- Brand/visual assets: `frontend/public/logo.png`, `frontend/public/kec logo.png`, `frontend/public/building.jpg`.
- Real production data snapshots exist in the repo (`kec_routine_backup.dump`, `backup/*.sql`, `pre_*_snapshot.sql`) — treat as sensitive, never commit new ones carelessly.
- **No multi-institution proof exists**: no testimonials, customer list, press, or live pricing data. Future work must not invent tenants, user counts, testimonials, or revenue figures.

## Product Principles

1. **Validity before trust.** A routine is only done when it is provably conflict-free; checks belong in the workflow, not after publication.
2. **The institution's structure leads.** Follow the real Department → Programme → Semester → Class organization and its two-calendar calendar; don't flatten it into generic abstractions.
3. **It must work where the connection is weak.** Offline PWA and desktop access are part of the product, not fallbacks.
4. **Generation is the differentiator.** Keep the solver's output trustworthy and explainable; manual editing is the escape hatch, with conflicts caught as they happen.
5. **Design for KEC, build for the dormant SaaS.** KEC is the user today; multi-tenancy is capacity to keep intact, not a premise to design around.
