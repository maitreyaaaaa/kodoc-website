import { BookingWidget } from "../../components/BookingWidget";
import { SiteNav } from "../../components/SiteNav";
import { getClinicPayload } from "../../lib/bookingApi";

export default async function BookPage() {
  const payload = await getClinicPayload();

  return (
    <main className="page">
      <SiteNav clinicName={payload?.clinic.name} />
      <section className="wrap hero">
        <div>
          <p className="eyebrow">Online booking</p>
          <h1>Book your clinic appointment</h1>
          <p className="lead">
            Select a service, doctor, date, and slot. The booking appears in the clinic dashboard immediately after
            confirmation.
          </p>
        </div>
        <aside className="panel">
          {payload ? (
            <BookingWidget clinicId={payload.clinic.id} doctors={payload.doctors} services={payload.services} />
          ) : (
            <p className="notice">Booking is not configured yet. Add the clinic website environment values first.</p>
          )}
        </aside>
      </section>
    </main>
  );
}

