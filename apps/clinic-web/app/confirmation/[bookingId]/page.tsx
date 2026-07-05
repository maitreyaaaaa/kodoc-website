import Link from "next/link";
import { SiteNav } from "../../../components/SiteNav";

export default function ConfirmationPage({ params }: { params: { bookingId: string } }) {
  return (
    <main className="page">
      <SiteNav />
      <section className="wrap hero">
        <div className="panel">
          <p className="eyebrow">Booking confirmation</p>
          <h1>Your appointment request is recorded</h1>
          <p className="lead">Booking ID: {params.bookingId}</p>
          <Link className="button" href="/book">
            Book another appointment
          </Link>
        </div>
      </section>
    </main>
  );
}

