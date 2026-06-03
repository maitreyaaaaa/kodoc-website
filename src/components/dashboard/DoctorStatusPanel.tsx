import { doctorStatusClass, doctorStatusLabel } from "../../lib/status";
import { useClinicData } from "../../store/ClinicDataContext";

export function DoctorStatusPanel() {
  const { doctors } = useClinicData();

  return (
    <section className="rounded-lg border border-clinic-line bg-white shadow-sm">
      <div className="border-b border-clinic-line px-4 py-3">
        <h2 className="text-base font-semibold text-clinic-ink">Doctors On Duty</h2>
        <p className="text-sm text-clinic-muted">Room load and availability.</p>
      </div>
      <div className="divide-y divide-clinic-line">
        {doctors.map((doctor) => (
          <article key={doctor.id} className="px-4 py-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-clinic-ink">{doctor.name}</p>
                <p className="mt-1 text-xs text-clinic-muted">{doctor.specialty}</p>
              </div>
              <span className={`shrink-0 rounded-md px-2 py-1 text-xs font-medium ${doctorStatusClass[doctor.status]}`}>
                {doctorStatusLabel[doctor.status]}
              </span>
            </div>
            <div className="mt-3 flex items-center justify-between text-xs text-clinic-muted">
              <span>{doctor.workingWindow}</span>
              <span className="tabular-nums">{doctor.queueCount} queued</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
