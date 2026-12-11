import { beforeEach, describe, expect, it } from "vitest";
import { createAppointmentService } from "../client/src/clinic/appointmentService";
import type { Appointment, AppointmentStoragePort, Patient } from "../client/src/clinic/appointmentStorage";

function memoryStorage(): AppointmentStoragePort {
  let patients: Patient[] = [];
  let appointments: Appointment[] = [];
  return {
    getPatients: () => structuredClone(patients),
    savePatients: value => {
      patients = structuredClone(value);
    },
    getAppointments: () => structuredClone(appointments),
    saveAppointments: value => {
      appointments = structuredClone(value);
    },
  };
}

describe("clinic appointment service", () => {
  let storage: AppointmentStoragePort;
  let service: ReturnType<typeof createAppointmentService>;

  beforeEach(() => {
    storage = memoryStorage();
    service = createAppointmentService(storage);
  });

  it("books a valid appointment with number 101", () => {
    const result = service.book({ name: "Mona Student", phone: "01012345678", doctorId: 1, date: "2099-05-20", time: "09:00" });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.appointmentId).toBe(101);
      expect(result.value.status).toBe("Confirmed");
      expect(result.value.doctor.name).toBe("Dr. Mona");
    }
  });

  it("rejects empty or invalid fields", () => {
    const result = service.book({ name: "A", phone: "123", doctorId: 1, date: "2099-05-20", time: "09:00" });
    expect(result).toEqual({ ok: false, message: "Name must have at least 3 characters.", field: "name" });

    const phoneResult = service.book({ name: "A Student", phone: "01123", doctorId: 1, date: "2099-05-20", time: "09:00" });
    expect(phoneResult).toEqual({ ok: false, message: "Phone must be 11 digits and start with 01.", field: "phone" });
  });

  it("blocks the same doctor at the same time twice", () => {
    const first = service.book({ name: "Mona Student", phone: "01012345678", doctorId: 1, date: "2099-05-20", time: "10:00" });
    expect(first.ok).toBe(true);
    const second = service.book({ name: "Omar Student", phone: "01087654321", doctorId: 1, date: "2099-05-20", time: "10:00" });
    expect(second).toEqual({ ok: false, message: "This time is unavailable. Choose a new time.", field: "availability" });
  });

  it("keeps a cancelled appointment and allows the slot to be booked again", () => {
    const first = service.book({ name: "Mona Student", phone: "01012345678", doctorId: 1, date: "2099-05-20", time: "11:00" });
    expect(first.ok).toBe(true);
    if (!first.ok) return;

    expect(service.cancel(first.value.appointmentId)).toEqual({ ok: true, value: true });
    expect(service.listAllAppointments()[0].status).toBe("Cancelled");

    const second = service.book({ name: "Omar Student", phone: "01087654321", doctorId: 1, date: "2099-05-20", time: "11:00" });
    expect(second.ok).toBe(true);
    if (second.ok) expect(second.value.appointmentId).toBe(102);
  });

  it("keeps doctors independent for availability", () => {
    const first = service.book({ name: "Mona Student", phone: "01012345678", doctorId: 1, date: "2099-05-20", time: "13:00" });
    expect(first.ok).toBe(true);
    const second = service.book({ name: "Omar Student", phone: "01087654321", doctorId: 2, date: "2099-05-20", time: "13:00" });
    expect(second.ok).toBe(true);
  });
});
