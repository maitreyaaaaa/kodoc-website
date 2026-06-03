import { FormEvent, useState } from "react";
import { Stethoscope } from "lucide-react";
import { doctorStatusLabel } from "../lib/status";
import { useClinicData } from "../store/ClinicDataContext";
import type { DoctorStatus } from "../types/clinic";

const statusOptions: DoctorStatus[] = ["available", "busy", "on_break", "off_duty"];

export function DoctorsPage() {
  const { doctors, addDoctor, updateDoctorStatus } = useClinicData();
  const [form, setForm] = useState({
    name: "",
    specialty: "",
    workingWindow: "09:00 AM - 02:00 PM",
    slotDuration: "15",
    consultationFee: "600",
  });
  const [message, setMessage] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const slotDuration = Number(form.slotDuration);
    const consultationFee = Number(form.consultationFee);

    if (!form.name.trim() || !form.specialty.trim() || !Number.isFinite(slotDuration) || !Number.isFinite(consultationFee)) {
      setMessage("Enter doctor name, specialty, slot duration, and fee.");
      return;
    }

    const doctor = addDoctor({
      name: form.name,
      specialty: form.specialty,
      workingWindow: form.workingWindow,
      slotDuration,
      consultationFee,
    });
    setMessage(`${doctor.name} added to clinic setup.`);
    setForm({
      name: "",
      specialty: "",
      workingWindow: "09:00 AM - 02:00 PM",
      slotDuration: "15",
      consultationFee: "600",
    });
  }

  return (
    <section className="space-y-5">
      <div className="rounded-lg border border-clinic-line bg-white p-5 shadow-sm">
        <p className="text-xs font-semibold uppercase text-clinic-teal">Clinic setup</p>
        <h1 className="mt-2 text-2xl font-semibold text-clinic-ink text-balance">Doctors</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-clinic-muted text-pretty">
          Manage doctor availability basics for the dashboard, queue, and appointment booking flow.
        </p>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
        <section className="rounded-lg border border-clinic-line bg-white shadow-sm">
          <div className="border-b border-clinic-line px-4 py-3">
            <h2 className="text-base font-semibold text-clinic-ink">Doctor Setup</h2>
            <p className="text-sm text-clinic-muted">The detailed weekly schedule editor comes after this base.</p>
          </div>
          <div className="divide-y divide-clinic-line">
            {doctors.map((doctor) => (
              <article key={doctor.id} className="grid gap-4 p-4 md:grid-cols-[1fr_180px] md:items-center">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-clinic-ink">{doctor.name}</h3>
                    <span className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600">
                      {doctor.specialty}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-clinic-muted">
                    {doctor.workingWindow} · {doctor.slotDuration} min slots · Rs {doctor.consultationFee}
                  </p>
                  <p className="mt-1 text-xs tabular-nums text-clinic-muted">{doctor.queueCount} patients queued today</p>
                </div>
                <select
                  value={doctor.status}
                  onChange={(event) => updateDoctorStatus(doctor.id, event.target.value as DoctorStatus)}
                  className="min-h-10 rounded-md border border-clinic-line bg-slate-50 px-3 text-sm outline-none focus:border-clinic-teal"
                  aria-label={`Update status for ${doctor.name}`}
                >
                  {statusOptions.map((status) => (
                    <option key={status} value={status}>
                      {doctorStatusLabel[status]}
                    </option>
                  ))}
                </select>
              </article>
            ))}
          </div>
        </section>

        <section className="rounded-lg border border-clinic-line bg-white p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-md bg-teal-50 text-clinic-teal">
              <Stethoscope className="size-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-clinic-ink">Add Doctor</h2>
              <p className="text-sm text-clinic-muted">Base fields for V1 setup.</p>
            </div>
          </div>

          <form className="mt-5 space-y-3" onSubmit={handleSubmit}>
            <input
              value={form.name}
              onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
              className="min-h-10 w-full rounded-md border border-clinic-line px-3 text-sm outline-none focus:border-clinic-teal"
              placeholder="Doctor name"
              aria-label="Doctor name"
            />
            <input
              value={form.specialty}
              onChange={(event) => setForm((current) => ({ ...current, specialty: event.target.value }))}
              className="min-h-10 w-full rounded-md border border-clinic-line px-3 text-sm outline-none focus:border-clinic-teal"
              placeholder="Specialty"
              aria-label="Specialty"
            />
            <input
              value={form.workingWindow}
              onChange={(event) => setForm((current) => ({ ...current, workingWindow: event.target.value }))}
              className="min-h-10 w-full rounded-md border border-clinic-line px-3 text-sm outline-none focus:border-clinic-teal"
              placeholder="Working window"
              aria-label="Working window"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                value={form.slotDuration}
                onChange={(event) => setForm((current) => ({ ...current, slotDuration: event.target.value }))}
                className="min-h-10 rounded-md border border-clinic-line px-3 text-sm outline-none focus:border-clinic-teal"
                placeholder="Slot min"
                aria-label="Slot duration"
                inputMode="numeric"
              />
              <input
                value={form.consultationFee}
                onChange={(event) => setForm((current) => ({ ...current, consultationFee: event.target.value }))}
                className="min-h-10 rounded-md border border-clinic-line px-3 text-sm outline-none focus:border-clinic-teal"
                placeholder="Fee"
                aria-label="Consultation fee"
                inputMode="numeric"
              />
            </div>
            {message ? <p className="rounded-md bg-slate-50 p-2 text-sm text-clinic-muted">{message}</p> : null}
            <button type="submit" className="min-h-10 w-full rounded-md bg-clinic-teal px-4 text-sm font-semibold text-white">
              Add doctor
            </button>
          </form>
        </section>
      </div>
    </section>
  );
}
