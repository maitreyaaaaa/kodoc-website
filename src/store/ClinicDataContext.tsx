import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import {
  appointments as initialAppointments,
  auditLogs as initialAuditLogs,
  clinic,
  clinicUsers as initialClinicUsers,
  consultations as initialConsultations,
  conversations as initialConversations,
  doctors as initialDoctors,
  frontDeskActions,
  messages as initialMessages,
  notificationSettings as initialNotificationSettings,
  patients as initialPatients,
  queueTokens as initialQueueTokens,
  reminders as initialReminders,
  services as initialServices,
  userProfile,
} from "../data/mockClinic";
import type {
  Appointment,
  AppointmentSource,
  AppointmentStatus,
  AuditLogEntry,
  Consultation,
  ConsultationVitals,
  Conversation,
  ConversationMode,
  ConversationStatus,
  Doctor,
  DoctorStatus,
  Clinic,
  ClinicUser,
  ClinicUserRole,
  Message,
  NotificationSettings,
  Patient,
  QueueToken,
  Reminder,
  ReminderStatus,
  Service,
} from "../types/clinic";

interface NewPatientInput {
  name: string;
  phone: string;
  age: number;
}

interface NewAppointmentInput {
  patientId: string;
  doctorId: string;
  serviceId: string;
  time: string;
  source: AppointmentSource;
  status: AppointmentStatus;
}

interface NewDoctorInput {
  name: string;
  specialty: string;
  workingWindow: string;
  slotDuration: number;
  consultationFee: number;
}

interface NewServiceInput {
  name: string;
  duration: number;
  price: number;
  assignedDoctorIds: string[];
}

interface SaveConsultationInput {
  appointmentId: string;
  chiefComplaint: string;
  symptoms: string[];
  vitals: ConsultationVitals;
  diagnosis: string;
  clinicalNotes: string;
  prescription: string;
  followUpDate?: string;
  status: Consultation["status"];
}

interface SendStaffMessageInput {
  conversationId: string;
  content: string;
}

interface ClinicProfileInput {
  name: string;
  phone: string;
  address: string;
  city: string;
  website?: string;
  maxAdvanceBookingDays: number;
}

interface AddClinicUserInput {
  name: string;
  username: string;
  role: ClinicUserRole;
}

interface ClinicDataContextValue {
  clinic: Clinic;
  userProfile: typeof userProfile;
  clinicUsers: ClinicUser[];
  doctors: Doctor[];
  services: Service[];
  frontDeskActions: typeof frontDeskActions;
  patients: Patient[];
  appointments: Appointment[];
  queueTokens: QueueToken[];
  consultations: Consultation[];
  conversations: Conversation[];
  messages: Message[];
  reminders: Reminder[];
  notificationSettings: NotificationSettings;
  auditLogs: AuditLogEntry[];
  addPatient: (input: NewPatientInput) => Patient;
  addAppointment: (input: NewAppointmentInput) => Appointment;
  addDoctor: (input: NewDoctorInput) => Doctor;
  updateDoctorStatus: (doctorId: string, status: DoctorStatus) => void;
  addService: (input: NewServiceInput) => Service;
  toggleService: (serviceId: string) => void;
  saveConsultation: (input: SaveConsultationInput) => Consultation;
  setConversationMode: (conversationId: string, mode: ConversationMode) => void;
  updateConversationStatus: (conversationId: string, status: ConversationStatus) => void;
  sendStaffMessage: (input: SendStaffMessageInput) => Message;
  updateReminderStatus: (reminderId: string, status: ReminderStatus) => void;
  toggleNotificationSetting: (key: keyof NotificationSettings) => void;
  updateClinicProfile: (input: ClinicProfileInput) => void;
  setConfirmationMode: (mode: Clinic["confirmationMode"]) => void;
  setWhatsappStatus: (status: Clinic["whatsappStatus"]) => void;
  addClinicUser: (input: AddClinicUserInput) => ClinicUser;
  toggleClinicUserStatus: (userId: string) => void;
  updateAppointmentStatus: (appointmentId: string, status: AppointmentStatus) => void;
  updateQueueStatus: (appointmentId: string, status: QueueToken["status"]) => void;
  getPatientName: (patientId: string) => string;
  getPatientCode: (patientId: string) => string;
  getDoctorName: (doctorId: string) => string;
  getAppointmentById: (appointmentId: string) => Appointment | undefined;
  getConsultationByAppointmentId: (appointmentId: string) => Consultation | undefined;
  getMessagesForConversation: (conversationId: string) => Message[];
}

const ClinicDataContext = createContext<ClinicDataContextValue | null>(null);

export function ClinicDataProvider({ children }: { children: ReactNode }) {
  const [clinicProfile, setClinicProfile] = useState<Clinic>(clinic);
  const [clinicUsers, setClinicUsers] = useState<ClinicUser[]>(initialClinicUsers);
  const [doctors, setDoctors] = useState<Doctor[]>(initialDoctors);
  const [services, setServices] = useState<Service[]>(initialServices);
  const [patients, setPatients] = useState<Patient[]>(initialPatients);
  const [appointments, setAppointments] = useState<Appointment[]>(initialAppointments);
  const [queueTokens, setQueueTokens] = useState<QueueToken[]>(initialQueueTokens);
  const [consultations, setConsultations] = useState<Consultation[]>(initialConsultations);
  const [conversations, setConversations] = useState<Conversation[]>(initialConversations);
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [reminders, setReminders] = useState<Reminder[]>(initialReminders);
  const [notificationSettings, setNotificationSettings] =
    useState<NotificationSettings>(initialNotificationSettings);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(initialAuditLogs);

  const value = useMemo<ClinicDataContextValue>(() => {
    function recordAudit(action: string, entityType: string, entityLabel: string, detail: string) {
      const entry: AuditLogEntry = {
        id: `audit-${Date.now()}`,
        action,
        entityType,
        entityLabel,
        userName: userProfile.name,
        createdAt: new Date().toLocaleString("en-IN", {
          day: "numeric",
          month: "short",
          hour: "2-digit",
          minute: "2-digit",
        }),
        detail,
      };
      setAuditLogs((current) => [entry, ...current]);
    }

    function addPatient(input: NewPatientInput) {
      const nextNumber = patients.length + 1;
      const patient: Patient = {
        id: `p-${Date.now()}`,
        code: `GFC-${String(nextNumber + 141).padStart(5, "0")}`,
        name: input.name.trim(),
        phone: input.phone.trim(),
        age: input.age,
      };

      setPatients((current) => [patient, ...current]);
      recordAudit("patient.created", "patient", patient.name, `${patient.code} created from patient registry.`);
      return patient;
    }

    function addAppointment(input: NewAppointmentInput) {
      const service = services.find((item) => item.id === input.serviceId);
      const nextToken = Math.max(0, ...appointments.map((appointment) => appointment.token)) + 1;
      const appointment: Appointment = {
        id: `a-${Date.now()}`,
        token: nextToken,
        time: input.time,
        patientId: input.patientId,
        doctorId: input.doctorId,
        service: service?.name ?? "Consultation",
        source: input.source,
        status: input.status,
      };

      setAppointments((current) => [...current, appointment]);
      setQueueTokens((current) => [
        ...current,
        {
          appointmentId: appointment.id,
          token: nextToken,
          patientsAhead: current.filter((token) => token.status === "waiting").length,
          status:
            input.status === "completed" || input.status === "no_show" || input.status === "cancelled"
              ? "completed"
              : "waiting",
        },
      ]);

      recordAudit(
        "appointment.created",
        "appointment",
        `Token #${appointment.token}`,
        `${getPatientName(appointment.patientId)} booked with ${getDoctorName(appointment.doctorId)}.`,
      );
      return appointment;
    }

    function addDoctor(input: NewDoctorInput) {
      const doctor: Doctor = {
        id: `dr-${Date.now()}`,
        name: input.name.trim(),
        specialty: input.specialty.trim(),
        workingWindow: input.workingWindow.trim(),
        slotDuration: input.slotDuration,
        consultationFee: input.consultationFee,
        queueCount: 0,
        status: "available",
      };

      setDoctors((current) => [...current, doctor]);
      recordAudit("doctor.created", "doctor", doctor.name, `${doctor.specialty} added to clinic setup.`);
      return doctor;
    }

    function updateDoctorStatus(doctorId: string, status: DoctorStatus) {
      setDoctors((current) =>
        current.map((doctor) => (doctor.id === doctorId ? { ...doctor, status } : doctor)),
      );
      recordAudit("doctor.status_updated", "doctor", getDoctorName(doctorId), `Doctor status changed to ${status}.`);
    }

    function addService(input: NewServiceInput) {
      const service: Service = {
        id: `svc-${Date.now()}`,
        name: input.name.trim(),
        duration: input.duration,
        price: input.price,
        assignedDoctorIds: input.assignedDoctorIds,
        isActive: true,
      };

      setServices((current) => [...current, service]);
      recordAudit("service.created", "service", service.name, `Service added at Rs ${service.price}.`);
      return service;
    }

    function toggleService(serviceId: string) {
      const service = services.find((item) => item.id === serviceId);
      setServices((current) =>
        current.map((service) =>
          service.id === serviceId ? { ...service, isActive: !service.isActive } : service,
        ),
      );
      if (service) recordAudit("service.toggled", "service", service.name, "Service active state changed.");
    }

    function saveConsultation(input: SaveConsultationInput) {
      const appointment = getAppointmentById(input.appointmentId);
      if (!appointment) throw new Error("Appointment not found");

      let savedConsultation: Consultation | undefined;
      setConsultations((current) => {
        const existing = current.find((consultation) => consultation.appointmentId === input.appointmentId);
        const base: Consultation = {
          id: existing?.id ?? `c-${Date.now()}`,
          appointmentId: input.appointmentId,
          patientId: appointment.patientId,
          doctorId: appointment.doctorId,
          chiefComplaint: input.chiefComplaint.trim(),
          symptoms: input.symptoms,
          vitals: input.vitals,
          diagnosis: input.diagnosis.trim(),
          clinicalNotes: input.clinicalNotes.trim(),
          prescription: input.prescription.trim(),
          followUpDate: input.followUpDate?.trim() || undefined,
          status: input.status,
          createdAt: existing?.createdAt ?? new Date().toLocaleString("en-IN"),
          completedAt:
            input.status === "completed" ? existing?.completedAt ?? new Date().toLocaleString("en-IN") : undefined,
        };

        savedConsultation = base;

        if (existing) {
          return current.map((consultation) => (consultation.id === existing.id ? base : consultation));
        }

        return [base, ...current];
      });

      if (input.status === "completed") updateAppointmentStatus(input.appointmentId, "completed");
      else updateAppointmentStatus(input.appointmentId, "in_consultation");

      recordAudit(
        "consultation.saved",
        "consultation",
        getPatientName(appointment.patientId),
        `Consultation saved as ${input.status}.`,
      );
      if (!savedConsultation) throw new Error("Consultation could not be saved");
      return savedConsultation;
    }

    function setConversationMode(conversationId: string, mode: ConversationMode) {
      setConversations((current) =>
        current.map((conversation) =>
          conversation.id === conversationId
            ? {
                ...conversation,
                mode,
                state: mode === "human" ? "handoff" : conversation.state,
                assignedTo: mode === "human" ? userProfile.name : undefined,
                unreadCount: 0,
              }
            : conversation,
        ),
      );
      const conversation = conversations.find((item) => item.id === conversationId);
      recordAudit(
        "conversation.mode_changed",
        "conversation",
        conversation?.waName ?? conversationId,
        `Conversation moved to ${mode} mode.`,
      );
    }

    function updateConversationStatus(conversationId: string, status: ConversationStatus) {
      setConversations((current) =>
        current.map((conversation) =>
          conversation.id === conversationId ? { ...conversation, status, unreadCount: 0 } : conversation,
        ),
      );
      const conversation = conversations.find((item) => item.id === conversationId);
      recordAudit(
        "conversation.status_updated",
        "conversation",
        conversation?.waName ?? conversationId,
        `Conversation status changed to ${status}.`,
      );
    }

    function sendStaffMessage(input: SendStaffMessageInput) {
      const message: Message = {
        id: `msg-${Date.now()}`,
        conversationId: input.conversationId,
        role: "staff",
        content: input.content.trim(),
        createdAt: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
        isRead: true,
      };

      setMessages((current) => [...current, message]);
      setConversations((current) =>
        current.map((conversation) =>
          conversation.id === input.conversationId
            ? {
                ...conversation,
                mode: "human",
                state: "handoff",
                status: "active",
                assignedTo: userProfile.name,
                lastMessageAt: message.createdAt,
                unreadCount: 0,
              }
            : conversation,
        ),
      );

      recordAudit("message.staff_saved", "conversation", input.conversationId, "Staff reply saved locally.");
      return message;
    }

    function updateReminderStatus(reminderId: string, status: ReminderStatus) {
      setReminders((current) =>
        current.map((reminder) =>
          reminder.id === reminderId
            ? {
                ...reminder,
                status,
                sentAt: status === "sent" ? new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) : reminder.sentAt,
                errorMessage: status === "failed" ? reminder.errorMessage ?? "Manual failure recorded." : undefined,
              }
            : reminder,
        ),
      );
      const reminder = reminders.find((item) => item.id === reminderId);
      recordAudit(
        "reminder.status_updated",
        "reminder",
        reminder?.type ?? reminderId,
        `Reminder status changed to ${status}.`,
      );
    }

    function toggleNotificationSetting(key: keyof NotificationSettings) {
      setNotificationSettings((current) => ({ ...current, [key]: !current[key] }));
      recordAudit("settings.notification_toggled", "settings", String(key), "Notification setting changed.");
    }

    function updateClinicProfile(input: ClinicProfileInput) {
      setClinicProfile((current) => ({
        ...current,
        name: input.name.trim(),
        phone: input.phone.trim(),
        address: input.address.trim(),
        city: input.city.trim(),
        website: input.website?.trim() || undefined,
        maxAdvanceBookingDays: input.maxAdvanceBookingDays,
      }));
      recordAudit("clinic.profile_updated", "clinic", input.name, "Clinic profile details updated.");
    }

    function setConfirmationMode(mode: Clinic["confirmationMode"]) {
      setClinicProfile((current) => ({ ...current, confirmationMode: mode }));
      recordAudit("clinic.confirmation_mode_updated", "clinic", clinicProfile.name, `Confirmation mode set to ${mode}.`);
    }

    function setWhatsappStatus(status: Clinic["whatsappStatus"]) {
      setClinicProfile((current) => ({ ...current, whatsappStatus: status }));
      recordAudit("clinic.whatsapp_status_updated", "clinic", clinicProfile.name, `WhatsApp status set to ${status}.`);
    }

    function addClinicUser(input: AddClinicUserInput) {
      const user: ClinicUser = {
        id: `u-${Date.now()}`,
        name: input.name.trim(),
        username: input.username.trim(),
        role: input.role,
        status: "active",
        lastSeen: "Not yet logged in",
      };
      setClinicUsers((current) => [...current, user]);
      recordAudit("user.created", "user", user.name, `${user.role} user added.`);
      return user;
    }

    function toggleClinicUserStatus(userId: string) {
      const user = clinicUsers.find((item) => item.id === userId);
      setClinicUsers((current) =>
        current.map((item) =>
          item.id === userId ? { ...item, status: item.status === "active" ? "inactive" : "active" } : item,
        ),
      );
      if (user) recordAudit("user.status_toggled", "user", user.name, "User active state changed.");
    }

    function updateAppointmentStatus(appointmentId: string, status: AppointmentStatus) {
      setAppointments((current) =>
        current.map((appointment) =>
          appointment.id === appointmentId ? { ...appointment, status } : appointment,
        ),
      );

      if (status === "completed") updateQueueStatus(appointmentId, "completed");
      if (status === "no_show") updateQueueStatus(appointmentId, "no_show");
      if (status === "in_consultation") updateQueueStatus(appointmentId, "serving");
      if (status === "arrived" || status === "confirmed") updateQueueStatus(appointmentId, "waiting");
      const appointment = appointments.find((item) => item.id === appointmentId);
      if (appointment) {
        recordAudit(
          "appointment.status_changed",
          "appointment",
          `Token #${appointment.token}`,
          `Appointment status changed to ${status}.`,
        );
      }
    }

    function updateQueueStatus(appointmentId: string, status: QueueToken["status"]) {
      setQueueTokens((current) =>
        current.map((token) => {
          if (status === "serving" && token.appointmentId !== appointmentId && token.status === "serving") {
            return { ...token, status: "waiting" };
          }

          return token.appointmentId === appointmentId ? { ...token, status } : token;
        }),
      );
    }

    // ⚡ Bolt: Use O(1) Map lookups for frequently accessed getters instead of O(n) array `.find()`
    const patientsMap = new Map(patients.map(p => [p.id, p]));
    const doctorsMap = new Map(doctors.map(d => [d.id, d]));
    const appointmentsMap = new Map(appointments.map(a => [a.id, a]));
    const consultationsMap = new Map(consultations.map(c => [c.appointmentId, c]));

    function getPatientName(patientId: string) {
      return patientsMap.get(patientId)?.name ?? "Unknown patient";
    }

    function getPatientCode(patientId: string) {
      return patientsMap.get(patientId)?.code ?? "KDC-00000";
    }

    function getDoctorName(doctorId: string) {
      return doctorsMap.get(doctorId)?.name ?? "Unassigned doctor";
    }

    function getAppointmentById(appointmentId: string) {
      return appointmentsMap.get(appointmentId);
    }

    function getConsultationByAppointmentId(appointmentId: string) {
      return consultationsMap.get(appointmentId);
    }

    function getMessagesForConversation(conversationId: string) {
      return messages.filter((message) => message.conversationId === conversationId);
    }

    return {
      clinic: clinicProfile,
      userProfile,
      clinicUsers,
      doctors,
      services,
      frontDeskActions,
      patients,
      appointments,
      queueTokens,
      consultations,
      conversations,
      messages,
      reminders,
      notificationSettings,
      auditLogs,
      addPatient,
      addAppointment,
      addDoctor,
      updateDoctorStatus,
      addService,
      toggleService,
      saveConsultation,
      setConversationMode,
      updateConversationStatus,
      sendStaffMessage,
      updateReminderStatus,
      toggleNotificationSetting,
      updateClinicProfile,
      setConfirmationMode,
      setWhatsappStatus,
      addClinicUser,
      toggleClinicUserStatus,
      updateAppointmentStatus,
      updateQueueStatus,
      getPatientName,
      getPatientCode,
      getDoctorName,
      getAppointmentById,
      getConsultationByAppointmentId,
      getMessagesForConversation,
    };
  }, [
    appointments,
    auditLogs,
    clinicProfile,
    clinicUsers,
    consultations,
    conversations,
    doctors,
    messages,
    notificationSettings,
    patients,
    queueTokens,
    reminders,
    services,
  ]);

  return <ClinicDataContext.Provider value={value}>{children}</ClinicDataContext.Provider>;
}

export function useClinicData() {
  const context = useContext(ClinicDataContext);
  if (!context) throw new Error("useClinicData must be used inside ClinicDataProvider");
  return context;
}
