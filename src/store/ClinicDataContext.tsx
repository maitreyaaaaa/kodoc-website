import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import {
  appointments as initialAppointments,
  clinic,
  doctors as initialDoctors,
  frontDeskActions,
  patients as initialPatients,
  queueTokens as initialQueueTokens,
  services as initialServices,
  userProfile,
} from "../data/mockClinic";
import type {
  Appointment,
  AppointmentSource,
  AppointmentStatus,
  Doctor,
  DoctorStatus,
  Patient,
  QueueToken,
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

interface ClinicDataContextValue {
  clinic: typeof clinic;
  userProfile: typeof userProfile;
  doctors: Doctor[];
  services: Service[];
  frontDeskActions: typeof frontDeskActions;
  patients: Patient[];
  appointments: Appointment[];
  queueTokens: QueueToken[];
  addPatient: (input: NewPatientInput) => Patient;
  addAppointment: (input: NewAppointmentInput) => Appointment;
  addDoctor: (input: NewDoctorInput) => Doctor;
  updateDoctorStatus: (doctorId: string, status: DoctorStatus) => void;
  addService: (input: NewServiceInput) => Service;
  toggleService: (serviceId: string) => void;
  updateAppointmentStatus: (appointmentId: string, status: AppointmentStatus) => void;
  updateQueueStatus: (appointmentId: string, status: QueueToken["status"]) => void;
  getPatientName: (patientId: string) => string;
  getPatientCode: (patientId: string) => string;
  getDoctorName: (doctorId: string) => string;
  getAppointmentById: (appointmentId: string) => Appointment | undefined;
}

const ClinicDataContext = createContext<ClinicDataContextValue | null>(null);

export function ClinicDataProvider({ children }: { children: ReactNode }) {
  const [doctors, setDoctors] = useState<Doctor[]>(initialDoctors);
  const [services, setServices] = useState<Service[]>(initialServices);
  const [patients, setPatients] = useState<Patient[]>(initialPatients);
  const [appointments, setAppointments] = useState<Appointment[]>(initialAppointments);
  const [queueTokens, setQueueTokens] = useState<QueueToken[]>(initialQueueTokens);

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

    return {
      clinic,
      userProfile,
      doctors,
      services,
      frontDeskActions,
      patients,
      appointments,
      queueTokens,
      addPatient,
      addAppointment,
      addDoctor,
      updateDoctorStatus,
      addService,
      toggleService,
      updateAppointmentStatus,
      updateQueueStatus,
      getPatientName,
      getPatientCode,
      getDoctorName,
      getAppointmentById,
    };
  }, [appointments, doctors, patients, queueTokens, services]);

  return <ClinicDataContext.Provider value={value}>{children}</ClinicDataContext.Provider>;
}

export function useClinicData() {
  const context = useContext(ClinicDataContext);
  if (!context) throw new Error("useClinicData must be used inside ClinicDataProvider");
  return context;
}
