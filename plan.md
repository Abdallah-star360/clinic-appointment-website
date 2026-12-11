# Clinic Appointment Website

## What we build
A simple university-project clinic appointment website based on the existing Dental Office New Patient Booking visual design. Patients enter a name and phone number, choose one of four doctors, choose the next opening or another available date/time, book an appointment, view appointments by phone number, and cancel without deleting the record. Receptionists use a no-login tab to view all appointments and cancel them.

## Implementation
- Frontend: existing React + Tailwind design system, with the original light cards, small status dots, dark “Next opening” readout, orange primary action, gray secondary action, fonts, spacing, and treatment-room photo.
- Website UI: `client/src/App.tsx` owns browser view state and renders Patient and Receptionist tabs.
- Appointment Service: `client/src/clinic/appointmentService.ts` owns doctors, fixed time slots, input validation, availability checks, appointment creation, cancellation, date/time formatting, and next-opening lookup.
- Appointment Storage: `client/src/clinic/appointmentStorage.ts` is the only layer that reads and writes browser `localStorage`.
- Data: Patient (`patientId`, `name`, `phone`), Doctor (`doctorId`, `name`, `specialty`), and Appointment (`appointmentId`, `date`, `time`, `status`, `patientId`, `doctorId`). Appointment numbers start at 101. Cancellation changes status to `Cancelled`; cancelled slots are available again.
- Validation: name has at least 3 characters, phone is 11 digits beginning with `01`, date/time must be in the future, and a confirmed doctor/date/time combination cannot be booked twice.
- Tests: `server/appointmentService.test.ts` covers valid booking, invalid fields, double booking, cancellation/rebooking, and independent doctor availability.

## Project structure
- `client/src/App.tsx` — patient/receptionist UI and interaction state.
- `client/src/clinic/appointmentService.ts` — appointment business rules.
- `client/src/clinic/appointmentStorage.ts` — localStorage adapter and data types.
- `server/appointmentService.test.ts` — service behavior tests under the repository’s configured Vitest path.
- `client/public/manus-routes.json` — the single `/` route.
- `shared/brand.config.ts` — updated Clinic Appointment Website metadata while preserving theme values and hero photo.

## Design
- **Design Movement**: Dieter Rams / Braun functionalism — “less but better.”
- **Core Principles**: controls have clear jobs, cards feel like physical keys, one signal orange, and status is visible through small lights.
- **Color Philosophy**: warm white and light gray make the student demo calm and readable; graphite provides strong contrast; orange marks selection and action; green marks confirmed appointments.
- **Layout Paradigm**: a photo-led first screen with a large headline, then a two-column booking surface on desktop that stacks on mobile.
- **Signature Elements**: light cards with soft shadows, orange selection dots, dark next-opening readout, orange “Take…”/booking key, and gray “Other times” key.
- **Interaction Philosophy**: quick booking and alternate times are always visible; disabled times communicate both past and booked slots; cancellation preserves history and releases the slot.
- **Animation**: short mechanical transitions from the existing design system; respect reduced-motion preferences.
- **Typography System**: existing Manrope headlines and Inter body text, with tabular figures for appointment numbers and times.
- **Brand Essence**: a clear, student-friendly clinic booking demo that makes availability and status easy to understand. Personality: simple, precise, calm.
- **Brand Voice**: short and plain: “Choose a doctor.” / “Book appointment.”
- **Signature Brand Color**: signal orange `#E8641B`.
