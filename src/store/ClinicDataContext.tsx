import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import {
  appointments as initialAppointments,
  clinic,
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
  Consultation,
  ConsultationVitals,
  Conversation,
  ConversationMode,
  ConversationStatus,
  Doctor,
  DoctorStatus,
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

interface ClinicDataContextValue {
  clinic: typeof clinic;
  userProfile: typeof userProfile;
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

  const value = useMemo<ClinicDataContextValue>(() => {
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
      return doctor;
    }

    function updateDoctorStatus(doctorId: string, status: DoctorStatus) {
      setDoctors((current) =>
        current.map((doctor) => (doctor.id === doctorId ? { ...doctor, status } : doctor)),
      );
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
      return service;
    }

    function toggleService(serviceId: string) {
      setServices((current) =>
        current.map((service) =>
          service.id === serviceId ? { ...service, isActive: !service.isActive } : service,
        ),
      );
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
    }

    function updateConversationStatus(conversationId: string, status: ConversationStatus) {
      setConversations((current) =>
        current.map((conversation) =>
          conversation.id === conversationId ? { ...conversation, status, unreadCount: 0 } : conversation,
        ),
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
    }

    function toggleNotificationSetting(key: keyof NotificationSettings) {
      setNotificationSettings((current) => ({ ...current, [key]: !current[key] }));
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

    function getPatientName(patientId: string) {
      return patients.find((patient) => patient.id === patientId)?.name ?? "Unknown patient";
    }

    function getPatientCode(patientId: string) {
      return patients.find((patient) => patient.id === patientId)?.code ?? "KDC-00000";
    }

    function getDoctorName(doctorId: string) {
      return doctors.find((doctor) => doctor.id === doctorId)?.name ?? "Unassigned doctor";
    }

    function getAppointmentById(appointmentId: string) {
      return appointments.find((appointment) => appointment.id === appointmentId);
    }

    function getConsultationByAppointmentId(appointmentId: string) {
      return consultations.find((consultation) => consultation.appointmentId === appointmentId);
    }

    function getMessagesForConversation(conversationId: string) {
      return messages.filter((message) => message.conversationId === conversationId);
    }

    return {
      clinic,
      userProfile,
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
