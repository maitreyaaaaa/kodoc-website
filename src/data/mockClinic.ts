import type {
  Appointment,
  Clinic,
  Doctor,
  FrontDeskAction,
  Patient,
  QueueToken,
  Service,
  UserProfile,
} from "../types/clinic";

export const clinic: Clinic = {
  name: "Greenleaf Family Clinic",
  slug: "greenleaf-family-clinic",
  city: "Hyderabad",
  phone: "+91 98765 43210",
  address: "Road No. 12, Banjara Hills, Hyderabad",
};

export const userProfile: UserProfile = {
  name: "Ananya Rao",
  role: "clinic_admin",
};

export const doctors: Doctor[] = [
  {
    id: "dr-ramesh",
    name: "Dr. Ramesh Kumar",
    specialty: "General Physician",
    workingWindow: "09:00 AM - 02:00 PM",
    slotDuration: 15,
    consultationFee: 600,
    queueCount: 8,
    status: "busy",
  },
  {
    id: "dr-sweetie",
    name: "Dr. Sweetie Varma",
    specialty: "Pediatrics",
    workingWindow: "10:00 AM - 04:00 PM",
    slotDuration: 20,
    consultationFee: 700,
    queueCount: 5,
    status: "available",
  },
  {
    id: "dr-imran",
    name: "Dr. Imran Ali",
    specialty: "Dermatology",
    workingWindow: "12:00 PM - 06:00 PM",
    slotDuration: 15,
    consultationFee: 800,
    queueCount: 3,
    status: "on_break",
  },
];

export const services: Service[] = [
  {
    id: "svc-general",
    name: "General Consultation",
    duration: 15,
    price: 600,
    assignedDoctorIds: ["dr-ramesh"],
    isActive: true,
  },
  {
    id: "svc-follow-up",
    name: "Follow-up",
    duration: 10,
    price: 300,
    assignedDoctorIds: ["dr-ramesh", "dr-imran"],
    isActive: true,
  },
  {
    id: "svc-pediatric",
    name: "Child Fever Review",
    duration: 20,
    price: 700,
    assignedDoctorIds: ["dr-sweetie"],
    isActive: true,
  },
  {
    id: "svc-derma",
    name: "Skin Consultation",
    duration: 15,
    price: 800,
    assignedDoctorIds: ["dr-imran"],
    isActive: true,
  },
  {
    id: "svc-vaccine",
    name: "Vaccination",
    duration: 10,
    price: 500,
    assignedDoctorIds: ["dr-sweetie"],
    isActive: true,
  },
];

export const patients: Patient[] = [
  { id: "p-1", code: "GFC-00142", name: "Meera Sharma", phone: "98480 11223", age: 34 },
  { id: "p-2", code: "GFC-00143", name: "Arjun Reddy", phone: "97000 22114", age: 8 },
  { id: "p-3", code: "GFC-00144", name: "Farah Khan", phone: "99888 76543", age: 41 },
  { id: "p-4", code: "GFC-00145", name: "Ravi Teja", phone: "91234 55667", age: 52 },
  { id: "p-5", code: "GFC-00146", name: "Lakshmi Nair", phone: "90001 90909", age: 29 },
  { id: "p-6", code: "GFC-00147", name: "Nikhil Das", phone: "91777 10101", age: 36 },
  { id: "p-7", code: "GFC-00148", name: "Sana Begum", phone: "93939 55511", age: 23 },
  { id: "p-8", code: "GFC-00149", name: "Kiran Patel", phone: "94444 10987", age: 46 },
];

export const appointments: Appointment[] = [
  {
    id: "a-1",
    token: 1,
    time: "09:15 AM",
    patientId: "p-1",
    doctorId: "dr-ramesh",
    service: "General Consultation",
    source: "dashboard",
    status: "completed",
  },
  {
    id: "a-2",
    token: 2,
    time: "09:30 AM",
    patientId: "p-2",
    doctorId: "dr-sweetie",
    service: "Child Fever Review",
    source: "whatsapp",
    status: "in_consultation",
  },
  {
    id: "a-3",
    token: 3,
    time: "09:45 AM",
    patientId: "p-3",
    doctorId: "dr-ramesh",
    service: "Follow-up",
    source: "widget",
    status: "arrived",
  },
  {
    id: "a-4",
    token: 4,
    time: "10:00 AM",
    patientId: "p-4",
    doctorId: "dr-ramesh",
    service: "BP Checkup",
    source: "dashboard",
    status: "arrived",
  },
  {
    id: "a-5",
    token: 5,
    time: "10:15 AM",
    patientId: "p-5",
    doctorId: "dr-imran",
    service: "Skin Consultation",
    source: "widget",
    status: "confirmed",
  },
  {
    id: "a-6",
    token: 6,
    time: "10:30 AM",
    patientId: "p-6",
    doctorId: "dr-ramesh",
    service: "General Consultation",
    source: "whatsapp",
    status: "confirmed",
  },
  {
    id: "a-7",
    token: 7,
    time: "10:45 AM",
    patientId: "p-7",
    doctorId: "dr-sweetie",
    service: "Vaccination",
    source: "dashboard",
    status: "scheduled",
  },
  {
    id: "a-8",
    token: 8,
    time: "11:00 AM",
    patientId: "p-8",
    doctorId: "dr-imran",
    service: "Follow-up",
    source: "whatsapp",
    status: "no_show",
    delayMinutes: 34,
  },
];

export const queueTokens: QueueToken[] = [
  { appointmentId: "a-2", token: 2, patientsAhead: 0, status: "serving" },
  { appointmentId: "a-3", token: 3, patientsAhead: 0, status: "waiting" },
  { appointmentId: "a-4", token: 4, patientsAhead: 1, status: "waiting" },
  { appointmentId: "a-5", token: 5, patientsAhead: 2, status: "waiting" },
];

export const frontDeskActions: FrontDeskAction[] = [
  {
    id: "fd-1",
    title: "Mark late arrival",
    detail: "Kiran Patel is 34 minutes past the slot.",
    tone: "danger",
  },
  {
    id: "fd-2",
    title: "Confirm upcoming slot",
    detail: "Sana Begum is still scheduled, not confirmed.",
    tone: "warning",
  },
  {
    id: "fd-3",
    title: "Complete record",
    detail: "Meera Sharma consultation is done. Record can be closed later.",
    tone: "normal",
  },
];
