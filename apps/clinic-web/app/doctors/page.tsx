import { SiteNav } from "../../components/SiteNav";
import { getClinicPayload } from "../../lib/bookingApi";

export default async function DoctorsPage() {
  const payload = await getClinicPayload();

  return (
    <main className="page">
      <SiteNav clinicName={payload?.clinic.name} />
      <section className="wrap">
        <p className="eyebrow">Doctors</p>
        <h1>Doctors available at {payload?.clinic.name ?? "this clinic"}</h1>
        <div className="grid">
          {(payload?.doctors ?? []).map((doctor) => (
            <article className="card" key={doctor.id}>
              <h2>{doctor.full_name}</h2>
              <p className="muted">{doctor.specialization}</p>
              <p className="muted">{doctor.qualification}</p>
              <p>Rs {doctor.consultation_fee}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

