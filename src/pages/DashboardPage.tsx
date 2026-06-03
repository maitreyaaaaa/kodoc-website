import { CalendarDays, CheckCircle2, Clock3, UserCheck, XCircle } from "lucide-react";
import { ActionPanel } from "../components/dashboard/ActionPanel";
import { AppointmentTable } from "../components/dashboard/AppointmentTable";
import { DoctorStatusPanel } from "../components/dashboard/DoctorStatusPanel";
import { LiveQueueBar } from "../components/dashboard/LiveQueueBar";
import { MetricCard } from "../components/dashboard/MetricCard";
import { QueuePanel } from "../components/dashboard/QueuePanel";
import { TodayBoard } from "../components/dashboard/TodayBoard";
import { useClinicData } from "../store/ClinicDataContext";

export function DashboardPage() {
  const { appointments } = useClinicData();
  const countStatus = (status: string) =>
    appointments.filter((appointment) => appointment.status === status).length;

  return (
    <div className="space-y-5">
      <LiveQueueBar />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <MetricCard
          label="Today's appointments"
          value={appointments.length}
          detail="Across dashboard, WhatsApp, and widget"
          icon={<CalendarDays className="size-5" aria-hidden="true" />}
        />
        <MetricCard
          label="Arrived"
          value={countStatus("arrived")}
          detail="Checked in at reception"
          icon={<UserCheck className="size-5" aria-hidden="true" />}
        />
        <MetricCard
          label="Waiting"
          value={countStatus("confirmed") + countStatus("scheduled")}
          detail="Upcoming or pending arrival"
          icon={<Clock3 className="size-5" aria-hidden="true" />}
        />
        <MetricCard
          label="Completed"
          value={countStatus("completed")}
          detail="Consultation closed today"
          icon={<CheckCircle2 className="size-5" aria-hidden="true" />}
        />
        <MetricCard
          label="No-shows"
          value={countStatus("no_show")}
          detail="Needs front desk review"
          icon={<XCircle className="size-5" aria-hidden="true" />}
        />
      </section>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-5">
          <QueuePanel />
          <TodayBoard />
          <AppointmentTable />
        </div>

        <aside className="space-y-5">
          <DoctorStatusPanel />
          <ActionPanel />
          <section className="rounded-lg border border-clinic-line bg-white p-4 shadow-sm">
            <p className="text-sm font-semibold text-clinic-ink">WhatsApp Status</p>
            <p className="mt-2 text-sm text-clinic-muted">
              Not connected. WhatsApp booking will connect here after the dashboard base is approved.
            </p>
            <button
              type="button"
              disabled
              className="mt-4 inline-flex min-h-10 items-center rounded-md border border-clinic-line bg-slate-50 px-3 text-sm font-semibold text-slate-500"
            >
              Configure later
            </button>
          </section>
        </aside>
      </div>
    </div>
  );
}
