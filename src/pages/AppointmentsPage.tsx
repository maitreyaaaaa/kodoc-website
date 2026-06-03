import { useMemo, useState } from "react";
import { CalendarPlus, Filter } from "lucide-react";
import { sourceLabel, appointmentStatusLabel } from "../lib/status";
import { useClinicData } from "../store/ClinicDataContext";
import type { AppointmentStatus } from "../types/clinic";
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
  const { appointments, doctors, getDoctorName, getPatientCode, getPatientName, updateAppointmentStatus } =
    useClinicData();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | AppointmentStatus>("all");
  const [doctorId, setDoctorId] = useState("all");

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
          <button
            type="button"
            disabled
            className="inline-flex min-h-10 items-center gap-2 rounded-md bg-clinic-teal px-4 text-sm font-semibold text-white opacity-70"
          >
            <CalendarPlus className="size-4" aria-hidden="true" />
            New appointment flow next
          </button>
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
