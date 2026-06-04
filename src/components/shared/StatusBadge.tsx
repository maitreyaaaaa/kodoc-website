import * as React from "react"
import { cn } from "../../lib/utils"
import { AppointmentStatus, DoctorStatus } from "../../types/clinic"
import { appointmentStatusLabel, appointmentStatusClass, doctorStatusLabel, doctorStatusClass } from "../../lib/status"

export interface StatusBadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  status: AppointmentStatus | DoctorStatus
  type?: "appointment" | "doctor"
}

export function StatusBadge({ status, type = "appointment", className, ...props }: StatusBadgeProps) {
  let label = ""
  let colorClass = ""

  if (type === "appointment") {
    label = appointmentStatusLabel[status as AppointmentStatus] || status
    colorClass = appointmentStatusClass[status as AppointmentStatus] || ""
  } else {
    label = doctorStatusLabel[status as DoctorStatus] || status
    colorClass = doctorStatusClass[status as DoctorStatus] || ""
  }

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        colorClass,
        className
      )}
      {...props}
    >
      {label}
    </div>
  )
}