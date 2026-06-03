import { Bell, CheckCircle2, Clock3, XCircle } from "lucide-react";
import { useClinicData } from "../store/ClinicDataContext";
import type { NotificationSettings, ReminderStatus } from "../types/clinic";

const settingLabels: Array<{ key: keyof NotificationSettings; label: string; detail: string }> = [
  { key: "sendConfirmation", label: "Booking confirmation", detail: "Sent immediately after a booking is confirmed." },
  { key: "sendReminder24h", label: "24-hour reminder", detail: "Sent one day before the appointment." },
  { key: "sendReminder1h", label: "1-hour reminder", detail: "Optional same-day reminder before arrival." },
  { key: "sendFollowUp", label: "Follow-up message", detail: "Sent after completed consultation later." },
  { key: "sendNoShowFollowup", label: "No-show follow-up", detail: "Sent when the patient misses a slot later." },
];

const reminderTypeLabel = {
  confirmation: "Confirmation",
  reminder_24h: "24-hour reminder",
  reminder_1h: "1-hour reminder",
  follow_up: "Follow-up",
  no_show_followup: "No-show follow-up",
};

const reminderStatusClass: Record<ReminderStatus, string> = {
  pending: "bg-amber-50 text-amber-800",
  sent: "bg-emerald-50 text-emerald-700",
  failed: "bg-red-50 text-red-700",
  cancelled: "bg-slate-100 text-slate-600",
};

export function RemindersPage() {
  const {
    reminders,
    notificationSettings,
    getAppointmentById,
    getDoctorName,
    getPatientCode,
    getPatientName,
    toggleNotificationSetting,
    updateReminderStatus,
  } = useClinicData();

  const statusCounts = {
    pending: reminders.filter((reminder) => reminder.status === "pending").length,
    sent: reminders.filter((reminder) => reminder.status === "sent").length,
    failed: reminders.filter((reminder) => reminder.status === "failed").length,
  };

  return (
    <section className="space-y-5">
      <div className="rounded-lg border border-clinic-line bg-white p-5 shadow-sm">
        <p className="text-xs font-semibold uppercase text-clinic-teal">Reminder log</p>
        <h1 className="mt-2 text-2xl font-semibold text-clinic-ink text-balance">Reminders</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-clinic-muted text-pretty">
          Control reminder preferences and inspect the WhatsApp reminder queue. This build only updates local reminder
          state; it does not send external messages.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <article className="rounded-lg border border-clinic-line bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-clinic-muted">Pending</p>
            <Clock3 className="size-5 text-amber-700" aria-hidden="true" />
          </div>
          <p className="mt-2 text-3xl font-semibold tabular-nums">{statusCounts.pending}</p>
        </article>
        <article className="rounded-lg border border-clinic-line bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-clinic-muted">Sent</p>
            <CheckCircle2 className="size-5 text-emerald-700" aria-hidden="true" />
          </div>
          <p className="mt-2 text-3xl font-semibold tabular-nums">{statusCounts.sent}</p>
        </article>
        <article className="rounded-lg border border-clinic-line bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-clinic-muted">Failed</p>
            <XCircle className="size-5 text-red-700" aria-hidden="true" />
          </div>
          <p className="mt-2 text-3xl font-semibold tabular-nums">{statusCounts.failed}</p>
        </article>
      </div>

      <div className="grid gap-5 xl:grid-cols-[380px_minmax(0,1fr)]">
        <section className="rounded-lg border border-clinic-line bg-white p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-md bg-teal-50 text-clinic-teal">
              <Bell className="size-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-clinic-ink">Notification Settings</h2>
              <p className="text-sm text-clinic-muted">Clinic-level reminder preferences.</p>
            </div>
          </div>

          <div className="mt-5 space-y-3">
            {settingLabels.map((setting) => (
              <label
                key={setting.key}
                className="flex cursor-pointer items-start gap-3 rounded-md border border-clinic-line p-3"
              >
                <input
                  type="checkbox"
                  checked={notificationSettings[setting.key]}
                  onChange={() => toggleNotificationSetting(setting.key)}
                  className="mt-1 size-4 accent-clinic-teal"
                />
                <span>
                  <span className="block text-sm font-semibold text-clinic-ink">{setting.label}</span>
                  <span className="mt-1 block text-xs leading-5 text-clinic-muted">{setting.detail}</span>
                </span>
              </label>
            ))}
          </div>
        </section>

        <section className="overflow-hidden rounded-lg border border-clinic-line bg-white shadow-sm">
          <div className="border-b border-clinic-line px-4 py-3">
            <h2 className="text-base font-semibold text-clinic-ink">Reminder Queue</h2>
            <p className="text-sm text-clinic-muted">Audit-friendly reminder records for today.</p>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Patient</th>
                  <th className="px-4 py-3 font-semibold">Type</th>
                  <th className="px-4 py-3 font-semibold">Appointment</th>
                  <th className="px-4 py-3 font-semibold">Scheduled</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Update</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-clinic-line">
                {reminders.map((reminder) => {
                  const appointment = getAppointmentById(reminder.appointmentId);
                  return (
                    <tr key={reminder.id}>
                      <td className="whitespace-nowrap px-4 py-3">
                        <p className="font-semibold text-clinic-ink">{getPatientName(reminder.patientId)}</p>
                        <p className="text-xs text-clinic-muted">{getPatientCode(reminder.patientId)}</p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                        {reminderTypeLabel[reminder.type]}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                        {appointment
                          ? `#${appointment.token} · ${appointment.time} · ${getDoctorName(appointment.doctorId)}`
                          : "Missing appointment"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 tabular-nums text-slate-600">{reminder.scheduledAt}</td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <span className={`rounded-md px-2 py-1 text-xs font-medium ${reminderStatusClass[reminder.status]}`}>
                          {reminder.status}
                        </span>
                        {reminder.errorMessage ? (
                          <p className="mt-1 max-w-48 text-xs text-red-700">{reminder.errorMessage}</p>
                        ) : null}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <select
                          value={reminder.status}
                          onChange={(event) => updateReminderStatus(reminder.id, event.target.value as ReminderStatus)}
                          className="min-h-9 rounded-md border border-clinic-line bg-white px-2 text-xs outline-none focus:border-clinic-teal"
                          aria-label={`Update reminder ${reminder.id}`}
                        >
                          <option value="pending">Pending</option>
                          <option value="sent">Sent</option>
                          <option value="failed">Failed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </section>
  );
}
