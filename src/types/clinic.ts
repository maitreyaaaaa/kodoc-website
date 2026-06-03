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
  website?: string;
  confirmationMode: "auto" | "manual";
  maxAdvanceBookingDays: number;
  whatsappStatus: "connected" | "disconnected" | "needs_scan";
}

export interface UserProfile {
  name: string;
  role: "clinic_admin" | "receptionist";
}

export type ClinicUserRole = "admin" | "receptionist" | "doctor";

export interface ClinicUser {
  id: string;
  name: string;
  username: string;
  role: ClinicUserRole;
  status: "active" | "inactive";
  lastSeen: string;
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

export type ConversationMode = "ai" | "human";
export type ConversationStatus = "active" | "resolved";
export type ConversationState =
  | "idle"
  | "selecting_doctor"
  | "selecting_date"
  | "selecting_slot"
  | "confirming"
  | "booked"
  | "handoff";

export interface Conversation {
  id: string;
  patientId?: string;
  waId: string;
  waName: string;
  mode: ConversationMode;
  status: ConversationStatus;
  state: ConversationState;
  assignedTo?: string;
  lastMessageAt: string;
  unreadCount: number;
}

export interface Message {
  id: string;
  conversationId: string;
  role: "patient" | "bot" | "staff";
  content: string;
  createdAt: string;
  isRead: boolean;
}

export type ReminderType = "confirmation" | "reminder_24h" | "reminder_1h" | "follow_up" | "no_show_followup";
export type ReminderStatus = "pending" | "sent" | "failed" | "cancelled";

export interface Reminder {
  id: string;
  appointmentId: string;
  patientId: string;
  type: ReminderType;
  channel: "whatsapp";
  status: ReminderStatus;
  scheduledAt: string;
  sentAt?: string;
  errorMessage?: string;
}

export interface NotificationSettings {
  sendConfirmation: boolean;
  sendReminder24h: boolean;
  sendReminder1h: boolean;
  sendFollowUp: boolean;
  sendNoShowFollowup: boolean;
}

export interface AuditLogEntry {
  id: string;
  action: string;
  entityType: string;
  entityLabel: string;
  userName: string;
  createdAt: string;
  detail: string;
}

export interface FrontDeskAction {
  id: string;
  title: string;
  detail: string;
  tone: "normal" | "warning" | "danger";
}
