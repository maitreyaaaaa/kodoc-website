import { FormEvent, useMemo, useState } from "react";
import { ClipboardCheck, FileText } from "lucide-react";
import { StatusBadge } from "../components/shared/StatusBadge";
import { useClinicData } from "../store/ClinicDataContext";

const symptomOptions = [
  "fever",
  "cough",
  "cold",
  "headache",
  "body_pain",
  "fatigue",
  "nausea",
  "vomiting",
  "stomach_pain",
  "skin_rash",
  "breathlessness",
  "other",
];

const appointmentPriority = {
  in_consultation: 0,
  arrived: 1,
  completed: 2,
  scheduled: 3,
  confirmed: 4,
  no_show: 5,
  cancelled: 6,
};

export function ConsultationsPage() {
  const {
    appointments,
    consultations,
    getConsultationByAppointmentId,
    getDoctorName,
    getPatientCode,
    getPatientName,
    saveConsultation,
  } = useClinicData();

  const consultationAppointments = useMemo(
    () =>
      appointments
        .filter((appointment) => ["arrived", "in_consultation", "completed"].includes(appointment.status))
        .sort((left, right) => appointmentPriority[left.status] - appointmentPriority[right.status]),
    [appointments],
  );

  const [selectedAppointmentId, setSelectedAppointmentId] = useState(
    consultationAppointments[0]?.id ?? appointments[0]?.id ?? "",
  );
  const selectedAppointment = appointments.find((appointment) => appointment.id === selectedAppointmentId);
  const existingConsultation = selectedAppointment
    ? getConsultationByAppointmentId(selectedAppointment.id)
    : undefined;

  const [form, setForm] = useState(() => ({
    chiefComplaint: existingConsultation?.chiefComplaint ?? "",
    symptoms: existingConsultation?.symptoms ?? ["fever"],
    temperature: existingConsultation?.vitals.temperature ?? "",
    bloodPressure: existingConsultation?.vitals.bloodPressure ?? "",
    pulse: existingConsultation?.vitals.pulse ?? "",
    weight: existingConsultation?.vitals.weight ?? "",
    spo2: existingConsultation?.vitals.spo2 ?? "",
    diagnosis: existingConsultation?.diagnosis ?? "",
    clinicalNotes: existingConsultation?.clinicalNotes ?? "",
    prescription: existingConsultation?.prescription ?? "",
    followUpDate: existingConsultation?.followUpDate ?? "",
  }));
  const [message, setMessage] = useState("");

  function loadAppointment(appointmentId: string) {
    const consultation = getConsultationByAppointmentId(appointmentId);
    setSelectedAppointmentId(appointmentId);
    setForm({
      chiefComplaint: consultation?.chiefComplaint ?? "",
      symptoms: consultation?.symptoms ?? [],
      temperature: consultation?.vitals.temperature ?? "",
      bloodPressure: consultation?.vitals.bloodPressure ?? "",
      pulse: consultation?.vitals.pulse ?? "",
      weight: consultation?.vitals.weight ?? "",
      spo2: consultation?.vitals.spo2 ?? "",
      diagnosis: consultation?.diagnosis ?? "",
      clinicalNotes: consultation?.clinicalNotes ?? "",
      prescription: consultation?.prescription ?? "",
      followUpDate: consultation?.followUpDate ?? "",
    });
    setMessage("");
  }

  function toggleSymptom(symptom: string) {
    setForm((current) => ({
      ...current,
      symptoms: current.symptoms.includes(symptom)
        ? current.symptoms.filter((item) => item !== symptom)
        : [...current.symptoms, symptom],
    }));
  }

  function saveCurrentConsultation(status: "in_progress" | "completed") {
    if (!selectedAppointment) {
      setMessage("Choose an appointment before saving.");
      return;
    }

    if (!form.chiefComplaint.trim()) {
      setMessage("Chief complaint is required.");
      return;
    }

    if (status === "completed" && (!form.diagnosis.trim() || !form.prescription.trim())) {
      setMessage("Diagnosis and prescription are required to complete a consultation.");
      return;
    }

    const consultation = saveConsultation({
      appointmentId: selectedAppointment.id,
      chiefComplaint: form.chiefComplaint,
      symptoms: form.symptoms,
      vitals: {
        temperature: form.temperature,
        bloodPressure: form.bloodPressure,
        pulse: form.pulse,
        weight: form.weight,
        spo2: form.spo2,
      },
      diagnosis: form.diagnosis,
      clinicalNotes: form.clinicalNotes,
      prescription: form.prescription,
      followUpDate: form.followUpDate,
      status,
    });

    setMessage(
      status === "completed"
        ? `Consultation completed for ${getPatientName(consultation.patientId)}.`
        : `Draft saved for ${getPatientName(consultation.patientId)}.`,
    );
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    saveCurrentConsultation("in_progress");
  }

  const patientHistory = selectedAppointment
    ? consultations.filter((consultation) => consultation.patientId === selectedAppointment.patientId)
    : [];

  return (
    <section className="space-y-5">
      <div className="rounded-lg border border-clinic-line bg-white p-5 shadow-sm">
        <p className="text-xs font-semibold uppercase text-clinic-teal">Structured records</p>
        <h1 className="mt-2 text-2xl font-semibold text-clinic-ink text-balance">Consultations</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-clinic-muted text-pretty">
          Capture the medical context that Kodoc is built around: complaint, symptoms, vitals, diagnosis, prescription,
          and follow-up.
        </p>
      </div>

      <div className="grid gap-5 xl:grid-cols-[360px_minmax(0,1fr)]">
        <aside className="space-y-5">
          <section className="rounded-lg border border-clinic-line bg-white shadow-sm">
            <div className="border-b border-clinic-line px-4 py-3">
              <h2 className="text-base font-semibold text-clinic-ink">Today's Patients</h2>
              <p className="text-sm text-clinic-muted">Arrived, in consultation, or completed.</p>
            </div>
            <div className="divide-y divide-clinic-line">
              {consultationAppointments.map((appointment) => (
                <button
                  key={appointment.id}
                  type="button"
                  onClick={() => loadAppointment(appointment.id)}
                  className={`block w-full px-4 py-3 text-left ${
                    appointment.id === selectedAppointmentId ? "bg-teal-50" : "bg-white hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-clinic-ink">{getPatientName(appointment.patientId)}</p>
                      <p className="mt-1 text-xs text-clinic-muted">
                        #{appointment.token} · {appointment.time} · {getDoctorName(appointment.doctorId)}
                      </p>
                    </div>
                    <StatusBadge status={appointment.status} />
                  </div>
                </button>
              ))}
            </div>
          </section>

          <section className="rounded-lg border border-clinic-line bg-white p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-md bg-teal-50 text-clinic-teal">
                <FileText className="size-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-clinic-ink">Patient History</h2>
                <p className="text-sm text-clinic-muted">
                  {selectedAppointment ? getPatientCode(selectedAppointment.patientId) : "No patient selected"}
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              {patientHistory.length > 0 ? (
                patientHistory.map((consultation) => (
                  <article key={consultation.id} className="rounded-md border border-clinic-line p-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-clinic-ink">{consultation.chiefComplaint}</p>
                      <span className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600">
                        {consultation.status}
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-5 text-clinic-muted">
                      {consultation.diagnosis || "Diagnosis pending"}
                    </p>
                    <p className="mt-2 text-xs text-clinic-muted">{consultation.createdAt}</p>
                  </article>
                ))
              ) : (
                <p className="rounded-md border border-dashed border-clinic-line bg-slate-50 p-3 text-sm text-clinic-muted">
                  No consultation history for this patient yet.
                </p>
              )}
            </div>
          </section>
        </aside>

        <form className="rounded-lg border border-clinic-line bg-white p-5 shadow-sm" onSubmit={handleSubmit}>
          <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <h2 className="text-base font-semibold text-clinic-ink">Structured Consultation Form</h2>
              <p className="text-sm text-clinic-muted">
                {selectedAppointment
                  ? `${getPatientName(selectedAppointment.patientId)} · ${getDoctorName(selectedAppointment.doctorId)}`
                  : "Choose a patient"}
              </p>
            </div>
            {message ? <p className="rounded-md bg-slate-50 px-3 py-2 text-sm text-clinic-teal">{message}</p> : null}
          </div>

          <div className="mt-5 grid gap-4">
            <label>
              <span className="text-xs font-semibold text-slate-600">Chief complaint</span>
              <textarea
                value={form.chiefComplaint}
                onChange={(event) => setForm((current) => ({ ...current, chiefComplaint: event.target.value }))}
                className="mt-1 min-h-20 w-full rounded-md border border-clinic-line px-3 py-2 text-sm outline-none focus:border-clinic-teal"
                placeholder="Why did the patient come in?"
              />
            </label>

            <div>
              <p className="text-xs font-semibold text-slate-600">Symptoms</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {symptomOptions.map((symptom) => (
                  <button
                    key={symptom}
                    type="button"
                    onClick={() => toggleSymptom(symptom)}
                    className={`rounded-md px-3 py-2 text-xs font-medium ${
                      form.symptoms.includes(symptom)
                        ? "bg-clinic-teal text-white"
                        : "border border-clinic-line bg-white text-slate-600"
                    }`}
                  >
                    {symptom.replace("_", " ")}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-3 md:grid-cols-5">
              <input
                value={form.temperature}
                onChange={(event) => setForm((current) => ({ ...current, temperature: event.target.value }))}
                className="min-h-10 rounded-md border border-clinic-line px-3 text-sm outline-none focus:border-clinic-teal"
                placeholder="Temp"
                aria-label="Temperature"
              />
              <input
                value={form.bloodPressure}
                onChange={(event) => setForm((current) => ({ ...current, bloodPressure: event.target.value }))}
                className="min-h-10 rounded-md border border-clinic-line px-3 text-sm outline-none focus:border-clinic-teal"
                placeholder="BP"
                aria-label="Blood pressure"
              />
              <input
                value={form.pulse}
                onChange={(event) => setForm((current) => ({ ...current, pulse: event.target.value }))}
                className="min-h-10 rounded-md border border-clinic-line px-3 text-sm outline-none focus:border-clinic-teal"
                placeholder="Pulse"
                aria-label="Pulse"
              />
              <input
                value={form.weight}
                onChange={(event) => setForm((current) => ({ ...current, weight: event.target.value }))}
                className="min-h-10 rounded-md border border-clinic-line px-3 text-sm outline-none focus:border-clinic-teal"
                placeholder="Weight"
                aria-label="Weight"
              />
              <input
                value={form.spo2}
                onChange={(event) => setForm((current) => ({ ...current, spo2: event.target.value }))}
                className="min-h-10 rounded-md border border-clinic-line px-3 text-sm outline-none focus:border-clinic-teal"
                placeholder="SpO2"
                aria-label="SpO2"
              />
            </div>

            <label>
              <span className="text-xs font-semibold text-slate-600">Diagnosis</span>
              <input
                value={form.diagnosis}
                onChange={(event) => setForm((current) => ({ ...current, diagnosis: event.target.value }))}
                className="mt-1 min-h-10 w-full rounded-md border border-clinic-line px-3 text-sm outline-none focus:border-clinic-teal"
                placeholder="Clinical diagnosis"
              />
            </label>

            <label>
              <span className="text-xs font-semibold text-slate-600">Clinical notes</span>
              <textarea
                value={form.clinicalNotes}
                onChange={(event) => setForm((current) => ({ ...current, clinicalNotes: event.target.value }))}
                className="mt-1 min-h-24 w-full rounded-md border border-clinic-line px-3 py-2 text-sm outline-none focus:border-clinic-teal"
                placeholder="Examination findings and additional observations"
              />
            </label>

            <label>
              <span className="text-xs font-semibold text-slate-600">Prescription</span>
              <textarea
                value={form.prescription}
                onChange={(event) => setForm((current) => ({ ...current, prescription: event.target.value }))}
                className="mt-1 min-h-24 w-full rounded-md border border-clinic-line px-3 py-2 text-sm outline-none focus:border-clinic-teal"
                placeholder="Medicine, dosage, frequency, duration, instructions"
              />
            </label>

            <label>
              <span className="text-xs font-semibold text-slate-600">Follow-up date</span>
              <input
                value={form.followUpDate}
                onChange={(event) => setForm((current) => ({ ...current, followUpDate: event.target.value }))}
                className="mt-1 min-h-10 w-full rounded-md border border-clinic-line px-3 text-sm outline-none focus:border-clinic-teal"
                placeholder="YYYY-MM-DD"
              />
            </label>
          </div>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:justify-end">
            <button
              type="submit"
              className="inline-flex min-h-10 items-center justify-center rounded-md border border-clinic-line bg-white px-4 text-sm font-semibold text-clinic-ink"
            >
              Save draft
            </button>
            <button
              type="button"
              onClick={() => saveCurrentConsultation("completed")}
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md bg-clinic-teal px-4 text-sm font-semibold text-white"
            >
              <ClipboardCheck className="size-4" aria-hidden="true" />
              Complete consultation
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
