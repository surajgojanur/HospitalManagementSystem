# Viva preparation

1. **What is Next.js?** It is a React framework that serves the UI and runs server code in the same application.
2. **Why use App Router?** Page files follow their URLs, layouts share UI and bracketed folders capture values such as an appointment ID.
3. **What does TypeScript add?** It catches mismatched shapes and missing fields while I develop. It does not validate a request after compilation.
4. **What is a Server Component?** It runs on the server and can query Prisma directly. A Client Component uses `'use client'` and can run browser interactions, such as adding medicine rows.
5. **What is a Route Handler?** A function such as `GET` in `route.ts` that receives an HTTP request and returns a response, such as JSON or an event stream.
6. **What is a Server Action?** A server function callable from a form. It accepts submitted data and performs the write after authenticating and validating it.
7. **Where do SSR, CSR and SSG appear?** Private pages render for the current request, which is SSR-like. Client form behavior runs in the browser, which is CSR. About is generated at build time, which is SSG.
8. **Why avoid shared caching and ISR for patient data?** A request must use that staff member’s permissions and see current records. A shared cached copy risks showing stale or private data.
9. **What is Prisma?** An ORM that maps my TypeScript queries to PostgreSQL. It generates a typed client and applies migrations that describe database changes.
10. **Why PostgreSQL?** It enforces foreign keys and uniqueness even when multiple requests arrive together. It also computes report counts and sums.
11. **What is a foreign key?** A value that must refer to a row in another table. An appointment’s `patientId` must point to an existing patient.
12. **What is normalization?** Store each fact in the table it belongs to. The doctor’s name comes from User and the invoice gets its patient through Appointment.
13. **How do role checks work?** The server reads the session before a page query, action or API request. For a doctor’s visit, the appointment query also checks that the associated Doctor belongs to the signed-in User.
14. **What is a JWT session?** NextAuth manages an encrypted session token in an HTTP-only cookie. It carries a staff ID and role so server code can identify the user on later requests.
15. **How are passwords protected?** The seed stores bcrypt hashes in PostgreSQL. Login compares the entered password with its hash on the server.
16. **What is SSE?** The browser opens an HTTP connection with EventSource. The server keeps it open and sends short text events when appointments change.
17. **Why SSE instead of WebSockets?** This feature needs messages in one direction. Staff edits already go to the server through form submissions.
18. **How is double-booking prevented?** A doctor ID and UTC start time make a unique booking key. If two valid requests race, PostgreSQL allows only one. Cancelling sets the key to null so a new booking can take the slot.
19. **How are prescriptions and invoices linked?** Each has a unique appointment ID. PrescriptionItem stores the individual medicines. Invoice stores an amount in paise and obtains the doctor and patient through the appointment.
20. **What limits this SSE demo?** Its subscriber set lives in one Node.js process. A restart or reconnect can miss an event, and another instance has a separate subscriber set. Refreshing always reads the current database state.

## Three request flows

### Sign in

1. The browser sends email and password to the NextAuth Route Handler through the sign-in form.
2. NextAuth calls the Credentials provider in `src/lib/auth.ts`. This function queries Prisma for the user in PostgreSQL and compares the password with the hash.
3. NextAuth creates the JWT session. The browser navigates to Dashboard. `requireUser` checks the session there and the dashboard loads counts allowed for that role.

`Browser → NextAuth handler → credentials check → Prisma → PostgreSQL → session cookie → Dashboard`

### Schedule an appointment

1. The browser requests the available times for a doctor and day, then submits a patient and start time.
2. `src/actions/appointments.ts` checks for ADMIN or RECEPTIONIST and validates the input with Zod.
3. The appointment service verifies the patient and doctor and computes the booking key. Prisma asks PostgreSQL to insert the record. A unique violation becomes a readable booking conflict message.
4. After a successful write, the action publishes an SSE event and opens the appointment detail page. Other desk browsers refresh.

`Browser → Next.js Server Action → appointment service → Prisma → PostgreSQL → appointment page and live refresh`

### Write a prescription

1. The doctor opens an assigned completed appointment and submits notes with one to five medicine rows.
2. `src/actions/prescriptions.ts` checks the DOCTOR role and validates every row. The prescription service verifies that the doctor owns the completed appointment.
3. Prisma uses a transaction to save the prescription and its items together in PostgreSQL. The form shows success.

`Browser → Next.js Server Action → prescription service → Prisma → PostgreSQL → inline form feedback`

## Code to open during the demonstration

Start with `prisma/schema.prisma` and point to the two foreign keys and the unique booking key on Appointment. Follow one mutation through `src/actions/appointments.ts` and `src/lib/services/appointments.ts`. Open `src/lib/permissions.ts` and the doctor scope in the appointment service for access control. End with `api/notifications/stream/route.ts` and `NotificationListener.tsx` to show the server writer and browser reader.
