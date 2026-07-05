import Link from "next/link";
import { SiteNav } from "../../components/SiteNav";
import { getClinicPayload } from "../../lib/bookingApi";

export default async function ServicesPage() {
  const payload = await getClinicPayload();

  return (
    <main className="page">
      <SiteNav clinicName={payload?.clinic.name} />
      <section className="wrap">
        <p className="eyebrow">Services</p>
        <h1>Clinic services</h1>
        <div className="grid">
          {(payload?.services ?? []).map((service) => (
            <article className="card" key={service.id}>
              <h2>{service.name}</h2>
              <p className="muted">{service.description ?? `${service.duration} minute appointment`}</p>
              <p>Rs {service.price}</p>
            </article>
          ))}
        </div>
        <Link className="button" href="/book">
          Book appointment
        </Link>
      </section>
    </main>
  );
}

