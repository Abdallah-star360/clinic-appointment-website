export type AppointmentStatus = "Confirmed" | "Cancelled";

export type Patient = {
  patientId: number;
  name: string;
  phone: string;
};

export type Doctor = {
  doctorId: number;
  name: string;
  specialty: string;
};

export type Appointment = {
  appointmentId: number;
  date: string;
  time: string;
  status: AppointmentStatus;
  patientId: number;
  doctorId: number;
};

export type AppointmentStoragePort = {
  getPatients: () => Patient[];
  savePatients: (patients: Patient[]) => void;
  getAppointments: () => Appointment[];
  saveAppointments: (appointments: Appointment[]) => void;
};

const PATIENTS_KEY = "clinic-appointment-patients";
const APPOINTMENTS_KEY = "clinic-appointment-appointments";

function readJson<T>(key: string, fallback: T): T {
  // Appointment Storage: read JSON safely from localStorage.
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  // Appointment Storage: write JSON to localStorage.
  window.localStorage.setItem(key, JSON.stringify(value));
}

export const browserAppointmentStorage: AppointmentStoragePort = {
  getPatients: () => readJson<Patient[]>(PATIENTS_KEY, []),
  savePatients: patients => writeJson(PATIENTS_KEY, patients),
  getAppointments: () => readJson<Appointment[]>(APPOINTMENTS_KEY, []),
  saveAppointments: appointments => writeJson(APPOINTMENTS_KEY, appointments),
};
