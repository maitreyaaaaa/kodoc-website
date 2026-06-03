import { useClinicData } from "../../store/ClinicDataContext";
import { StatusBadge } from "../shared/StatusBadge";

export function QueuePanel() {
  const { queueTokens, getAppointmentById, getDoctorName, getPatientCode, getPatientName } = useClinicData();

  return (
    <section className="rounded-lg border border-clinic-line bg-white shadow-sm">
      <div className="border-b border-clinic-line px-4 py-3">
        <h2 className="text-base font-semibold text-clinic-ink">Today's Queue</h2>
        <p className="text-sm text-clinic-muted">Current and waiting tokens across all doctors.</p>
      </div>
      <div className="divide-y divide-clinic-line">
        {queueTokens.map((token) => {
          const appointment = getAppointmentById(token.appointmentId);
          if (!appointment) return null;

          return (
            <article key={token.appointmentId} className="grid gap-3 px-4 py-3 sm:grid-cols-[80px_1fr_auto] sm:items-center">
              <div>
                <p className="text-xs text-clinic-muted">Token</p>
                <p className="text-2xl font-semibold tabular-nums text-clinic-ink">#{token.token}</p>
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-clinic-ink">{getPatientName(appointment.patientId)}</p>
                <p className="mt-1 text-xs text-clinic-muted">
                  {getPatientCode(appointment.patientId)} · {getDoctorName(appointment.doctorId)} · {appointment.time}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                <StatusBadge status={appointment.status} />
                <span className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600">
                  {token.patientsAhead} ahead
                </span>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
