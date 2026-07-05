import { useQuery } from "@tanstack/react-query";
import { supabase } from "../lib/supabase";
import { useAuth } from "../store/AuthContext";

function enabled(clinicId?: string | null) {
  return Boolean(supabase && clinicId);
}

export function useDoctorsQuery() {
  const { profile } = useAuth();
  return useQuery({
    queryKey: ["doctors", profile?.clinic_id],
    enabled: enabled(profile?.clinic_id),
    queryFn: async () => {
      const { data, error } = await supabase!
        .from("doctors")
        .select("id, full_name, specialization, consultation_fee, slot_duration, is_active")
        .eq("clinic_id", profile!.clinic_id)
        .order("full_name");
      if (error) throw error;
      return data;
    },
  });
}

export function useServicesQuery() {
  const { profile } = useAuth();
  return useQuery({
    queryKey: ["services", profile?.clinic_id],
    enabled: enabled(profile?.clinic_id),
    queryFn: async () => {
      const { data, error } = await supabase!
        .from("services")
        .select("id, name, duration, price, is_active")
        .eq("clinic_id", profile!.clinic_id)
        .order("name");
      if (error) throw error;
      return data;
    },
  });
}

export function usePatientsQuery() {
  const { profile } = useAuth();
  return useQuery({
    queryKey: ["patients", profile?.clinic_id],
    enabled: enabled(profile?.clinic_id),
    queryFn: async () => {
      const { data, error } = await supabase!
        .from("patients")
        .select("id, patient_code, full_name, phone, age, total_visits, no_show_count, last_visit_date")
        .eq("clinic_id", profile!.clinic_id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useAppointmentsQuery(date?: string) {
  const { profile } = useAuth();
  return useQuery({
    queryKey: ["appointments", profile?.clinic_id, date ?? "all"],
    enabled: enabled(profile?.clinic_id),
    queryFn: async () => {
      let query = supabase!
        .from("appointments")
        .select("id, appointment_date, start_time, end_time, source, status, patient_id, doctor_id, service_id")
        .eq("clinic_id", profile!.clinic_id)
        .order("appointment_date", { ascending: false })
        .order("start_time", { ascending: true });
      if (date) query = query.eq("appointment_date", date);
      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
  });
}

export function useQueueQuery(date?: string) {
  const { profile } = useAuth();
  return useQuery({
    queryKey: ["queue", profile?.clinic_id, date ?? "today"],
    enabled: enabled(profile?.clinic_id),
    queryFn: async () => {
      const queueDate = date ?? new Date().toISOString().slice(0, 10);
      const { data, error } = await supabase!
        .from("queue_tokens")
        .select("id, appointment_id, patient_id, doctor_id, token_date, token_number, status")
        .eq("clinic_id", profile!.clinic_id)
        .eq("token_date", queueDate)
        .order("token_number");
      if (error) throw error;
      return data;
    },
  });
}

export function useConsultationsQuery() {
  const { profile } = useAuth();
  return useQuery({
    queryKey: ["consultations", profile?.clinic_id],
    enabled: enabled(profile?.clinic_id),
    queryFn: async () => {
      const { data, error } = await supabase!
        .from("consultations")
        .select("id, appointment_id, patient_id, doctor_id, chief_complaint, diagnosis, status, created_at")
        .eq("clinic_id", profile!.clinic_id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useTodayDashboardQuery() {
  const appointments = useAppointmentsQuery(new Date().toISOString().slice(0, 10));
  const queue = useQueueQuery();
  return {
    isLoading: appointments.isLoading || queue.isLoading,
    error: appointments.error ?? queue.error,
    data: {
      appointments: appointments.data ?? [],
      queue: queue.data ?? [],
    },
  };
}

export function useReportsQuery() {
  const appointments = useAppointmentsQuery();
  return {
    isLoading: appointments.isLoading,
    error: appointments.error,
    data: appointments.data ?? [],
  };
}

