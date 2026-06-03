import type { AppointmentSource, AppointmentStatus, DoctorStatus } from "../types/clinic";

export const appointmentStatusLabel: Record<AppointmentStatus, string> = {
  scheduled: "Scheduled",
  confirmed: "Confirmed",
  arrived: "Arrived",
  in_consultation: "In consultation",
  completed: "Completed",
  no_show: "No-show",
  cancelled: "Cancelled",
};

export const appointmentStatusClass: Record<AppointmentStatus, string> = {
  scheduled: "bg-slate-100 text-slate-700 ring-slate-200",
  confirmed: "bg-blue-50 text-blue-700 ring-blue-200",
  arrived: "bg-amber-50 text-amber-800 ring-amber-200",
  in_consultation: "bg-teal-50 text-teal-800 ring-teal-200",
  completed: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  no_show: "bg-red-50 text-red-700 ring-red-200",
  cancelled: "bg-red-50 text-red-700 ring-red-200",
};

export const sourceLabel: Record<AppointmentSource, string> = {
  dashboard: "Dashboard",
  whatsapp: "WhatsApp",
  widget: "Widget",
};

export const doctorStatusLabel: Record<DoctorStatus, string> = {
  available: "Available",
  busy: "Busy",
  on_break: "On break",
  off_duty: "Off duty",
};

export const doctorStatusClass: Record<DoctorStatus, string> = {
  available: "bg-emerald-50 text-emerald-700",
  busy: "bg-blue-50 text-blue-700",
  on_break: "bg-amber-50 text-amber-800",
  off_duty: "bg-slate-100 text-slate-600",
};
