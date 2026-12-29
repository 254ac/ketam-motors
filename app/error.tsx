"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error("KETAM route error:", error); }, [error]);

  return (
    <main className="ketam-error-page">
      <section className="ketam-error-card">
        <span className="ketam-error-kicker">KETAM MOTORS · TEMPORARY ISSUE</span>
        <h1>We hit a temporary problem.</h1>
        <p>Your information has not been intentionally discarded. Please try loading this page again.</p>
        <div><button type="button" onClick={() => reset()}>Try again</button><Link href="/">Return to marketplace</Link></div>
      </section>
    </main>
  );
}
