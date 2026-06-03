import { Play, RotateCcw, UserCheck, XCircle } from "lucide-react";
import { useClinicData } from "../store/ClinicDataContext";
import { StatusBadge } from "../components/shared/StatusBadge";

export function QueuePage() {
  const {
    queueTokens,
    getAppointmentById,
    getDoctorName,
    getPatientCode,
    getPatientName,
    updateAppointmentStatus,
    updateQueueStatus,
  } = useClinicData();

  const activeTokens = queueTokens
    .map((token) => ({ token, appointment: getAppointmentById(token.appointmentId) }))
    .filter((item) => item.appointment);

  return (
    <section className="space-y-5">
      <div className="rounded-lg border border-clinic-line bg-white p-5 shadow-sm">
        <p className="text-xs font-semibold uppercase text-clinic-teal">Token system</p>
        <h1 className="mt-2 text-2xl font-semibold text-clinic-ink text-balance">Queue</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-clinic-muted text-pretty">
          Move patients through waiting, serving, completed, and no-show states. Serving a token automatically updates the
          appointment to in consultation.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {activeTokens.map(({ token, appointment }) => {
          if (!appointment) return null;

          return (
            <article key={token.appointmentId} className="rounded-lg border border-clinic-line bg-white p-4 shadow-sm">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-xs text-clinic-muted">Token</p>
                  <p className="text-4xl font-semibold tabular-nums text-clinic-ink">#{token.token}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">
                    Queue: {token.status}
                  </span>
                  <StatusBadge status={appointment.status} />
                </div>
              </div>

              <div className="mt-4 rounded-md bg-slate-50 p-3">
                <p className="font-semibold text-clinic-ink">{getPatientName(appointment.patientId)}</p>
                <p className="mt-1 text-sm text-clinic-muted">
                  {getPatientCode(appointment.patientId)} · {getDoctorName(appointment.doctorId)} · {appointment.time}
                </p>
                <p className="mt-2 text-xs tabular-nums text-clinic-muted">{token.patientsAhead} patients ahead</p>
              </div>

              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => updateAppointmentStatus(appointment.id, "arrived")}
                  className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md border border-clinic-line bg-white px-3 text-sm font-semibold text-clinic-ink"
                >
                  <UserCheck className="size-4" aria-hidden="true" />
                  Mark arrived
                </button>
                <button
                  type="button"
                  onClick={() => updateAppointmentStatus(appointment.id, "in_consultation")}
                  className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md bg-clinic-teal px-3 text-sm font-semibold text-white"
                >
                  <Play className="size-4" aria-hidden="true" />
                  Serve now
                </button>
                <button
                  type="button"
                  onClick={() => updateAppointmentStatus(appointment.id, "completed")}
                  className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-3 text-sm font-semibold text-emerald-700"
                >
                  <RotateCcw className="size-4" aria-hidden="true" />
                  Complete
                </button>
                <button
                  type="button"
                  onClick={() => {
                    updateQueueStatus(appointment.id, "no_show");
                    updateAppointmentStatus(appointment.id, "no_show");
                  }}
                  className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md border border-red-200 bg-red-50 px-3 text-sm font-semibold text-red-700"
                >
                  <XCircle className="size-4" aria-hidden="true" />
                  No-show
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
