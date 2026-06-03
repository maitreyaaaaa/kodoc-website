import { appointmentStatusLabel } from "../../lib/status";
import { useClinicData } from "../../store/ClinicDataContext";
import type { AppointmentStatus } from "../../types/clinic";

const groups: AppointmentStatus[] = [
  "scheduled",
  "confirmed",
  "arrived",
  "in_consultation",
  "completed",
  "no_show",
];

export function TodayBoard() {
  const { appointments, getPatientName } = useClinicData();

  return (
    <section className="rounded-lg border border-clinic-line bg-white shadow-sm">
      <div className="border-b border-clinic-line px-4 py-3">
        <h2 className="text-base font-semibold text-clinic-ink">Today Board</h2>
        <p className="text-sm text-clinic-muted">Appointments grouped by operational state.</p>
      </div>

      <div className="grid gap-3 p-4 md:grid-cols-2 xl:grid-cols-3">
        {groups.map((status) => {
          const items = appointments.filter((appointment) => appointment.status === status);

          return (
            <div key={status} className="rounded-lg border border-clinic-line bg-slate-50 p-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-clinic-ink">{appointmentStatusLabel[status]}</h3>
                <span className="rounded-md bg-white px-2 py-1 text-xs tabular-nums text-slate-600">
                  {items.length}
                </span>
              </div>
              <div className="mt-3 space-y-2">
                {items.length > 0 ? (
                  items.map((appointment) => (
                    <div key={appointment.id} className="rounded-md bg-white p-2 text-xs shadow-sm">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-clinic-ink truncate">{getPatientName(appointment.patientId)}</span>
                        <span className="tabular-nums text-clinic-muted">#{appointment.token}</span>
                      </div>
                      <p className="mt-1 tabular-nums text-clinic-muted">{appointment.time}</p>
                    </div>
                  ))
                ) : (
                  <p className="rounded-md border border-dashed border-clinic-line bg-white p-3 text-xs text-clinic-muted">
                    No appointments in this state.
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
