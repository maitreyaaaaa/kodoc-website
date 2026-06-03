import type { AppointmentStatus } from "../../types/clinic";
import { appointmentStatusClass, appointmentStatusLabel } from "../../lib/status";

interface StatusBadgeProps {
  status: AppointmentStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset ${appointmentStatusClass[status]}`}
    >
      {appointmentStatusLabel[status]}
    </span>
  );
}
