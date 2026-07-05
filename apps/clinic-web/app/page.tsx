import Link from "next/link";
import { SiteNav } from "../components/SiteNav";
import { getClinicPayload } from "../lib/bookingApi";

export default async function HomePage() {
  const payload = await getClinicPayload();
  const clinic = payload?.clinic;

  return (
    <main className="page">
      <SiteNav clinicName={clinic?.name} />
      <section className="wrap hero">
        <div>
          <p className="eyebrow">Clinic appointments</p>
          <h1>{clinic?.name ?? "Your clinic website is almost ready"}</h1>
          <p className="lead">
            Book appointments online, choose a doctor, pick an available slot, and receive a clinic token without
            calling the front desk.
          </p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 24 }}>
            <Link className="button" href="/book">
              Book appointment
            </Link>
            <Link className="button secondary" href="/doctors">
              View doctors
            </Link>
          </div>
        </div>
        <aside className="panel">
          {payload ? (
            <>
              <h2>Today’s online booking</h2>
              <p className="muted">
                {payload.doctors.length} doctor(s) and {payload.services.length} service(s) are available for online
                booking.
              </p>
              <p className="muted">{clinic?.address}</p>
              <p className="muted">{clinic?.phone}</p>
            </>
          ) : (
            <p className="notice">
              Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_CLINIC_ID` to connect this website to a clinic.
            </p>
          )}
        </aside>
      </section>
      <section className="wrap grid">
        <article className="card">
          <h3>Pick a doctor</h3>
          <p className="muted">Patients choose from active doctors configured in Kodoc.</p>
        </article>
        <article className="card">
          <h3>Choose a slot</h3>
          <p className="muted">Availability comes from doctor schedules and existing appointments.</p>
        </article>
        <article className="card">
          <h3>Get a token</h3>
          <p className="muted">Confirmed bookings create appointment records and queue tokens.</p>
        </article>
      </section>
    </main>
  );
}

