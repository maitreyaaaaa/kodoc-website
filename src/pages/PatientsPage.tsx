import { FormEvent, useMemo, useState } from "react";
import { Search, UserPlus } from "lucide-react";
import { PatientDocumentsPanel } from "../components/patients/PatientDocumentsPanel";
import { useClinicData } from "../store/ClinicDataContext";

export function PatientsPage() {
  const { patients, appointments, getDoctorName, getPatientName, addPatient } = useClinicData();
  const [query, setQuery] = useState("");
  const [selectedPatientId, setSelectedPatientId] = useState(patients[0]?.id ?? "");
  const [form, setForm] = useState({ name: "", phone: "", age: "" });
  const [message, setMessage] = useState("");

  const filteredPatients = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return patients;

    return patients.filter(
      (patient) =>
        patient.name.toLowerCase().includes(normalizedQuery) ||
        patient.phone.includes(normalizedQuery) ||
        patient.code.toLowerCase().includes(normalizedQuery),
    );
  }, [patients, query]);
  const selectedPatient = patients.find((patient) => patient.id === selectedPatientId) ?? filteredPatients[0];

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const age = Number(form.age);

    if (!form.name.trim() || !form.phone.trim() || !Number.isFinite(age) || age <= 0) {
      setMessage("Enter a patient name, phone number, and valid age.");
      return;
    }

    const patient = addPatient({ name: form.name, phone: form.phone, age });
    setForm({ name: "", phone: "", age: "" });
    setMessage(`${patient.name} added as ${patient.code}.`);
  }

  return (
    <section className="space-y-5">
      <div className="rounded-lg border border-clinic-line bg-white p-5 shadow-sm">
        <p className="text-xs font-semibold uppercase text-clinic-teal">Patient registry</p>
        <h1 className="mt-2 text-2xl font-semibold text-clinic-ink text-balance">Patients</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-clinic-muted text-pretty">
          Search patients by name, phone, or permanent clinic ID. New patients are added to shared mock state so the
          future Supabase shape is already represented.
        </p>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <section className="rounded-lg border border-clinic-line bg-white shadow-sm">
          <div className="border-b border-clinic-line p-4">
            <label className="flex items-center gap-2 rounded-md border border-clinic-line bg-slate-50 px-3">
              <Search className="size-4 text-slate-500" aria-hidden="true" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search name, phone, or patient ID"
                className="min-h-10 w-full bg-transparent text-sm outline-none"
                aria-label="Search patients"
              />
            </label>
          </div>

          <div className="divide-y divide-clinic-line">
            {filteredPatients.map((patient) => {
              const visits = appointments.filter((appointment) => appointment.patientId === patient.id);
              const lastVisit = visits.at(-1);

              return (
                <article key={patient.id} className="grid gap-3 p-4 md:grid-cols-[1fr_auto] md:items-center">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-sm font-semibold text-clinic-ink">{patient.name}</h2>
                      <span className="rounded-md bg-slate-100 px-2 py-1 text-xs tabular-nums text-slate-600">
                        {patient.code}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-clinic-muted">
                      {patient.phone} · {patient.age} years
                    </p>
                    <p className="mt-2 text-xs text-clinic-muted">
                      Last linked appointment:{" "}
                      {lastVisit ? `${lastVisit.time} with ${getDoctorName(lastVisit.doctorId)}` : "No appointment yet"}
                    </p>
                  </div>
                  <div className="text-left md:text-right">
                    <p className="text-2xl font-semibold tabular-nums text-clinic-ink">{visits.length}</p>
                    <p className="text-xs text-clinic-muted">appointments</p>
                    <button
                      type="button"
                      onClick={() => setSelectedPatientId(patient.id)}
                      className="mt-3 min-h-9 rounded-md border border-clinic-line bg-white px-3 text-xs font-semibold text-clinic-ink"
                    >
                      Documents
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {filteredPatients.length === 0 ? (
            <div className="p-8 text-center text-sm text-clinic-muted">No patients match this search.</div>
          ) : null}
        </section>

        <section className="rounded-lg border border-clinic-line bg-white p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-md bg-teal-50 text-clinic-teal">
              <UserPlus className="size-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-clinic-ink">Add Patient</h2>
              <p className="text-sm text-clinic-muted">Base intake fields only.</p>
            </div>
          </div>

          <form className="mt-5 space-y-3" onSubmit={handleSubmit}>
            <label className="block">
              <span className="text-xs font-semibold text-slate-600">Full name</span>
              <input
                value={form.name}
                onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                className="mt-1 min-h-10 w-full rounded-md border border-clinic-line px-3 text-sm outline-none focus:border-clinic-teal"
                placeholder="Patient name"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-600">Phone</span>
              <input
                value={form.phone}
                onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))}
                className="mt-1 min-h-10 w-full rounded-md border border-clinic-line px-3 text-sm outline-none focus:border-clinic-teal"
                placeholder="Mobile number"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-600">Age</span>
              <input
                value={form.age}
                onChange={(event) => setForm((current) => ({ ...current, age: event.target.value }))}
                className="mt-1 min-h-10 w-full rounded-md border border-clinic-line px-3 text-sm outline-none focus:border-clinic-teal"
                placeholder="Age"
                inputMode="numeric"
              />
            </label>

            {message ? <p className="rounded-md bg-slate-50 p-2 text-sm text-clinic-muted">{message}</p> : null}

            <button
              type="submit"
              className="inline-flex min-h-10 w-full items-center justify-center rounded-md bg-clinic-teal px-4 text-sm font-semibold text-white"
            >
              Add patient
            </button>
          </form>
        </section>

        {selectedPatient ? (
          <PatientDocumentsPanel patientId={selectedPatient.id} patientName={selectedPatient.name} />
        ) : null}
      </div>
    </section>
  );
}
