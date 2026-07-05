import Link from "next/link";

export function SiteNav({ clinicName = "Kodoc Clinic" }: { clinicName?: string }) {
  return (
    <header className="wrap nav">
      <Link className="brand" href="/">
        <span className="mark">K</span>
        <span>{clinicName}</span>
      </Link>
      <nav className="navlinks" aria-label="Clinic website navigation">
        <Link href="/doctors">Doctors</Link>
        <Link href="/services">Services</Link>
        <Link href="/book">Book appointment</Link>
      </nav>
    </header>
  );
}

