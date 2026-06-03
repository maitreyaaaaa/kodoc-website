export type AppointmentStatus =
  | "scheduled"
  | "confirmed"
  | "arrived"
  | "in_consultation"
  | "completed"
  | "no_show"
  | "cancelled";

export type AppointmentSource = "dashboard" | "whatsapp" | "widget";

export type DoctorStatus = "available" | "busy" | "on_break" | "off_duty";

export interface Clinic {
  name: string;
  slug: string;
  city: string;
  phone: string;
  address: string;
}

export interface UserProfile {
  name: string;
  role: "clinic_admin" | "receptionist";
}

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  workingWindow: string;
  slotDuration: number;
  consultationFee: number;
  queueCount: number;
  status: DoctorStatus;
}

export interface Service {
  id: string;
  name: string;
  duration: number;
  price: number;
  assignedDoctorIds: string[];
  isActive: boolean;
}

export interface Patient {
  id: string;
  code: string;
  name: string;
  phone: string;
  age: number;
}

export interface Appointment {
  id: string;
  token: number;
  time: string;
  patientId: string;
  doctorId: string;
  service: string;
  source: AppointmentSource;
  status: AppointmentStatus;
  delayMinutes?: number;
}

export interface QueueToken {
  appointmentId: string;
  token: number;
  patientsAhead: number;
  status: "waiting" | "serving" | "completed" | "skipped" | "no_show";
}

export interface ConsultationVitals {
  temperature?: string;
  bloodPressure?: string;
  pulse?: string;
  weight?: string;
  spo2?: string;
}

export interface Consultation {
  id: string;
  appointmentId: string;
  patientId: string;
  doctorId: string;
  chiefComplaint: string;
  symptoms: string[];
  vitals: ConsultationVitals;
  diagnosis: string;
  clinicalNotes: string;
  prescription: string;
  followUpDate?: string;
  status: "in_progress" | "completed";
  createdAt: string;
  completedAt?: string;
}

export interface FrontDeskAction {
  id: string;
  title: string;
  detail: string;
  tone: "normal" | "warning" | "danger";
}
