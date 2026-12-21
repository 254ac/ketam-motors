"use client";

import { useMemo, useState } from "react";
import { Search, ShieldCheck, MapPin, Gauge, Fuel, ArrowRight, Menu, X, CarFront, BadgeCheck, Phone, ChevronDown } from "lucide-react";

const cars = [
  { id: 1, name: "Toyota Harrier", year: 2018, price: 2850000, location: "Nyali, Mombasa", mileage: "68,000 km", fuel: "Petrol", transmission: "Automatic", type: "SUV", image: "https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?auto=format&fit=crop&w=1000&q=85", tag: "Popular" },
  { id: 2, name: "Mazda CX-5", year: 2019, price: 2650000, location: "Mombasa", mileage: "54,000 km", fuel: "Petrol", transmission: "Automatic", type: "SUV", image: "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1000&q=85", tag: "Great value" },
  { id: 3, name: "Toyota Fielder", year: 2017, price: 1480000, location: "Changamwe, Mombasa", mileage: "81,000 km", fuel: "Petrol", transmission: "Automatic", type: "Wagon", image: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1000&q=85", tag: "Reliable choice" },
  { id: 4, name: "Subaru Forester", year: 2018, price: 2350000, location: "Ganjoni, Mombasa", mileage: "72,000 km", fuel: "Petrol", transmission: "Automatic", type: "SUV", image: "https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=1000&q=85", tag: "Just added" },
  { id: 5, name: "Toyota Prado", year: 2016, price: 5350000, location: "Shimanzi, Mombasa", mileage: "96,000 km", fuel: "Diesel", transmission: "Automatic", type: "SUV", image: "https://images.unsplash.com/photo-1519245659620-e859806a8d3b?auto=format&fit=crop&w=1000&q=85", tag: "Premium" },
  { id: 6, name: "Honda Vezel", year: 2020, price: 2250000, location: "Mwembe Tayari, Mombasa", mileage: "49,000 km", fuel: "Hybrid", transmission: "Automatic", type: "SUV", image: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1000&q=85", tag: "Fuel saver" },
];

const money = (n: number) => "KSh " + n.toLocaleString("en-KE");

export default function Home() {
  const [query, setQuery] = useState("");
  const [type, setType] = useState("All vehicles");
  const [mobileOpen, setMobileOpen] = useState(false);
  const filtered = useMemo(() => cars.filter(c => (c.name.toLowerCase().includes(query.toLowerCase()) || c.location.toLowerCase().includes(query.toLowerCase())) && (type === "All vehicles" || c.type === type)), [query, type]);

  return <main>
    <div className="topline">A more confident way to find your next car in Kenya.</div>
    <header className="header">
      <a className="brand" href="#"><span className="brand-mark"><CarFront size={25}/></span><span><b>KETAM</b><small>MOTORS</small></span></a>
      <nav className={mobileOpen ? "nav nav-open" : "nav"}>
        <a href="#cars" onClick={()=>setMobileOpen(false)}>Browse cars</a><a href="#how" onClick={()=>setMobileOpen(false)}>How it works</a><a href="#dealers" onClick={()=>setMobileOpen(false)}>For dealers</a>
        <a className="nav-cta" href="https://wa.me/254700000000?text=Hello%20KETAM%20MOTORS%2C%20I%20need%20help%20finding%20a%20car" target="_blank">Talk to us <ArrowRight size={16}/></a>
      </nav>
      <button className="menu-btn" onClick={()=>setMobileOpen(!mobileOpen)} aria-label="Toggle menu">{mobileOpen ? <X/> : <Menu/>}</button>
    </header>

    <section className="hero">
      <div className="hero-shade"/>
      <div className="hero-content">
        <div className="eyebrow"><span/> KENYA'S TRUSTED CAR MARKETPLACE</div>
        <h1>Your next car.<br/><em>More confidence.</em></h1>
        <p>Explore pre-owned cars from verified dealers, compare your options and take the next step with confidence.</p>
        <a href="#cars" className="hero-btn">Explore available cars <ArrowRight size={18}/></a>
        <div className="hero-proof"><ShieldCheck size={18}/> Dealer and listing checks. A better way to buy.</div>
      </div>
      <div className="hero-bottom"><span>BUILT AROUND TRUST</span><span>FROM MOMBASA · FOR KENYA</span></div>
    </section>

    <section className="trust-strip">
      <div><ShieldCheck/><span><b>Verified partners</b><small>Dealers reviewed by our team</small></span></div>
      <div><BadgeCheck/><span><b>Reviewed listings</b><small>Key details checked before publishing</small></span></div>
      <div><Phone/><span><b>Human assistance</b><small>We help arrange your next step</small></span></div>
    </section>

    <section className="inventory section" id="cars">
      <div className="section-heading"><div><div className="eyebrow dark">FIND YOUR DRIVE</div><h2>Explore available cars</h2><p>Start with our Mombasa collection. More locations coming soon.</p></div><a className="text-link" href="#dealers">List your vehicle <ArrowRight size={16}/></a></div>
      <div className="searchbar"><Search size={20}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search make, model or location..."/><div className="filter-wrap"><select value={type} onChange={e=>setType(e.target.value)}><option>All vehicles</option><option>SUV</option><option>Wagon</option></select><ChevronDown size={15}/></div></div>
      <div className="results-line">{filtered.length} VEHICLES <span>Illustrative preview inventory · Listings will be published after verification</span></div>
      <div className="car-grid">{filtered.map(car=><article className="car-card" key={car.id}>
        <div className="car-photo"><img src={car.image} alt={car.name}/><span className="car-tag">{car.tag}</span><span className="verified"><ShieldCheck size={13}/> Partner check</span></div>
        <div className="car-info"><div className="car-year">{car.year} MODEL <span>·</span> {car.type.toUpperCase()}</div><h3>{car.name}</h3><div className="car-price">{money(car.price)}</div><div className="car-specs"><span><Gauge size={15}/>{car.mileage}</span><span><Fuel size={15}/>{car.fuel}</span></div><div className="car-location"><MapPin size={15}/>{car.location}</div><a className="car-action" href={`https://wa.me/254700000000?text=${encodeURIComponent("Hello KETAM MOTORS, I am interested in the "+car.year+" "+car.name+". Please share more details.")}`} target="_blank">Enquire about this car <ArrowRight size={16}/></a></div>
      </article>)}</div>
      {filtered.length===0 && <div className="empty">No matching cars yet. Try another search.</div>}
    </section>

    <section className="how section" id="how"><div className="section-heading"><div><div className="eyebrow dark">SIMPLE. CLEAR. SUPPORTED.</div><h2>Buying with KETAM</h2><p>You stay in control. We help make the process clearer.</p></div></div><div className="steps"><div><span>01</span><h3>Find a car</h3><p>Browse available vehicles or tell us what you are looking for.</p></div><div><span>02</span><h3>Arrange a viewing</h3><p>We connect you with the dealer and help coordinate a viewing.</p></div><div><span>03</span><h3>Inspect and decide</h3><p>Check the car, verify its documents and arrange an independent inspection before paying.</p></div></div></section>

    <section className="dealer-band" id="dealers"><div><div className="eyebrow">DEALERS & CAR YARDS</div><h2>Good cars deserve<br/>the right buyers.</h2><p>Partner with KETAM MOTORS to reach serious buyers across Kenya. Submit your vehicles for review and let our team help connect the right enquiries.</p><a href="https://wa.me/254700000000?text=Hello%20KETAM%20MOTORS%2C%20I%20am%20a%20dealer%20interested%20in%20partnering." target="_blank" className="dealer-btn">Become a partner <ArrowRight size={17}/></a></div><div className="dealer-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><CarFront size={120} strokeWidth={1}/><span>TRUST MOVES US.</span></div></section>

    <footer><a className="brand footer-brand" href="#"><span className="brand-mark"><CarFront size={23}/></span><span><b>KETAM</b><small>MOTORS</small></span></a><p>Trust Moves Us.</p><small>© {new Date().getFullYear()} KETAM MOTORS. All rights reserved.</small><span className="footer-note">A Kenyan marketplace connecting buyers with verified vehicle dealers.</span></footer>
  </main>;
}