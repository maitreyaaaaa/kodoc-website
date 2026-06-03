import { BarChart3, IndianRupee, MessageCircle, UserCheck, XCircle } from "lucide-react";
import type { ReactNode } from "react";
import { sourceLabel } from "../lib/status";
import { useClinicData } from "../store/ClinicDataContext";
import type { AppointmentSource } from "../types/clinic";

function percent(value: number, total: number) {
  if (total === 0) return 0;
  return Math.round((value / total) * 100);
}

function Metric({
  label,
  value,
  detail,
  icon,
}: {
  label: string;
  value: string;
  detail: string;
  icon: ReactNode;
}) {
  return (
    <article className="rounded-lg border border-clinic-line bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-clinic-muted">{label}</p>
          <p className="mt-2 text-3xl font-semibold tabular-nums text-clinic-ink">{value}</p>
          <p className="mt-2 text-xs text-clinic-muted">{detail}</p>
        </div>
        <div className="flex size-10 items-center justify-center rounded-md bg-teal-50 text-clinic-teal">{icon}</div>
      </div>
    </article>
  );
}

export function ReportsPage() {
  const { appointments, consultations, conversations, doctors, reminders, services, getDoctorName } = useClinicData();

  const completedAppointments = appointments.filter((appointment) => appointment.status === "completed");
  const noShows = appointments.filter((appointment) => appointment.status === "no_show");
  const estimatedRevenue = completedAppointments.reduce((total, appointment) => {
    const service = services.find((item) => item.name === appointment.service);
    return total + (service?.price ?? 0);
  }, 0);

  const sourceRows = (["dashboard", "whatsapp", "widget"] as AppointmentSource[]).map((source) => {
    const count = appointments.filter((appointment) => appointment.source === source).length;
    return { label: sourceLabel[source], count, percentage: percent(count, appointments.length) };
  });

  const doctorRows = doctors.map((doctor) => {
    const count = appointments.filter((appointment) => appointment.doctorId === doctor.id).length;
    return { doctorId: doctor.id, name: getDoctorName(doctor.id), count, percentage: percent(count, appointments.length) };
  });

  return (
    <section className="space-y-5">
      <div className="rounded-lg border border-clinic-line bg-white p-5 shadow-sm">
        <p className="text-xs font-semibold uppercase text-clinic-teal">Clinic analytics</p>
        <h1 className="mt-2 text-2xl font-semibold text-clinic-ink text-balance">Reports</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-clinic-muted text-pretty">
          Lightweight operational reporting for today. These numbers come from the same local state as the dashboard,
          appointment flow, consultations, conversations, and reminders.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <Metric
          label="Appointments"
          value={String(appointments.length)}
          detail="All bookings today"
          icon={<BarChart3 className="size-5" aria-hidden="true" />}
        />
        <Metric
          label="No-show rate"
          value={`${percent(noShows.length, appointments.length)}%`}
          detail={`${noShows.length} missed patients`}
          icon={<XCircle className="size-5" aria-hidden="true" />}
        />
        <Metric
          label="Revenue estimate"
          value={`Rs ${estimatedRevenue}`}
          detail="Completed services only"
          icon={<IndianRupee className="size-5" aria-hidden="true" />}
        />
        <Metric
          label="Consultations"
          value={`${consultations.filter((item) => item.status === "completed").length}/${consultations.length}`}
          detail="Completed clinical records"
          icon={<UserCheck className="size-5" aria-hidden="true" />}
        />
        <Metric
          label="Handoffs"
          value={String(conversations.filter((item) => item.mode === "human").length)}
          detail="Conversations in human mode"
          icon={<MessageCircle className="size-5" aria-hidden="true" />}
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <section className="rounded-lg border border-clinic-line bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold text-clinic-ink">Bookings By Source</h2>
          <p className="mt-1 text-sm text-clinic-muted">How patients entered the system.</p>
          <div className="mt-5 space-y-4">
            {sourceRows.map((row) => (
              <div key={row.label}>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-clinic-ink">{row.label}</span>
                  <span className="tabular-nums text-clinic-muted">
                    {row.count} · {row.percentage}%
                  </span>
                </div>
                <div className="mt-2 h-2 rounded-full bg-slate-100">
                  <div className="h-2 rounded-full bg-clinic-teal" style={{ width: `${row.percentage}%` }} />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-lg border border-clinic-line bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold text-clinic-ink">Doctor Load</h2>
          <p className="mt-1 text-sm text-clinic-muted">Appointment count by doctor.</p>
          <div className="mt-5 space-y-4">
            {doctorRows.map((row) => (
              <div key={row.doctorId}>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-clinic-ink">{row.name}</span>
                  <span className="tabular-nums text-clinic-muted">{row.count} appointments</span>
                </div>
                <div className="mt-2 h-2 rounded-full bg-slate-100">
                  <div className="h-2 rounded-full bg-clinic-teal" style={{ width: `${row.percentage}%` }} />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="rounded-lg border border-clinic-line bg-white p-5 shadow-sm">
        <h2 className="text-base font-semibold text-clinic-ink">Operational Signals</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <div className="rounded-md border border-clinic-line p-3">
            <p className="text-sm font-semibold text-clinic-ink">Pending reminders</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums">
              {reminders.filter((reminder) => reminder.status === "pending").length}
            </p>
          </div>
          <div className="rounded-md border border-clinic-line p-3">
            <p className="text-sm font-semibold text-clinic-ink">Active conversations</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums">
              {conversations.filter((conversation) => conversation.status === "active").length}
            </p>
          </div>
          <div className="rounded-md border border-clinic-line p-3">
            <p className="text-sm font-semibold text-clinic-ink">Completed today</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums">{completedAppointments.length}</p>
          </div>
        </div>
      </section>
    </section>
  );
}
