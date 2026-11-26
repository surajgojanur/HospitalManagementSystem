# Six-minute demonstration

**Before the demo.** Start PostgreSQL, migrate and seed, run the app, and prepare two independent browser profiles. Put `prisma/schema.prisma`, the ER diagram and the appointment action in editor tabs. Use your local seed password and fictional entries such as Tara Example and 0000009876.

| Time | Action | What to say |
| --- | --- | --- |
| 0:00–0:45 | Sign in as `reception@hospital.test`. Open Patients, register Tara Example and go back to Patients to find the record. | “The form validates the contact fields, and the saved record comes back from PostgreSQL.” |
| 0:45–1:15 | Open Doctors and point out Dr. Meera Demo. In the second browser, sign in as `admin@hospital.test` and leave Appointments open. | “Doctor names come from linked staff accounts. Admin and reception have separate authenticated sessions.” |
| 1:15–2:15 | As receptionist, open Schedule appointment. Select Dr. Meera Demo and tomorrow in IST, select **Show available times**, choose Tara Example and a free time, then save. Watch the other browser for the toast and updated list. | “PostgreSQL protects the slot with a unique doctor-and-time key. The event only tells the browser to fetch again.” |
| 2:15–3:35 | In the first browser, sign out and sign in as `doctor.a@hospital.test`. Open the visit from My appointments. Mark completed, add a second medicine row and save fictional notes and items. | “Doctors can complete their own visits. Only the assigned doctor can write this prescription. The medicine rows have their own table.” |
| 3:35–4:45 | Sign out of the doctor account and back in as reception. Open the same completed visit, create its invoice, and select **Mark paid** in Billing. | “Billing uses the consultation fee in integer paise. One completed appointment has one invoice. Reception can see the invoice while prescription detail is limited to the doctor and admin.” |
| 4:45–5:20 | In the admin browser, open Reports and show paid revenue and appointment totals. Optionally open `/api/reports/summary` in a new tab in that profile. | “The page and the JSON route share a database service. Revenue includes paid invoices only.” |
| 5:20–6:00 | Show the ER diagram and the `src/app`, `src/actions`, `src/lib/services` and `prisma` folders. Point to Appointment’s patient ID and doctor ID. | “This demonstrates App Router, TypeScript forms, server authorization, relational PostgreSQL and simple live updates in one application.” |

Use a future slot for the walkthrough. The classroom workflow permits completion before the scheduled time so the whole visit can be demonstrated in one sitting.

The course scope covers staff login, scheduling, prescriptions, invoices, reports and a single-process live stream. Public signup, payment processing, insurance, pharmacy inventory, lab systems and multi-instance messaging are outside the assignment. This keeps the demonstration on the four syllabus units and uses fictional records throughout.
