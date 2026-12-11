import {
  type Appointment,
  type AppointmentStoragePort,
  type Doctor,
  type Patient,
  type AppointmentStatus,
} from "./appointmentStorage";

export const doctors: Doctor[] = [
  { doctorId: 1, name: "Dr. Mona", specialty: "Dentistry" },
  { doctorId: 2, name: "Dr. Omar", specialty: "Pediatrics" },
  { doctorId: 3, name: "Dr. Hala", specialty: "Dermatology" },
  { doctorId: 4, name: "Dr. Reyes", specialty: "Family medicine" },
];

export const timeSlots = [
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "13:00",
  "13:30",
  "14:00",
  "14:30",
  "15:00",
  "15:30",
  "16:00",
];

export type BookingInput = {
  name: string;
  phone: string;
  doctorId: number;
  date: string;
  time: string;
};

export type ServiceResult<T> =
  | { ok: true; value: T }
  | { ok: false; message: string; field?: "name" | "phone" | "date" | "time" | "availability" };

export type AppointmentView = Appointment & {
  patient: Patient;
  doctor: Doctor;
};

function dateTime(date: string, time: string): Date {
  // Appointment Service: turn a local date and time into a comparable value.
  return new Date(`${date}T${time}:00`);
}

function sameDay(date: string, now = new Date()): boolean {
  // Appointment Service: compare a date with today in the browser's local time.
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return date === formatDate(today);
}

export function formatDate(value: Date): string {
  // Appointment Service: format a date for the HTML date input.
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, "0");
  const day = String(value.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function readableDate(date: string): string {
  // Appointment Service: format dates for short, clear UI text.
  return new Intl.DateTimeFormat("en-US", { weekday: "long", month: "short", day: "numeric" }).format(
    dateTime(date, "12:00"),
  );
}

export function readableTime(time: string): string {
  // Appointment Service: format 24-hour slots as simple English time.
  return new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" }).format(dateTime("2020-01-01", time));
}

export function createAppointmentService(storage: AppointmentStoragePort) {
  const getAllAppointments = () => storage.getAppointments();

  const doctorFor = (doctorId: number) => doctors.find(doctor => doctor.doctorId === doctorId);

  const patientFor = (patientId: number) => storage.getPatients().find(patient => patient.patientId === patientId);

  const toView = (appointment: Appointment): AppointmentView | null => {
    const patient = patientFor(appointment.patientId);
    const doctor = doctorFor(appointment.doctorId);
    return patient && doctor ? { ...appointment, patient, doctor } : null;
  };

  return {
    // Appointment Service: validate the patient and appointment fields.
    validateBooking(input: BookingInput): ServiceResult<true> {
      if (input.name.trim().length < 3) {
        return { ok: false, message: "Name must have at least 3 characters.", field: "name" };
      }
      if (!/^01\d{9}$/.test(input.phone)) {
        return { ok: false, message: "Phone must be 11 digits and start with 01.", field: "phone" };
      }
      if (!input.date) {
        return { ok: false, message: "Choose a date.", field: "date" };
      }
      if (!input.time) {
        return { ok: false, message: "Choose a time.", field: "time" };
      }
      if (dateTime(input.date, input.time).getTime() <= Date.now()) {
        return { ok: false, message: "Choose a date and time in the future.", field: "date" };
      }
      return { ok: true, value: true };
    },

    // Check appointment availability: cancelled appointments do not block a slot.
    isAvailable(doctorId: number, date: string, time: string): boolean {
      return !getAllAppointments().some(
        appointment =>
          appointment.doctorId === doctorId &&
          appointment.date === date &&
          appointment.time === time &&
          appointment.status === "Confirmed",
      );
    },

    // Appointment Service: find the first open future slot for a doctor.
    findNextOpening(doctorId: number, from = new Date()): { date: string; time: string } {
      for (let offset = 0; offset < 31; offset += 1) {
        const candidate = new Date(from.getFullYear(), from.getMonth(), from.getDate() + offset);
        const date = formatDate(candidate);
        for (const time of timeSlots) {
          if (dateTime(date, time) > from && this.isAvailable(doctorId, date, time)) {
            return { date, time };
          }
        }
      }
      return { date: formatDate(from), time: timeSlots[0] };
    },

    // Appointment Service: return a patient's appointments by phone number.
    listPatientAppointments(phone: string): AppointmentView[] {
      return getAllAppointments()
        .filter(appointment => patientFor(appointment.patientId)?.phone === phone)
        .map(toView)
        .filter((appointment): appointment is AppointmentView => Boolean(appointment))
        .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
    },

    // Appointment Service: return every appointment for the receptionist.
    listAllAppointments(): AppointmentView[] {
      return getAllAppointments()
        .map(toView)
        .filter((appointment): appointment is AppointmentView => Boolean(appointment))
        .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
    },

    // Appointment Service: create or reuse a patient record, then save an appointment.
    book(input: BookingInput): ServiceResult<AppointmentView> {
      const valid = this.validateBooking(input);
      if (!valid.ok) return valid;
      if (!this.isAvailable(input.doctorId, input.date, input.time)) {
        return { ok: false, message: "This time is unavailable. Choose a new time.", field: "availability" };
      }

      const patients = storage.getPatients();
      const existing = patients.find(patient => patient.phone === input.phone);
      const patient: Patient = existing ?? {
        patientId: patients.reduce((highest, item) => Math.max(highest, item.patientId), 0) + 1,
        name: input.name.trim(),
        phone: input.phone,
      };
      if (existing) {
        existing.name = input.name.trim();
      } else {
        patients.push(patient);
      }
      storage.savePatients(patients);

      const appointments = getAllAppointments();
      const appointment: Appointment = {
        appointmentId: appointments.reduce((highest, item) => Math.max(highest, item.appointmentId), 100) + 1,
        date: input.date,
        time: input.time,
        status: "Confirmed" as AppointmentStatus,
        patientId: patient.patientId,
        doctorId: input.doctorId,
      };
      appointments.push(appointment);
      storage.saveAppointments(appointments);
      const view = toView(appointment);
      return view ? { ok: true, value: view } : { ok: false, message: "Could not save the appointment." };
    },

    // Appointment Service: cancel without deleting history, so the slot becomes free.
    cancel(appointmentId: number): ServiceResult<true> {
      const appointments = getAllAppointments();
      const appointment = appointments.find(item => item.appointmentId === appointmentId);
      if (!appointment) return { ok: false, message: "Appointment was not found." };
      appointment.status = "Cancelled";
      storage.saveAppointments(appointments);
      return { ok: true, value: true };
    },

    // Appointment Service: disable past slots and confirmed slots in the UI.
    isSlotDisabled(date: string, time: string, doctorId: number): boolean {
      const isPast = dateTime(date, time).getTime() <= Date.now();
      return isPast || !this.isAvailable(doctorId, date, time);
    },

    // Appointment Service: expose simple date helpers for UI controls.
    today: formatDate(new Date()),
    minDate: formatDate(new Date()),
    maxDate: formatDate(new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate() + 30)),
    sameDay,
  };
}
