import { sourceLabel } from "../../lib/status";
import { useClinicData } from "../../store/ClinicDataContext";
import { StatusBadge } from "../shared/StatusBadge";

export function AppointmentTable() {
  const { appointments, getDoctorName, getPatientName } = useClinicData();

  return (
    <section className="rounded-lg border border-clinic-line bg-white shadow-sm">
      <div className="border-b border-clinic-line px-4 py-3">
        <h2 className="text-base font-semibold text-clinic-ink">Upcoming Appointments</h2>
        <p className="text-sm text-clinic-muted">All channels land in one operating list.</p>
      </div>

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
            </tr>
          </thead>
          <tbody className="divide-y divide-clinic-line">
            {appointments.map((appointment) => (
              <tr key={appointment.id} className="align-middle">
                <td className="whitespace-nowrap px-4 py-3 tabular-nums text-clinic-ink">{appointment.time}</td>
                <td className="whitespace-nowrap px-4 py-3 tabular-nums text-clinic-ink">#{appointment.token}</td>
                <td className="whitespace-nowrap px-4 py-3 font-medium text-clinic-ink">{getPatientName(appointment.patientId)}</td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-600">{getDoctorName(appointment.doctorId)}</td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-600">{sourceLabel[appointment.source]}</td>
                <td className="whitespace-nowrap px-4 py-3">
                  <StatusBadge status={appointment.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
