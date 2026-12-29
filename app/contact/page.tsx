import Link from "next/link";

export const metadata = { title: "Contact", description: "Contact KETAM MOTORS by phone or WhatsApp for vehicle enquiries, car requests and dealer support.", alternates: { canonical: "/contact" } };

export default function ContactPage() {
 return <main className="info-page"><header><Link href="/" className="info-brand">KETAM <span>MOTORS</span></Link><Link href="/">Back to marketplace</Link></header><article><p className="info-kicker">CONTACT</p><h1>Let's get you moving.</h1><p>Talk to the KETAM MOTORS team about a vehicle listing, a car request, a viewing or joining our dealer network.</p><div className="contact-actions"><a className="info-primary" href="https://wa.me/254796710100?text=Hello%20KETAM%20MOTORS" target="_blank" rel="noreferrer">Chat on WhatsApp</a><a className="info-secondary" href="tel:+254796710100">Call +254 796 710 100</a></div><h2>Marketplace operations</h2><p>Our marketplace is starting in Mombasa, Kenya. Contact us before travelling to view a vehicle so we can help confirm the latest availability and arrange the next step.</p><p className="info-note">Please do not send passwords, one-time codes, full identity-document scans or bank credentials through ordinary chat.</p></article></main>;
}
