import Link from "next/link";

export default function NotFound() {
  return (
    <main className="ketam-error-page">
      <section className="ketam-error-card">
        <span className="ketam-error-kicker">KETAM MOTORS</span>
        <h1>This page is unavailable.</h1>
        <p>The link may be incorrect, or the page may have moved.</p>
        <div><Link href="/">Return to marketplace</Link><Link href="/request-car">Request a vehicle</Link></div>
      </section>
    </main>
  );
}
