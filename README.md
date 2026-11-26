# Hospital Management System

This college assignment follows the work of three staff roles. Reception registers fictional patients, books appointments and records payments. Doctors see their assigned visits and write prescriptions. Administrators oversee the workflows and can read reports and prescriptions.

[Implementation plan](IMPLEMENTATION_PLAN.md) · [Database diagram](docs/ER_DIAGRAM.md) · [Syllabus mapping](docs/SYLLABUS_MAPPING.md) · [Viva guide](docs/VIVA_GUIDE.md) · [Demo script](docs/DEMO_SCRIPT.md)

## Run locally

Use Node.js 22.18+ with npm, a running PostgreSQL server, and OpenSSL to generate a session secret. Create a fresh local database and a user that owns it. Run the following in an administrator PostgreSQL session, for example `psql -U postgres`. On installations using Linux peer authentication, open that session with `sudo -u postgres psql`.

```sql
CREATE ROLE hospital_user LOGIN;
\password hospital_user
CREATE DATABASE hospital_demo OWNER hospital_user;
\q
```

From the project directory:

```bash
npm install
test -f .env || cp .env.example .env
openssl rand -hex 32
```

Edit `.env`. Set the database password in `DATABASE_URL` (URL-encode special characters), paste the generated value into `NEXTAUTH_SECRET`, and set your own local-only `SEED_PASSWORD` with at least eight characters and at most 72 UTF-8 bytes. Keep `NEXTAUTH_URL` set to `http://localhost:3000` for this setup. Reuse an existing local `.env` if it already contains these settings.

```bash
npm run db:generate
npm run db:migrate
npm run db:seed
npm run dev
```

Open <http://localhost:3000/login>. The seed updates the four demo account password hashes to match your current `SEED_PASSWORD`. It preserves edits to existing demo records and leaves other records intact. The app and Prisma CLI read `.env.local` before `.env`.

| Role | Email |
| --- | --- |
| Administrator | `admin@hospital.test` |
| Receptionist | `reception@hospital.test` |
| Doctor A, Dr. Meera Demo | `doctor.a@hospital.test` |
| Doctor B, Dr. Kabir Demo | `doctor.b@hospital.test` |

All four accounts use your local `SEED_PASSWORD`. Use a password dedicated to this assignment.

## Pages and permissions

| Screen | Access |
| --- | --- |
| `/login`, `/about` | Public sign-in page and static project description |
| `/dashboard`, `/doctors` | Staff dashboard scoped to the signed-in role and read-only doctor directory |
| `/patients`, `/patients/new`, `/patients/[id]` | Admin and reception search, register and edit |
| `/appointments`, `/appointments/[id]` | Admin and reception see all. Doctors see assigned appointments only. |
| `/appointments/new` | Admin and reception choose a doctor, day and available start time |
| `/billing` | Admin and reception view and pay invoices. Create an invoice on a completed appointment. |
| `/reports` | Admin sees all-time counts and paid revenue |

Staff can complete scheduled appointments, with doctors restricted to their own. Admin and reception can also reschedule or cancel scheduled appointments. Completed and cancelled records are final, so their history is preserved and a completed appointment with an invoice cannot be cancelled. A completed slot stays occupied. A cancelled slot becomes available. For the classroom workflow, staff can mark a visit completed before its scheduled time and proceed through billing without waiting. Appointment times are displayed as IST and saved as UTC instants. Invoices use the doctor’s current fee when created, recorded as integer paise. **Mark paid** sets the timestamp once.

## How the code fits together

- `src/app` holds routes and layouts. Server Components read from Prisma while rendering private pages. Client Components handle form feedback, sign-in and the live toast.
- `src/actions` handles form submissions. Actions check the session, role and input before saving. Appointment and prescription services also enforce doctor ownership.
- `src/lib/services` contains the small database queries and shared workflow rules. The reports page and its API call the same report service.
- `prisma/schema.prisma` defines seven related tables. User accounts link to at most one Doctor, whose name comes from User. Patient and Doctor each link to many Appointments. A completed Appointment can have one Prescription and one Invoice. Prescription has one to five separate PrescriptionItem rows. Invoice reaches its patient and doctor through Appointment. Foreign keys enforce those links and unique columns enforce the one-per-appointment rules.
- Every live slot has a unique `doctorId:UTCInstant` booking key. PostgreSQL enforces uniqueness even when two requests arrive together. Cancelled rows keep their history with a null key, and PostgreSQL allows multiple nulls in this unique column.

Next.js App Router keeps the UI and backend in one application. TypeScript helps detect mismatched data shapes. PostgreSQL protects relationships and concurrent writes, and Prisma supplies typed queries and migrations. NextAuth.js verifies Credentials against bcrypt hashes and manages encrypted JWT sessions. Native SSE fits one-way server-to-browser messages. Client validation provides fast feedback and Zod validates key inputs again on the server.

We use stable Next.js 16.4.6, NextAuth.js 4.24.15 and Prisma 7.10.1. NextAuth.js v4 supplies a stable Credentials API, so the v5 beta is unnecessary here. Prisma 7 uses the generated client and the PostgreSQL driver adapter. Every protected entry point checks permissions in server code. [Next.js Proxy guidance](https://nextjs.org/docs/app/getting-started/proxy) · [NextAuth.js App Router sessions](https://next-auth.js.org/configuration/nextjs) · [Prisma PostgreSQL driver setup](https://www.prisma.io/docs/orm/v7/core-concepts/supported-databases/database-drivers)

### Read-only HTTP examples

- `GET /api/appointments?status=SCHEDULED&date=2026-12-01` returns IDs, doctor IDs, start times and statuses. Both filters are optional. Doctors receive their own appointments.
- `GET /api/reports/summary` returns JSON counts and paid revenue in paise for administrators.
- `GET /api/notifications/stream` connects administrators and receptionists. Each appointment event contains only its type and appointment ID. The browser refreshes the current page and PostgreSQL provides the latest data.

### Demo and deployment limits

Use fictional data only. This is a classroom prototype outside the requirements of real clinical use. For a local production build, run `npm run build` and `npm start` after stopping the development server. A deployed Node server would need the same private environment settings and reachable PostgreSQL. On Vercel, those variables would be configured in the project environment and `NEXTAUTH_URL` would point to the deployed origin.

The event broadcaster lives in one Node.js process. Its messages are transient, so reconnecting browsers may miss an event and get the latest state when they navigate or refresh. Multiple instances have independent broadcasters, and serverless hosts may limit long-lived connections. A deployment that requires reliable delivery across instances would need shared messaging outside this assignment.

## Checks

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

Verified locally with Node.js 22.23.1, PostgreSQL and headless Chrome. The migration and seed passed on a fresh database, and a second seed left the expected demo row counts. The five Node tests cover dates, appointment slot conversion, input validation and role policy. Separate browser sessions verified sign-in and sign-out, patient persistence, the doctor directory, booking races and slot reuse, doctor ownership, multi-row prescriptions, invoice duplication and repeated payments, and report totals. The receiving browser displayed the SSE toast and refreshed after a booking. A separate check observed the heartbeat and an isolated unavailable database returned a sanitized API error. The production build classified About as static and the protected pages as dynamic.
# HospitalManagementSystem
# HospitalManagementSystem
