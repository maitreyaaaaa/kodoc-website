import { useMemo, useState } from "react";
import { CalendarPlus, Filter } from "lucide-react";
import { sourceLabel, appointmentStatusLabel } from "../lib/status";
import { useClinicData } from "../store/ClinicDataContext";
import type { AppointmentSource, AppointmentStatus } from "../types/clinic";
import { StatusBadge } from "../components/shared/StatusBadge";

const statusOptions: Array<"all" | AppointmentStatus> = [
  "all",
  "scheduled",
  "confirmed",
  "arrived",
  "in_consultation",
  "completed",
  "no_show",
  "cancelled",
];

export function AppointmentsPage() {
  const {
    appointments,
    doctors,
    patients,
    services,
    addAppointment,
    getDoctorName,
    getPatientCode,
    getPatientName,
    updateAppointmentStatus,
  } =
    useClinicData();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | AppointmentStatus>("all");
  const [doctorId, setDoctorId] = useState("all");
  const [formMessage, setFormMessage] = useState("");
  const [form, setForm] = useState({
    patientId: patients[0]?.id ?? "",
    doctorId: doctors[0]?.id ?? "",
    serviceId: services[0]?.id ?? "",
    time: "11:15 AM",
    source: "dashboard" as AppointmentSource,
    status: "confirmed" as AppointmentStatus,
  });

  const filteredAppointments = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return appointments.filter((appointment) => {
      const patientName = getPatientName(appointment.patientId).toLowerCase();
      const patientCode = getPatientCode(appointment.patientId).toLowerCase();
      const matchesQuery =
        normalizedQuery.length === 0 ||
        patientName.includes(normalizedQuery) ||
        patientCode.includes(normalizedQuery) ||
        String(appointment.token).includes(normalizedQuery);
      const matchesStatus = status === "all" || appointment.status === status;
      const matchesDoctor = doctorId === "all" || appointment.doctorId === doctorId;

      return matchesQuery && matchesStatus && matchesDoctor;
    });
  }, [appointments, doctorId, getPatientCode, getPatientName, query, status]);

  const availableServices = services.filter(
    (service) => service.isActive && service.assignedDoctorIds.includes(form.doctorId),
  );

  function handleCreateAppointment() {
    const validService = services.find(
      (service) =>
        service.id === form.serviceId && service.isActive && service.assignedDoctorIds.includes(form.doctorId),
    );

    if (!form.patientId || !form.doctorId || !validService || !form.time.trim()) {
      setFormMessage("Choose a patient, doctor, assigned service, and time.");
      return;
    }

    const appointment = addAppointment(form);
    setFormMessage(`Token #${appointment.token} booked for ${getPatientName(appointment.patientId)}.`);
    setForm((current) => ({ ...current, time: "11:30 AM" }));
  }

  return (
    <section className="space-y-5">
      <div className="rounded-lg border border-clinic-line bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase text-clinic-teal">Daily operations</p>
            <h1 className="mt-2 text-2xl font-semibold text-clinic-ink text-balance">Appointments</h1>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-clinic-muted text-pretty">
              Search, filter, and update appointment states from one list. This is still mocked, but the actions use the
              same shared clinic state as the dashboard.
            </p>
          </div>
          <a
            href="#new-appointment"
            className="inline-flex min-h-10 items-center gap-2 rounded-md bg-clinic-teal px-4 text-sm font-semibold text-white"
          >
            <CalendarPlus className="size-4" aria-hidden="true" />
            New appointment
          </a>
        </div>

        <div className="mt-5 grid gap-3 lg:grid-cols-[minmax(0,1fr)_220px_220px]">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search patient, code, or token"
            className="min-h-10 rounded-md border border-clinic-line bg-slate-50 px-3 text-sm outline-none focus:border-clinic-teal"
            aria-label="Search appointments"
          />
          <label className="flex items-center gap-2 rounded-md border border-clinic-line bg-slate-50 px-3">
            <Filter className="size-4 text-slate-500" aria-hidden="true" />
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value as "all" | AppointmentStatus)}
              className="min-h-10 w-full bg-transparent text-sm outline-none"
              aria-label="Filter by appointment status"
            >
              {statusOptions.map((option) => (
                <option key={option} value={option}>
                  {option === "all" ? "All statuses" : appointmentStatusLabel[option]}
                </option>
              ))}
            </select>
          </label>
          <select
            value={doctorId}
            onChange={(event) => setDoctorId(event.target.value)}
            className="min-h-10 rounded-md border border-clinic-line bg-slate-50 px-3 text-sm outline-none focus:border-clinic-teal"
            aria-label="Filter by doctor"
          >
            <option value="all">All doctors</option>
            {doctors.map((doctor) => (
              <option key={doctor.id} value={doctor.id}>
                {doctor.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <section id="new-appointment" className="rounded-lg border border-clinic-line bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-base font-semibold text-clinic-ink">Book Appointment</h2>
            <p className="text-sm text-clinic-muted">Creates a token and adds the patient to the operating queue.</p>
          </div>
          {formMessage ? <p className="text-sm font-medium text-clinic-teal">{formMessage}</p> : null}
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-6">
          <select
            value={form.patientId}
            onChange={(event) => setForm((current) => ({ ...current, patientId: event.target.value }))}
            className="min-h-10 rounded-md border border-clinic-line bg-slate-50 px-3 text-sm outline-none focus:border-clinic-teal xl:col-span-2"
            aria-label="Select patient"
          >
            {patients.map((patient) => (
              <option key={patient.id} value={patient.id}>
                {patient.name} · {patient.code}
              </option>
            ))}
          </select>
          <select
            value={form.doctorId}
            onChange={(event) => {
              const nextDoctorId = event.target.value;
              const firstService = services.find((service) => service.assignedDoctorIds.includes(nextDoctorId));
              setForm((current) => ({
                ...current,
                doctorId: nextDoctorId,
                serviceId: firstService?.id ?? current.serviceId,
              }));
            }}
            className="min-h-10 rounded-md border border-clinic-line bg-slate-50 px-3 text-sm outline-none focus:border-clinic-teal"
            aria-label="Select doctor"
          >
            {doctors.map((doctor) => (
              <option key={doctor.id} value={doctor.id}>
                {doctor.name}
              </option>
            ))}
          </select>
          <select
            value={form.serviceId}
            onChange={(event) => setForm((current) => ({ ...current, serviceId: event.target.value }))}
            className="min-h-10 rounded-md border border-clinic-line bg-slate-50 px-3 text-sm outline-none focus:border-clinic-teal"
            aria-label="Select service"
          >
            {availableServices.length === 0 ? <option value="">No services assigned</option> : null}
            {availableServices.map((service) => (
                <option key={service.id} value={service.id}>
                  {service.name}
                </option>
              ))}
          </select>
          <input
            value={form.time}
            onChange={(event) => setForm((current) => ({ ...current, time: event.target.value }))}
            className="min-h-10 rounded-md border border-clinic-line bg-slate-50 px-3 text-sm outline-none focus:border-clinic-teal"
            placeholder="Time"
            aria-label="Appointment time"
          />
          <button
            type="button"
            onClick={handleCreateAppointment}
            className="inline-flex min-h-10 items-center justify-center rounded-md bg-clinic-teal px-4 text-sm font-semibold text-white"
          >
            Book token
          </button>
        </div>
      </section>

      <div className="overflow-hidden rounded-lg border border-clinic-line bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Time</th>
                <th className="px-4 py-3 font-semibold">Token</th>
                <th className="px-4 py-3 font-semibold">Patient</th>
                <th className="px-4 py-3 font-semibold">Doctor</th>
                <th className="px-4 py-3 font-semibold">Source</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Update</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-clinic-line">
              {filteredAppointments.map((appointment) => (
                <tr key={appointment.id}>
                  <td className="whitespace-nowrap px-4 py-3 tabular-nums">{appointment.time}</td>
                  <td className="whitespace-nowrap px-4 py-3 tabular-nums">#{appointment.token}</td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <p className="font-semibold text-clinic-ink">{getPatientName(appointment.patientId)}</p>
                    <p className="text-xs text-clinic-muted">{getPatientCode(appointment.patientId)}</p>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-600">{getDoctorName(appointment.doctorId)}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-600">{sourceLabel[appointment.source]}</td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <StatusBadge status={appointment.status} />
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <select
                      value={appointment.status}
                      onChange={(event) =>
                        updateAppointmentStatus(appointment.id, event.target.value as AppointmentStatus)
                      }
                      className="min-h-9 rounded-md border border-clinic-line bg-white px-2 text-xs outline-none focus:border-clinic-teal"
                      aria-label={`Update status for token ${appointment.token}`}
                    >
                      {statusOptions
                        .filter((option): option is AppointmentStatus => option !== "all")
                        .map((option) => (
                          <option key={option} value={option}>
                            {appointmentStatusLabel[option]}
                          </option>
                        ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredAppointments.length === 0 ? (
          <div className="p-8 text-center text-sm text-clinic-muted">No appointments match these filters.</div>
        ) : null}
      </div>
    </section>
  );
}
