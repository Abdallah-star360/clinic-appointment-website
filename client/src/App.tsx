import { useMemo, useState } from "react";
import { Dot, Key } from "./components/braun";
import {
  createAppointmentService,
  doctors,
  readableDate,
  readableTime,
  timeSlots,
  type AppointmentView,
  type BookingInput,
} from "./clinic/appointmentService";
import { browserAppointmentStorage } from "./clinic/appointmentStorage";

const HERO_IMAGE = "/manus-storage/public/async-images/2p3ZiiOUxb6cOsbWKweY6y/image-1.webp";

type Notice = { tone: "error" | "success"; text: string };

function App() {
  // Website UI: keep browser state separate from appointment storage and service logic.
  const service = useMemo(() => createAppointmentService(browserAppointmentStorage), []);
  const [tab, setTab] = useState<"patient" | "receptionist">("patient");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [doctorId, setDoctorId] = useState(doctors[0].doctorId);
  const [date, setDate] = useState(service.today);
  const [time, setTime] = useState("");
  const [showOtherTimes, setShowOtherTimes] = useState(false);
  const [message, setMessage] = useState<Notice | null>(null);
  const [confirmation, setConfirmation] = useState<AppointmentView | null>(null);
  const [, refresh] = useState(0);

  const selectedDoctor = doctors.find(doctor => doctor.doctorId === doctorId) ?? doctors[0];
  const nextOpening = service.findNextOpening(doctorId);
  const patientAppointments = service.listPatientAppointments(phone);
  const allAppointments = service.listAllAppointments();

  const updateStorageView = () => refresh(value => value + 1);

  const submitBooking = (bookingDate: string, bookingTime: string) => {
    // Website UI: send the booking to the Appointment Service.
    const input: BookingInput = { name, phone, doctorId, date: bookingDate, time: bookingTime };
    const result = service.book(input);
    if (!result.ok) {
      setConfirmation(null);
      setMessage({ tone: "error", text: result.message });
      if (result.field === "availability") setShowOtherTimes(true);
      return;
    }
    setConfirmation(result.value);
    setMessage({ tone: "success", text: "Appointment booked." });
    setDate(result.value.date);
    setTime(result.value.time);
    setShowOtherTimes(false);
    updateStorageView();
  };

  const handleCancel = (appointmentId: number) => {
    // Website UI: ask the Appointment Service to keep the record and mark it cancelled.
    const result = service.cancel(appointmentId);
    setMessage(result.ok ? { tone: "success", text: "Appointment cancelled." } : { tone: "error", text: result.message });
    setConfirmation(null);
    updateStorageView();
  };

  const chooseDoctor = (nextDoctorId: number) => {
    // Website UI: change the doctor and reset the chosen slot.
    setDoctorId(nextDoctorId);
    setTime("");
    setConfirmation(null);
    setMessage(null);
  };

  const toggleOtherTimes = () => {
    // Website UI: reveal the date picker and available time slots.
    setShowOtherTimes(value => !value);
    setMessage(null);
  };

  return (
    <div className="min-h-screen bg-paper text-graphite">
      <header className="wrap pt-5 md:pt-8">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <span className="dot dot-lg" data-tone="signal" aria-hidden />
            <div>
              <p className="font-headline text-[20px] font-bold tracking-[-0.025em]">clinic appointment</p>
              <p className="text-[14px] text-ink-3">Educational booking demo</p>
            </div>
          </div>
          <div className="panel-grey inline-flex w-full gap-1.5 p-1.5 md:w-auto" role="tablist" aria-label="Choose a user type">
            <button
              type="button"
              role="tab"
              aria-selected={tab === "patient"}
              className={`min-h-[50px] flex-1 gap-2.5 rounded-[13px] px-5 font-medium transition-all md:min-w-[140px] ${tab === "patient" ? "key" : "text-graphite/70 hover:text-graphite"}`}
              onClick={() => setTab("patient")}
            >
              <Dot tone={tab === "patient" ? "signal" : "off"} />
              Patient
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "receptionist"}
              className={`min-h-[50px] flex-1 gap-2.5 rounded-[13px] px-5 font-medium transition-all md:min-w-[140px] ${tab === "receptionist" ? "key" : "text-graphite/70 hover:text-graphite"}`}
              onClick={() => setTab("receptionist")}
            >
              <Dot tone={tab === "receptionist" ? "go" : "off"} />
              Receptionist
            </button>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden pb-12 pt-10 md:pb-16 md:pt-12">
        <div className="wrap">
          <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)] lg:gap-14">
            <div className="max-w-[650px]">
              <p className="text-[15px] font-semibold uppercase tracking-[0.14em] text-ink-3">Clinic appointment</p>
              <h1 className="mt-3 font-headline text-[56px] font-bold leading-[0.96] tracking-[-0.05em] md:text-[92px]">
                Book a clinic visit
              </h1>
              <p className="mt-5 max-w-[34ch] text-[19px] leading-[1.4] text-ink-2 md:text-[23px]">
                Choose a doctor, pick a time, and get your appointment number.
              </p>
            </div>
            <div className="panel overflow-hidden rounded-[28px] p-2.5 md:p-3">
              <img src={HERO_IMAGE} alt="Bright clinic consultation room" className="h-[250px] w-full rounded-[22px] object-cover md:h-[330px] lg:h-[400px]" />
            </div>
          </div>
        </div>
      </section>

      <main className="wrap pb-12 md:pb-24">
        {tab === "patient" ? (
          <PatientView
            name={name}
            phone={phone}
            doctorId={doctorId}
            date={date}
            time={time}
            showOtherTimes={showOtherTimes}
            selectedDoctor={selectedDoctor}
            nextOpening={nextOpening}
            patientAppointments={patientAppointments}
            message={message}
            confirmation={confirmation}
            service={service}
            onNameChange={value => {
              setName(value);
              setMessage(null);
            }}
            onPhoneChange={value => {
              setPhone(value.replace(/\D/g, "").slice(0, 11));
              setMessage(null);
            }}
            onDoctorChange={chooseDoctor}
            onDateChange={value => {
              setDate(value);
              setTime("");
              setMessage(null);
            }}
            onTimeChange={value => {
              setTime(value);
              setMessage(null);
            }}
            onToggleOtherTimes={toggleOtherTimes}
            onQuickBook={() => submitBooking(nextOpening.date, nextOpening.time)}
            onConfirmOtherTimes={() => submitBooking(date, time)}
            onCancel={handleCancel}
          />
        ) : (
          <ReceptionistView appointments={allAppointments} onCancel={handleCancel} />
        )}
      </main>

      <footer className="border-t hair py-7">
        <div className="wrap flex flex-col gap-2 text-[14px] text-ink-3 md:flex-row md:items-center md:justify-between">
          <span>Educational demo project - do not enter real patient data</span>
          <span>Clinic Appointment Website · No login</span>
        </div>
      </footer>
    </div>
  );
}

type PatientViewProps = {
  name: string;
  phone: string;
  doctorId: number;
  date: string;
  time: string;
  showOtherTimes: boolean;
  selectedDoctor: (typeof doctors)[number];
  nextOpening: { date: string; time: string };
  patientAppointments: AppointmentView[];
  message: Notice | null;
  confirmation: AppointmentView | null;
  service: ReturnType<typeof createAppointmentService>;
  onNameChange: (value: string) => void;
  onPhoneChange: (value: string) => void;
  onDoctorChange: (doctorId: number) => void;
  onDateChange: (value: string) => void;
  onTimeChange: (value: string) => void;
  onToggleOtherTimes: () => void;
  onQuickBook: () => void;
  onConfirmOtherTimes: () => void;
  onCancel: (appointmentId: number) => void;
};

function PatientView(props: PatientViewProps) {
  // Website UI: present the patient booking card and the patient's appointment list.
  const {
    name,
    phone,
    doctorId,
    date,
    time,
    showOtherTimes,
    selectedDoctor,
    nextOpening,
    patientAppointments,
    message,
    confirmation,
    service,
    onNameChange,
    onPhoneChange,
    onDoctorChange,
    onDateChange,
    onTimeChange,
    onToggleOtherTimes,
    onQuickBook,
    onConfirmOtherTimes,
    onCancel,
  } = props;

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-14">
      <div className="space-y-8">
        <section aria-labelledby="patient-booking-title">
          <div className="mb-4 flex items-end justify-between gap-4">
            <div>
              <p className="text-[15px] font-semibold uppercase tracking-[0.12em] text-ink-3">Patient</p>
              <h2 id="patient-booking-title" className="mt-1 font-headline text-[34px] font-bold leading-tight tracking-[-0.04em] md:text-[44px]">
                Make an appointment
              </h2>
            </div>
            <Dot tone="signal" large />
          </div>

          <div className="panel p-4 md:p-5">
            <div className="grid gap-3 md:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-[15px] font-medium">Name</span>
                <input className="field" value={name} onChange={event => onNameChange(event.target.value)} placeholder="Your name" autoComplete="name" />
              </label>
              <label className="block">
                <span className="mb-2 block text-[15px] font-medium">Phone</span>
                <input className="field tnum" value={phone} onChange={event => onPhoneChange(event.target.value)} placeholder="01xxxxxxxxx" inputMode="numeric" autoComplete="tel" />
              </label>
            </div>

            <div className="mt-5">
              <p className="mb-3 text-[15px] font-medium">Choose a doctor</p>
              <div className="grid grid-cols-2 gap-2.5" role="radiogroup" aria-label="Choose a doctor">
                {doctors.map(doctor => (
                  <button
                    type="button"
                    role="radio"
                    aria-checked={doctor.doctorId === doctorId}
                    key={doctor.doctorId}
                    className="key min-h-[84px] items-start justify-between gap-2 px-4 py-3 text-left"
                    data-on={doctor.doctorId === doctorId ? "true" : undefined}
                    onClick={() => onDoctorChange(doctor.doctorId)}
                  >
                    <span>
                      <span className="block text-[17px] font-semibold leading-tight">{doctor.name}</span>
                      <span className="mt-1 block text-[14px] text-ink-3">{doctor.specialty}</span>
                    </span>
                    <Dot tone={doctor.doctorId === doctorId ? "signal" : "off"} className="mt-1" />
                  </button>
                ))}
              </div>
            </div>

            <section className="device mt-4 w-full p-3 md:p-4" aria-labelledby="next-opening-title">
              <div className="readout w-full px-4 py-4 md:px-6 md:py-5">
                <div className="flex items-center justify-between gap-3 text-[14px] md:text-[17px]">
                  <span id="next-opening-title" className="readout-label whitespace-nowrap">Next opening</span>
                  <span className="readout-label whitespace-nowrap text-right">{selectedDoctor.name} · {selectedDoctor.specialty}</span>
                </div>
                <div className="mt-5 flex flex-col font-headline tnum">
                  <span className="whitespace-nowrap text-[27px] font-semibold leading-tight md:text-[32px]">{readableDate(nextOpening.date)}</span>
                  <span className="whitespace-nowrap text-[52px] font-semibold leading-none tracking-[-0.04em] md:text-[70px]">{readableTime(nextOpening.time)}</span>
                </div>
              </div>
            </section>

            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              <Key tone="signal" type="button" onClick={onQuickBook} className="min-h-[62px] whitespace-nowrap text-[16px] font-semibold md:text-[17px]">
                Take {readableDate(nextOpening.date).split(",")[0]} {readableTime(nextOpening.time)}
              </Key>
              <Key type="button" tone="grey" onClick={onToggleOtherTimes} className="min-h-[62px] whitespace-nowrap text-[17px]">
                Other times
              </Key>
            </div>

            {showOtherTimes && (
              <div className="panel-flat mt-4 p-4 md:p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                  <label className="block flex-1">
                    <span className="mb-2 block text-[15px] font-medium">Choose a date</span>
                    <input className="field" type="date" min={service.minDate} max={service.maxDate} value={date} onChange={event => onDateChange(event.target.value)} />
                  </label>
                  <p className="max-w-[24ch] text-[14px] text-ink-3">Booked and past times are disabled.</p>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {timeSlots.map(slot => {
                    const disabled = service.isSlotDisabled(date, slot, doctorId);
                    return (
                      <button
                        type="button"
                        key={slot}
                        disabled={disabled}
                        className="key min-h-[52px] px-3 text-[15px] tnum"
                        data-on={slot === time ? "true" : undefined}
                        aria-pressed={slot === time}
                        onClick={() => onTimeChange(slot)}
                      >
                        {readableTime(slot)}
                      </button>
                    );
                  })}
                </div>
                <Key
                  tone="signal"
                  type="button"
                  disabled={!time || service.isSlotDisabled(date, time, doctorId)}
                  onClick={onConfirmOtherTimes}
                  className="mt-4 min-h-[58px] w-full text-[17px] font-semibold"
                >
                  {time ? `Confirm ${readableDate(date).split(",")[0]} ${readableTime(time)}` : "Confirm a time"}
                </Key>
              </div>
            )}

            {message && (
              <div className={`mt-4 flex items-start gap-3 rounded-[14px] px-4 py-3 text-[15px] ${message.tone === "error" ? "bg-[#f8e6dc] text-[#8e3514]" : "bg-[#e2f0e5] text-[#286d3e]"}`} role="status">
                <Dot tone={message.tone === "error" ? "signal" : "go"} className="mt-1" />
                <span>{message.text}</span>
              </div>
            )}
          </div>
        </section>
      </div>

      <div className="space-y-8">
        {confirmation && (
          <section className="panel-flat step-in p-5 md:p-7" aria-live="polite">
            <div className="flex items-start gap-3">
              <Dot tone="go" large className="mt-1" />
              <div>
                <p className="text-[15px] font-semibold uppercase tracking-[0.12em] text-ink-3">Confirmed</p>
                <h2 className="mt-1 font-headline text-[32px] font-bold tracking-[-0.04em]">Appointment booked</h2>
              </div>
            </div>
            <div className="readout mt-5 grid gap-3 p-5 text-[17px] md:grid-cols-2">
              <Info label="Appointment number" value={`#${confirmation.appointmentId}`} />
              <Info label="Doctor" value={`${confirmation.doctor.name} · ${confirmation.doctor.specialty}`} />
              <Info label="Date" value={readableDate(confirmation.date)} />
              <Info label="Time" value={readableTime(confirmation.time)} />
            </div>
          </section>
        )}

        <section aria-labelledby="my-appointments-title">
          <div className="mb-4 flex items-end justify-between gap-4">
            <div>
              <p className="text-[15px] font-semibold uppercase tracking-[0.12em] text-ink-3">Patient</p>
              <h2 id="my-appointments-title" className="mt-1 font-headline text-[34px] font-bold leading-tight tracking-[-0.04em] md:text-[44px]">
                My appointments
              </h2>
            </div>
            <Dot tone={patientAppointments.length ? "go" : "off"} large />
          </div>
          <div className="panel-flat overflow-hidden">
            {patientAppointments.length ? (
              patientAppointments.map((appointment, index) => (
                <AppointmentRow key={appointment.appointmentId} appointment={appointment} index={index} onCancel={onCancel} />
              ))
            ) : (
              <div className="p-5 text-[17px] text-ink-2 md:p-7">Enter your phone number to see your appointments.</div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

function ReceptionistView({ appointments, onCancel }: { appointments: AppointmentView[]; onCancel: (appointmentId: number) => void }) {
  // Website UI: show the receptionist every appointment without adding login.
  return (
    <section aria-labelledby="receptionist-title">
      <div className="mb-5 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-[15px] font-semibold uppercase tracking-[0.12em] text-ink-3">Receptionist</p>
          <h2 id="receptionist-title" className="mt-1 font-headline text-[42px] font-bold leading-tight tracking-[-0.04em] md:text-[58px]">All appointments</h2>
        </div>
        <div className="flex items-center gap-2 text-[16px] text-ink-2"><Dot tone={appointments.length ? "go" : "off"} />{appointments.length} total</div>
      </div>
      <div className="panel-flat overflow-hidden">
        {appointments.length ? (
          appointments.map((appointment, index) => (
            <AppointmentRow key={appointment.appointmentId} appointment={appointment} index={index} onCancel={onCancel} showPatient />
          ))
        ) : (
          <div className="p-7 text-[17px] text-ink-2">No appointments yet.</div>
        )}
      </div>
    </section>
  );
}

function AppointmentRow({ appointment, index, onCancel, showPatient = false }: { appointment: AppointmentView; index: number; onCancel: (appointmentId: number) => void; showPatient?: boolean }) {
  // Website UI: render one appointment and its cancel action.
  const cancelled = appointment.status === "Cancelled";
  return (
    <div className={`grid gap-4 px-5 py-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] md:items-center md:px-7 ${index > 0 ? "border-t hair" : ""}`}>
      <div>
        <div className="flex items-center gap-2">
          <Dot tone={cancelled ? "off" : "go"} />
          <span className={`font-headline text-[20px] font-semibold ${cancelled ? "text-ink-3 line-through" : ""}`}>#{appointment.appointmentId} · {appointment.status}</span>
        </div>
        <div className="mt-1 text-[16px] text-ink-2">{readableDate(appointment.date)} · {readableTime(appointment.time)}</div>
      </div>
      <div>
        <div className="text-[18px] font-semibold">{appointment.doctor.name}</div>
        <div className="text-[16px] text-ink-2">{appointment.doctor.specialty}{showPatient ? ` · ${appointment.patient.name}` : ""}</div>
      </div>
      {!cancelled && (
        <button type="button" className="key key-grey min-h-[50px] px-5 text-[16px]" onClick={() => onCancel(appointment.appointmentId)}>
          Cancel
        </button>
      )}
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  // Website UI: keep confirmation details short and readable.
  return (
    <div>
      <div className="readout-label text-[14px]">{label}</div>
      <div className="mt-1 font-semibold">{value}</div>
    </div>
  );
}

export default App;
