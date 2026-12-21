"use client";

import { useMemo, useState } from "react";
import { Search, ArrowRight, Menu, X, CarFront, MapPin, Gauge, Fuel, ShieldCheck } from "lucide-react";

const cars = [
  { id: 1, name: "Toyota Harrier", year: 2018, price: 2850000, location: "Nyali, Mombasa", mileage: "68,000 km", fuel: "Petrol", type: "SUV", image: "https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?auto=format&fit=crop&w=1000&q=85", tag: "Featured" },
  { id: 2, name: "Mazda CX-5", year: 2019, price: 2650000, location: "Mombasa", mileage: "54,000 km", fuel: "Petrol", type: "SUV", image: "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1000&q=85", tag: "Featured" },
  { id: 3, name: "Toyota Fielder", year: 2017, price: 1480000, location: "Changamwe, Mombasa", mileage: "81,000 km", fuel: "Petrol", type: "Wagon", image: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1000&q=85", tag: "Available" },
  { id: 4, name: "Subaru Forester", year: 2018, price: 2350000, location: "Ganjoni, Mombasa", mileage: "72,000 km", fuel: "Petrol", type: "SUV", image: "https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=1000&q=85", tag: "Available" },
  { id: 5, name: "Toyota Prado", year: 2016, price: 5350000, location: "Shimanzi, Mombasa", mileage: "96,000 km", fuel: "Diesel", type: "SUV", image: "https://images.unsplash.com/photo-1519245659620-e859806a8d3b?auto=format&fit=crop&w=1000&q=85", tag: "Premium" },
  { id: 6, name: "Honda Vezel", year: 2020, price: 2250000, location: "Mwembe Tayari, Mombasa", mileage: "49,000 km", fuel: "Hybrid", type: "SUV", image: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1000&q=85", tag: "Available" },
];

const money = (n: number) => "KSh " + n.toLocaleString("en-KE");
const contact = "https://wa.me/254700000000?text=Hello%20KETAM%20MOTORS";

export default function Home() {
  const [query, setQuery] = useState("");
  const [type, setType] = useState("All");
  const [mobileOpen, setMobileOpen] = useState(false);
  const filtered = useMemo(() => cars.filter(c =>
    (c.name.toLowerCase().includes(query.toLowerCase()) || c.location.toLowerCase().includes(query.toLowerCase())) &&
    (type === "All" || c.type === type)
  ), [query, type]);

  return <main>
    <header className="header">
      <a className="brand" href="#"><span className="brand-mark"><CarFront size={25}/></span><span><b>KETAM</b><small>MOTORS</small></span></a>
      <nav className={mobileOpen ? "nav nav-open" : "nav"}>
        <a href="#cars" onClick={() => setMobileOpen(false)}>Collection</a>
        <a href="#about" onClick={() => setMobileOpen(false)}>Our approach</a>
        <a href="#dealers" onClick={() => setMobileOpen(false)}>Dealers</a>
        <a className="nav-cta" href={contact} target="_blank" rel="noreferrer">Private enquiry <ArrowRight size={16}/></a>
      </nav>
      <button className="menu-btn" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle menu">{mobileOpen ? <X/> : <Menu/>}</button>
    </header>

    <section className="hero">
      <div className="hero-shade"/>
      <div className="hero-content">
        <div className="eyebrow"><span/> KENYA · CURATED AUTOMOTIVE MARKETPLACE</div>
        <h1>Drive something<br/><em>exceptional.</em></h1>
        <p>A considered collection of pre-owned vehicles, introduced by trusted dealers.</p>
        <a href="#cars" className="hero-btn">Discover the collection <ArrowRight size={18}/></a>
      </div>
      <div className="hero-bottom"><span>TRUST MOVES US.</span><span>MOMBASA · KENYA</span></div>
    </section>

    <section className="collection section" id="cars">
      <div className="section-heading"><div><div className="eyebrow dark">THE COLLECTION</div><h2>Selected vehicles</h2></div><span className="collection-note">Mombasa selection</span></div>
      <div className="searchbar"><Search size={19}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search marque, model or location"/><div className="filter-wrap"><select value={type} onChange={e => setType(e.target.value)}><option value="All">All vehicles</option><option value="SUV">SUV</option><option value="Wagon">Wagon</option></select></div></div>
      <div className="results-line">{filtered.length} VEHICLES <span>Preview collection · Listings subject to approval</span></div>
      <div className="car-grid">{filtered.map(car => <article className="car-card" key={car.id}>
        <div className="car-photo"><img src={car.image} alt={car.name}/><span className="car-tag">{car.tag}</span></div>
        <div className="car-info"><div className="car-year">{car.year} <span>·</span> {car.type}</div><h3>{car.name}</h3><div className="car-price">{money(car.price)}</div><div className="car-specs"><span><Gauge size={14}/>{car.mileage}</span><span><Fuel size={14}/>{car.fuel}</span></div><div className="car-location"><MapPin size={14}/>{car.location}</div><a className="car-action" href={`${contact}%20-%20I%20am%20interested%20in%20the%20${encodeURIComponent(car.year + " " + car.name)}`} target="_blank" rel="noreferrer">Request details <ArrowRight size={16}/></a></div>
      </article>)}</div>
      {filtered.length === 0 && <div className="empty">No matching vehicles.</div>}
    </section>

    <section className="approach section" id="about"><div className="approach-copy"><div className="eyebrow dark">THE KETAM STANDARD</div><h2>Confidence, at every step.</h2><p>We connect you with reviewed dealers and help arrange your viewing. Independent inspection and document checks are always encouraged.</p><a href={contact} target="_blank" rel="noreferrer" className="text-link">Speak with our team <ArrowRight size={16}/></a></div><div className="approach-points"><div><span>01</span><b>Reviewed partners</b></div><div><span>02</span><b>Considered listings</b></div><div><span>03</span><b>Personal assistance</b></div></div></section>

    <section className="dealer-band" id="dealers"><div><div className="eyebrow">FOR SELECTED DEALERS</div><h2>Meet your next<br/>serious buyer.</h2><p>Join our dealer network and present your vehicles to buyers across Kenya.</p><a href={contact + "%20-%20I%20am%20interested%20in%20becoming%20a%20dealer%20partner"} target="_blank" rel="noreferrer" className="dealer-btn">Enquire about partnership <ArrowRight size={17}/></a></div><div className="dealer-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><CarFront size={112} strokeWidth={1}/><span>TRUST MOVES US.</span></div></section>

    <footer><a className="brand footer-brand" href="#"><span className="brand-mark"><CarFront size={23}/></span><span><b>KETAM</b><small>MOTORS</small></span></a><p>Trust Moves Us.</p><small>© {new Date().getFullYear()} KETAM MOTORS</small></footer>
  </main>;
}
