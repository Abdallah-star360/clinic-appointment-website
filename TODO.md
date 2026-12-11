# TODO — Clinic Appointment Website

- [x] **Preserve the template design** — Keep the light cards, small status dots, dark “Next opening” card, orange primary action, gray secondary action, existing fonts/colors/spacing, and treatment-room photo. Evidence: desktop and mobile preview screenshots.
- [x] **Patient and receptionist tabs** — Add top tabs labeled “Patient” and “Receptionist” with no login. Evidence: live preview interaction pass.
- [x] **Doctor selection** — Replace visit cards with Dr. Mona / Dentistry, Dr. Omar / Pediatrics, Dr. Hala / Dermatology, and Dr. Reyes / Family medicine; selected card uses the orange dot. Evidence: `client/src/App.tsx` and preview.
- [x] **Three-part code structure** — Separate Website UI, Appointment Service, and Appointment Storage; UI does not access localStorage directly. Evidence: `client/src/App.tsx`, `client/src/clinic/appointmentService.ts`, and `client/src/clinic/appointmentStorage.ts`.
- [x] **Patient booking flow** — Collect name and phone, choose doctor/date/time, keep next opening and other-times actions, validate fields, check availability, save confirmed appointments, and show appointment number/doctor/date/time. Evidence: 5 service tests and live booking of appointment #101.
- [x] **Availability and cancellation rules** — Prevent a confirmed doctor/date/time duplicate; cancellation sets `Cancelled` without deleting; a cancelled slot can be booked again. Evidence: automated tests plus live cancellation of #101 and rebooking as #102.
- [x] **Patient appointment list** — Look up appointments by phone number and allow cancellation. Evidence: live preview showed cancelled #101 and confirmed #102.
- [x] **Receptionist view** — Show all appointments, including patient and doctor details, with cancellation for confirmed appointments. Evidence: live preview receptionist tab showed both records.
- [x] **Simple English and safety footer** — Use short labels and add “Educational demo project - do not enter real patient data.” Evidence: live preview.
- [x] **Responsive layout** — Verify desktop and mobile composition. Evidence: 1280px and 390px full-page screenshots.
- [x] **Validation** — `pnpm check`, `pnpm build`, and `pnpm test -- --run server/appointmentService.test.ts` completed successfully; 11 tests passed.
