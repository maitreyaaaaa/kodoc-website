import { FormEvent, useState } from "react";
import { ClipboardList } from "lucide-react";
import { useClinicData } from "../store/ClinicDataContext";

export function ServicesPage() {
  const { doctors, services, addService, getDoctorName, toggleService } = useClinicData();
  const [form, setForm] = useState({
    name: "",
    duration: "15",
    price: "600",
    assignedDoctorIds: doctors[0]?.id ? [doctors[0].id] : [],
  });
  const [message, setMessage] = useState("");

  function toggleDoctor(doctorId: string) {
    setForm((current) => ({
      ...current,
      assignedDoctorIds: current.assignedDoctorIds.includes(doctorId)
        ? current.assignedDoctorIds.filter((id) => id !== doctorId)
        : [...current.assignedDoctorIds, doctorId],
    }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const duration = Number(form.duration);
    const price = Number(form.price);

    if (!form.name.trim() || !Number.isFinite(duration) || !Number.isFinite(price) || form.assignedDoctorIds.length === 0) {
      setMessage("Enter service name, duration, price, and at least one doctor.");
      return;
    }

    const service = addService({
      name: form.name,
      duration,
      price,
      assignedDoctorIds: form.assignedDoctorIds,
    });
    setMessage(`${service.name} added to clinic services.`);
    setForm({ name: "", duration: "15", price: "600", assignedDoctorIds: doctors[0]?.id ? [doctors[0].id] : [] });
  }

  return (
    <section className="space-y-5">
      <div className="rounded-lg border border-clinic-line bg-white p-5 shadow-sm">
        <p className="text-xs font-semibold uppercase text-clinic-teal">Clinic setup</p>
        <h1 className="mt-2 text-2xl font-semibold text-clinic-ink text-balance">Services</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-clinic-muted text-pretty">
          Define appointment types, durations, prices, and which doctors can perform each service.
        </p>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
        <section className="rounded-lg border border-clinic-line bg-white shadow-sm">
          <div className="border-b border-clinic-line px-4 py-3">
            <h2 className="text-base font-semibold text-clinic-ink">Service Catalog</h2>
            <p className="text-sm text-clinic-muted">Used by the booking flow and future website widget.</p>
          </div>
          <div className="divide-y divide-clinic-line">
            {services.map((service) => (
              <article key={service.id} className="grid gap-4 p-4 md:grid-cols-[1fr_auto] md:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-clinic-ink">{service.name}</h3>
                    <span
                      className={`rounded-md px-2 py-1 text-xs font-medium ${
                        service.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {service.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-clinic-muted">
                    {service.duration} min · Rs {service.price} ·{" "}
                    {service.assignedDoctorIds.map((doctorId) => getDoctorName(doctorId)).join(", ")}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleService(service.id)}
                  className="min-h-10 rounded-md border border-clinic-line bg-white px-3 text-sm font-semibold text-clinic-ink"
                >
                  {service.isActive ? "Deactivate" : "Activate"}
                </button>
              </article>
            ))}
          </div>
        </section>

        <section className="rounded-lg border border-clinic-line bg-white p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-md bg-teal-50 text-clinic-teal">
              <ClipboardList className="size-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-clinic-ink">Add Service</h2>
              <p className="text-sm text-clinic-muted">Base service catalog entry.</p>
            </div>
          </div>

          <form className="mt-5 space-y-3" onSubmit={handleSubmit}>
            <input
              value={form.name}
              onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
              className="min-h-10 w-full rounded-md border border-clinic-line px-3 text-sm outline-none focus:border-clinic-teal"
              placeholder="Service name"
              aria-label="Service name"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                value={form.duration}
                onChange={(event) => setForm((current) => ({ ...current, duration: event.target.value }))}
                className="min-h-10 rounded-md border border-clinic-line px-3 text-sm outline-none focus:border-clinic-teal"
                placeholder="Duration"
                aria-label="Duration"
                inputMode="numeric"
              />
              <input
                value={form.price}
                onChange={(event) => setForm((current) => ({ ...current, price: event.target.value }))}
                className="min-h-10 rounded-md border border-clinic-line px-3 text-sm outline-none focus:border-clinic-teal"
                placeholder="Price"
                aria-label="Price"
                inputMode="numeric"
              />
            </div>
            <div className="rounded-md border border-clinic-line p-3">
              <p className="text-xs font-semibold text-slate-600">Doctors</p>
              <div className="mt-3 space-y-2">
                {doctors.map((doctor) => (
                  <label key={doctor.id} className="flex items-center gap-2 text-sm text-clinic-ink">
                    <input
                      type="checkbox"
                      checked={form.assignedDoctorIds.includes(doctor.id)}
                      onChange={() => toggleDoctor(doctor.id)}
                      className="size-4 accent-clinic-teal"
                    />
                    {doctor.name}
                  </label>
                ))}
              </div>
            </div>
            {message ? <p className="rounded-md bg-slate-50 p-2 text-sm text-clinic-muted">{message}</p> : null}
            <button type="submit" className="min-h-10 w-full rounded-md bg-clinic-teal px-4 text-sm font-semibold text-white">
              Add service
            </button>
          </form>
        </section>
      </div>
    </section>
  );
}
