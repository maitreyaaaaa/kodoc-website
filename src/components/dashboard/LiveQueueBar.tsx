import { Activity, MessageCircle, Plus, UserCheck, WifiOff } from "lucide-react";
import { useClinicData } from "../../store/ClinicDataContext";

export function LiveQueueBar() {
  const { appointments, queueTokens, getAppointmentById, getDoctorName, getPatientName } = useClinicData();
  const servingToken = queueTokens.find((token) => token.status === "serving");
  const servingAppointment = servingToken ? getAppointmentById(servingToken.appointmentId) : undefined;
  const waitingCount = queueTokens.filter((token) => token.status === "waiting").length;
  const arrivedCount = appointments.filter((appointment) => appointment.status === "arrived").length;
  const riskCount = appointments.filter((appointment) => appointment.status === "no_show").length;

  return (
    <section className="rounded-lg border border-teal-900/10 bg-clinic-teal p-4 text-white shadow-panel">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex size-14 items-center justify-center rounded-lg bg-white/15">
            <Activity className="size-7" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase text-white/70">Live queue command</p>
            <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h1 className="text-3xl font-semibold tabular-nums text-balance">
                Token #{servingToken?.token ?? "-"}
              </h1>
              <span className="text-sm text-white/80">
                {servingAppointment
                  ? `${getPatientName(servingAppointment.patientId)} with ${getDoctorName(servingAppointment.doctorId)}`
                  : "No active token"}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:min-w-[330px]">
          <div className="rounded-md bg-white/12 px-3 py-2">
            <p className="text-xs text-white/70">Arrived</p>
            <p className="text-xl font-semibold tabular-nums">{arrivedCount}</p>
          </div>
          <div className="rounded-md bg-white/12 px-3 py-2">
            <p className="text-xs text-white/70">Waiting</p>
            <p className="text-xl font-semibold tabular-nums">{waitingCount}</p>
          </div>
          <div className="rounded-md bg-white/12 px-3 py-2">
            <p className="text-xs text-white/70">Risk</p>
            <p className="text-xl font-semibold tabular-nums">{riskCount}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button type="button" className="inline-flex min-h-10 items-center gap-2 rounded-md bg-white px-3 text-sm font-semibold text-clinic-teal">
            <Plus className="size-4" aria-hidden="true" />
            New Appointment
          </button>
          <button type="button" className="inline-flex min-h-10 items-center gap-2 rounded-md bg-white/12 px-3 text-sm font-semibold text-white ring-1 ring-white/20">
            <UserCheck className="size-4" aria-hidden="true" />
            Mark Arrival
          </button>
          <button type="button" className="inline-flex min-h-10 items-center gap-2 rounded-md bg-white/12 px-3 text-sm font-semibold text-white ring-1 ring-white/20">
            <MessageCircle className="size-4" aria-hidden="true" />
            Open Conversations
          </button>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 rounded-md bg-white/10 px-3 py-2 text-xs text-white/80">
        <WifiOff className="size-4" aria-hidden="true" />
        Realtime is mocked in this base. Supabase live updates will connect after dashboard approval.
      </div>
    </section>
  );
}
