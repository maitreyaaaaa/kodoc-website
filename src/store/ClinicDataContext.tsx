import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import {
  appointments as initialAppointments,
  clinic,
  doctors,
  frontDeskActions,
  patients as initialPatients,
  queueTokens as initialQueueTokens,
  userProfile,
} from "../data/mockClinic";
import type { Appointment, AppointmentStatus, Patient, QueueToken } from "../types/clinic";

interface NewPatientInput {
  name: string;
  phone: string;
  age: number;
}

interface ClinicDataContextValue {
  clinic: typeof clinic;
  userProfile: typeof userProfile;
  doctors: typeof doctors;
  frontDeskActions: typeof frontDeskActions;
  patients: Patient[];
  appointments: Appointment[];
  queueTokens: QueueToken[];
  addPatient: (input: NewPatientInput) => Patient;
  updateAppointmentStatus: (appointmentId: string, status: AppointmentStatus) => void;
  updateQueueStatus: (appointmentId: string, status: QueueToken["status"]) => void;
  getPatientName: (patientId: string) => string;
  getPatientCode: (patientId: string) => string;
  getDoctorName: (doctorId: string) => string;
  getAppointmentById: (appointmentId: string) => Appointment | undefined;
}

const ClinicDataContext = createContext<ClinicDataContextValue | null>(null);

export function ClinicDataProvider({ children }: { children: ReactNode }) {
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
      frontDeskActions,
      patients,
      appointments,
      queueTokens,
      addPatient,
      updateAppointmentStatus,
      updateQueueStatus,
      getPatientName,
      getPatientCode,
      getDoctorName,
      getAppointmentById,
    };
  }, [appointments, patients, queueTokens]);

  return <ClinicDataContext.Provider value={value}>{children}</ClinicDataContext.Provider>;
}

export function useClinicData() {
  const context = useContext(ClinicDataContext);
  if (!context) throw new Error("useClinicData must be used inside ClinicDataProvider");
  return context;
}
