import { appointments, doctors, patients } from "../data/mockClinic";

export function getTodayLabel(date = new Date()): string {
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function getPatientName(patientId: string): string {
  return patients.find((patient) => patient.id === patientId)?.name ?? "Unknown patient";
}

export function getPatientCode(patientId: string): string {
  return patients.find((patient) => patient.id === patientId)?.code ?? "KDC-00000";
}

export function getDoctorName(doctorId: string): string {
  return doctors.find((doctor) => doctor.id === doctorId)?.name ?? "Unassigned doctor";
}

export function getAppointmentById(appointmentId: string) {
  return appointments.find((appointment) => appointment.id === appointmentId);
}
