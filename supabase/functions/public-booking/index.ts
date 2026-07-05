import { createClient } from "https://esm.sh/@supabase/supabase-js@2.107.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function error(status: number, code: string, message: string) {
  return json(status, { error: { code, message } });
}

function requireEnv(name: string) {
  const value = Deno.env.get(name);
  if (!value) throw new Error(`${name} is not configured`);
  return value;
}

function addMinutes(time: string, minutes: number) {
  const [hour, minute] = time.split(":").map(Number);
  const date = new Date(Date.UTC(2000, 0, 1, hour, minute + minutes));
  return date.toISOString().slice(11, 16);
}

function slotsBetween(start: string, end: string, step: number) {
  const slots: string[] = [];
  let current = start.slice(0, 5);
  while (current < end.slice(0, 5)) {
    if (addMinutes(current, step) <= end.slice(0, 5)) slots.push(current);
    current = addMinutes(current, step);
  }
  return slots;
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  let supabase;
  try {
    supabase = createClient(requireEnv("SUPABASE_URL"), requireEnv("SUPABASE_SERVICE_ROLE_KEY"), {
      auth: { persistSession: false },
    });
  } catch (_envError) {
    return error(500, "missing_env", "Supabase function environment is not configured.");
  }

  const url = new URL(request.url);
  const parts = url.pathname.split("/").filter(Boolean);
  const idx = parts.findIndex((part) => part === "public-booking");
  const rest = idx >= 0 ? parts.slice(idx + 1) : [];

  if (request.method === "GET" && rest[0] === "clinic" && rest[1]) {
    const clinicId = rest[1];
    const { data: clinic, error: clinicError } = await supabase
      .from("clinics")
      .select("id, name, slug, phone, address, city, logo_url, settings, is_active")
      .eq("id", clinicId)
      .eq("is_active", true)
      .single();

    if (clinicError || !clinic) return error(404, "clinic_not_found", "Clinic was not found.");

    const [{ data: doctors }, { data: services }] = await Promise.all([
      supabase
        .from("doctors")
        .select("id, full_name, specialization, qualification, bio, avatar_url, consultation_fee, slot_duration")
        .eq("clinic_id", clinicId)
        .eq("is_active", true)
        .order("full_name"),
      supabase
        .from("services")
        .select("id, name, description, duration, price")
        .eq("clinic_id", clinicId)
        .eq("is_active", true)
        .order("name"),
    ]);

    return json(200, { data: { clinic, doctors: doctors ?? [], services: services ?? [] } });
  }

  if (request.method === "GET" && rest[0] === "slots") {
    const clinicId = url.searchParams.get("clinicId");
    const doctorId = url.searchParams.get("doctorId");
    const serviceId = url.searchParams.get("serviceId");
    const date = url.searchParams.get("date");

    if (!clinicId || !doctorId || !serviceId || !date) {
      return error(422, "validation_error", "clinicId, doctorId, serviceId, and date are required.");
    }

    const dayOfWeek = new Date(`${date}T00:00:00.000Z`).getUTCDay();
    const [{ data: doctor }, { data: service }, { data: schedule }, { data: appointments }] = await Promise.all([
      supabase
        .from("doctors")
        .select("id, clinic_id, slot_duration, buffer_time, is_active")
        .eq("id", doctorId)
        .eq("clinic_id", clinicId)
        .eq("is_active", true)
        .single(),
      supabase
        .from("services")
        .select("id, clinic_id, duration, is_active")
        .eq("id", serviceId)
        .eq("clinic_id", clinicId)
        .eq("is_active", true)
        .single(),
      supabase
        .from("doctor_schedules")
        .select("start_time, end_time, is_working")
        .eq("doctor_id", doctorId)
        .eq("day_of_week", dayOfWeek)
        .maybeSingle(),
      supabase
        .from("appointments")
        .select("start_time, status")
        .eq("clinic_id", clinicId)
        .eq("doctor_id", doctorId)
        .eq("appointment_date", date)
        .not("status", "in", '("cancelled","no_show")'),
    ]);

    if (!doctor || !service || !schedule?.is_working) return json(200, { data: [] });

    const taken = new Set((appointments ?? []).map((appointment) => appointment.start_time.slice(0, 5)));
    const step = Math.max(service.duration, doctor.slot_duration) + doctor.buffer_time;
    const slots = slotsBetween(schedule.start_time, schedule.end_time, step)
      .filter((slot) => !taken.has(slot))
      .map((slot) => ({ time: slot, isAvailable: true }));

    return json(200, { data: slots });
  }

  if (request.method === "POST" && rest[0] === "appointments") {
    const body = await request.json().catch(() => null);
    const clinicId = typeof body?.clinicId === "string" ? body.clinicId : "";
    const doctorId = typeof body?.doctorId === "string" ? body.doctorId : "";
    const serviceId = typeof body?.serviceId === "string" ? body.serviceId : "";
    const appointmentDate = typeof body?.date === "string" ? body.date : "";
    const startTime = typeof body?.time === "string" ? body.time : "";
    const patientName = typeof body?.patient?.name === "string" ? body.patient.name.trim() : "";
    const patientPhone = typeof body?.patient?.phone === "string" ? body.patient.phone.trim() : "";
    const patientAge = Number(body?.patient?.age ?? 0);

    if (!clinicId || !doctorId || !serviceId || !appointmentDate || !startTime || !patientName || !patientPhone) {
      return error(422, "validation_error", "Clinic, doctor, service, slot, patient name, and phone are required.");
    }

    const { data: service } = await supabase
      .from("services")
      .select("id, duration, price, name")
      .eq("id", serviceId)
      .eq("clinic_id", clinicId)
      .eq("is_active", true)
      .single();

    if (!service) return error(404, "service_not_found", "Selected service is not available.");

    const endTime = addMinutes(startTime, service.duration);
    const { data: existingAppointment } = await supabase
      .from("appointments")
      .select("id")
      .eq("clinic_id", clinicId)
      .eq("doctor_id", doctorId)
      .eq("appointment_date", appointmentDate)
      .eq("start_time", startTime)
      .not("status", "in", '("cancelled","no_show")')
      .maybeSingle();

    if (existingAppointment) return error(409, "slot_taken", "This slot is no longer available.");

    const { data: patient } = await supabase
      .from("patients")
      .upsert(
        {
          clinic_id: clinicId,
          full_name: patientName,
          phone: patientPhone,
          age: Number.isFinite(patientAge) && patientAge > 0 ? patientAge : null,
          gender: "unknown",
        },
        { onConflict: "clinic_id,phone" },
      )
      .select("id, full_name, phone, patient_code")
      .single();

    if (!patient) return error(500, "patient_failed", "Could not create patient record.");

    const { data: appointment, error: appointmentError } = await supabase
      .from("appointments")
      .insert({
        clinic_id: clinicId,
        patient_id: patient.id,
        doctor_id: doctorId,
        service_id: serviceId,
        appointment_date: appointmentDate,
        start_time: startTime,
        end_time: endTime,
        source: "widget",
        status: "confirmed",
      })
      .select("id, appointment_date, start_time, status")
      .single();

    if (appointmentError || !appointment) return error(500, "booking_failed", "Could not create appointment.");

    const { data: token } = await supabase
      .from("queue_tokens")
      .select("token_number")
      .eq("appointment_id", appointment.id)
      .maybeSingle();

    await supabase.from("audit_logs").insert({
      clinic_id: clinicId,
      action: "appointment.widget_created",
      entity_type: "appointment",
      entity_id: appointment.id,
      entity_label: patient.full_name,
      detail: "Public website booking created.",
    });

    return json(201, {
      data: {
        bookingId: appointment.id,
        patientName: patient.full_name,
        patientCode: patient.patient_code,
        date: appointment.appointment_date,
        time: appointment.start_time,
        status: appointment.status,
        tokenNumber: token?.token_number ?? null,
      },
    });
  }

  return error(404, "not_found", "Endpoint not found.");
});

