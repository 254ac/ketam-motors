"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, ArrowRight, Menu, X, CarFront, MapPin, Gauge, Fuel, ShieldCheck, BadgeCheck, Headset, ClipboardCheck, Sparkles } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import KetamLoader from "@/components/KetamLoader";
import { withTimeout } from "@/lib/withTimeout";

type Vehicle = {
  id: string; make: string; model: string; trim: string | null; year: number;
  price_kes: number; mileage_km: number | null; fuel_type: string | null; transmission: string | null;
  body_type: string | null; location: string; county: string; image_urls: string[] | null; video_url: string | null; featured?: boolean; created_at: string;
};
const money = (n: number) => "KSh " + Number(n).toLocaleString("en-KE");
const contact = "https://wa.me/254796710100?text=Hello%20KETAM%20MOTORS";

function ShelfCard({ car, label }: { car: Vehicle; label: string }) {
  const title = car.make + " " + car.model + (car.trim ? " " + car.trim : "");
  return <a className="shelf-card" href={"/vehicle/" + car.id}><div className="shelf-card-image">{car.image_urls?.[0] ? <><img className="shelf-image-backdrop" src={car.image_urls[0]} alt="" aria-hidden="true"/><img className="shelf-image-main" src={car.image_urls[0]} alt={title}/></> : <div className="shelf-card-placeholder"><CarFront size={34}/></div>}<span>{label}</span></div><div className="shelf-card-copy"><small>{car.year} · {car.county}</small><b>{title}</b><strong>{money(car.price_kes)}</strong><em>Explore vehicle <ArrowRight size={14}/></em></div></a>;
}

function BrandMark({ size = 44 }: { size?: number }) {
  return <span className="brand-mark" style={{ width: size, height: size }} aria-hidden="true">
    <svg viewBox="0 0 48 48" width="72%" height="72%" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M24 3.5 42 10.8v13.1c0 10.2-6.5 17.2-18 21.1C12.5 41.1 6 34.1 6 23.9V10.8L24 3.5Z" stroke="currentColor" strokeWidth="2.2"/>
      <path d="M16 14v21m0-10.5 17-11M22 25l12 10" stroke="currentColor" strokeWidth="3.8" strokeLinecap="square" strokeLinejoin="miter"/>
      <path d="M9 39h30" stroke="#FF7139" strokeWidth="4" strokeLinecap="square"/>
    </svg>
  </span>;
}

export default function Home() {
  const [cars, setCars] = useState<Vehicle[]>([]);
  const [popularity, setPopularity] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [query, setQuery] = useState("");
  const [type, setType] = useState("All");
  const [make, setMake] = useState("All");
  const [model, setModel] = useState("All");
  const [county, setCounty] = useState("All");
  const [fuel, setFuel] = useState("All");
  const [transmission, setTransmission] = useState("All");
  const [minYear, setMinYear] = useState("");
  const [maxYear, setMaxYear] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sortOrder, setSortOrder] = useState("newest");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [photoIndex, setPhotoIndex] = useState<Record<string, number>>({});
  const [videoOpen, setVideoOpen] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let active = true;
    async function loadVehicles() {
      setLoading(true);
      setLoadError(false);
      try {
        const supabase = createClient();
        const { data, error } = await withTimeout(supabase.from("vehicles")
          .select("id, make, model, trim, year, price_kes, mileage_km, fuel_type, transmission, body_type, location, county, image_urls, video_url, featured, created_at")
          .eq("status", "active").order("featured", { ascending: false }).order("created_at", { ascending: false }), 15000);
        if (error) throw error;
        if (active) setCars((data ?? []) as Vehicle[]);
        try {
          const { data: interestData } = await supabase.rpc("popular_vehicle_enquiry_counts");
          if (active && interestData) {
            setPopularity(Object.fromEntries(interestData.map((row: { vehicle_id: string; enquiry_count: number | string }) => [row.vehicle_id, Number(row.enquiry_count)])));
          }
        } catch {
          // Popular Choices stays hidden if the aggregate interest signal is unavailable.
        }
      } catch {
        if (active) setLoadError(true);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadVehicles();
    return () => { active = false; };
  }, [retryCount]);

  const makes = Array.from(new Set(cars.map(car => car.make).filter(Boolean))).sort();
  const models = Array.from(new Set(cars.filter(car => make === "All" || car.make === make).map(car => car.model).filter(Boolean))).sort();
  const counties = Array.from(new Set(cars.map(car => car.county).filter(Boolean))).sort();
  const types = Array.from(new Set(cars.map(car => car.body_type).filter((v): v is string => Boolean(v)))).sort();
  const fuels = Array.from(new Set(cars.map(car => car.fuel_type).filter((v): v is string => Boolean(v)))).sort();
  const transmissions = Array.from(new Set(cars.map(car => car.transmission).filter((v): v is string => Boolean(v)))).sort();

  const filtered = useMemo(() => cars.filter(car => {
    const name = `${car.make} ${car.model} ${car.trim ?? ""}`.toLowerCase();
    const q = query.trim().toLowerCase();
    const matchesSearch = !q || name.includes(q) || car.location.toLowerCase().includes(q) || car.county.toLowerCase().includes(q);
    return matchesSearch &&
      (make === "All" || car.make === make) &&
      (model === "All" || car.model === model) &&
      (county === "All" || car.county === county) &&
      (type === "All" || (car.body_type ?? "") === type) &&
      (fuel === "All" || (car.fuel_type ?? "") === fuel) &&
      (transmission === "All" || (car.transmission ?? "") === transmission) &&
      (!minYear || car.year >= Number(minYear)) &&
      (!maxYear || car.year <= Number(maxYear)) &&
      (!minPrice || car.price_kes >= Number(minPrice)) &&
      (!maxPrice || car.price_kes <= Number(maxPrice))
  }).sort((a, b) => {
    if (sortOrder === "price_low") return a.price_kes - b.price_kes;
    if (sortOrder === "price_high") return b.price_kes - a.price_kes;
    if (sortOrder === "year_new") return b.year - a.year;
    if (sortOrder === "year_old") return a.year - b.year;
    return 0;
  }), [cars, query, make, model, county, type, fuel, transmission, minYear, maxYear, minPrice, maxPrice, sortOrder]);

  const featuredCars = cars.filter(car => car.featured).slice(0, 6);
  const latestCars = [...cars].sort((a,b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).slice(0, 6);
  const valueCars = [...cars].sort((a,b) => a.price_kes - b.price_kes).slice(0, 6);
  const popularCars = [...cars].filter(car => (popularity[car.id] ?? 0) > 0).sort((a,b) => (popularity[b.id] ?? 0) - (popularity[a.id] ?? 0) || new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).slice(0, 6);

  const clearFilters = () => {
    setQuery(""); setMake("All"); setModel("All"); setCounty("All"); setType("All");
    setFuel("All"); setTransmission("All"); setMinYear(""); setMaxYear(""); setMinPrice(""); setMaxPrice("");
  };

  return <main>
    <header className="header">
      <a className="brand" href="#"><BrandMark /><span className="brand-wordmark"><b>KETAM</b><small>MOTORS</small></span></a>
      <nav className={mobileOpen ? "nav nav-open" : "nav"}>
        <a href="#cars" onClick={() => setMobileOpen(false)}>Find a car</a><a href="/request-car" onClick={() => setMobileOpen(false)}>Car finder</a><a href="#about" onClick={() => setMobileOpen(false)}>Why KETAM</a><a href="#dealers" onClick={() => setMobileOpen(false)}>For dealers</a>
        <a className="nav-cta" href={contact} target="_blank" rel="noreferrer">Private enquiry <ArrowRight size={16}/></a>
      </nav>
      <button className="menu-btn" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle menu">{mobileOpen ? <X/> : <Menu/>}</button>
    </header>

    <section className="hero"><div className="hero-shade"/>
      <div className="hero-content">
        <div className="hero-kicker"><span className="hero-kicker-dot"/> KENYA'S AUTOMOTIVE MARKETPLACE <span className="hero-kicker-line"/></div>
        <h1>The right car.<br/><em>The right move.</em></h1>
        <p>Explore pre-owned vehicles from reviewed dealer partners. We coordinate enquiries and help you take the next step with confidence.</p>
        <div className="hero-actions">
          <a href="#cars" className="hero-btn">Explore available cars <ArrowRight size={18}/></a>
          <a href="/request-car" className="hero-secondary">Can't find it? Request a car <ArrowRight size={16}/></a>
        </div>
        <div className="hero-proof"><span><BadgeCheck size={16}/> Reviewed dealer partners</span><span><ShieldCheck size={16}/> Buyer-first support</span></div>
      </div>
      <aside className="hero-showcase" aria-label="KETAM marketplace snapshot">
        <div className="hero-showcase-top"><span className="hero-showcase-mark"><BrandMark size={29}/></span><span>THE KETAM STANDARD</span></div>
        <div className="hero-showcase-number">{loading ? "—" : cars.length.toString().padStart(2,"0")}</div>
        <div className="hero-showcase-label">ACTIVE VEHICLES LISTED</div>
        <div className="hero-showcase-rule"><span/></div>
        <div className="hero-showcase-bottom"><span>01</span><b>Discover with confidence.</b><ArrowRight size={16}/></div>
      </aside>
      <div className="hero-side-note"><span>01 / DISCOVER</span><i/> <span>TRUST MOVES US</span></div>
      <div className="hero-bottom"><span>YOUR NEXT CHAPTER STARTS HERE.</span><span>MOMBASA · KENYA</span></div>
    </section>

    <section className="trust-ribbon" aria-label="KETAM marketplace approach">
      <div><span className="trust-icon"><BadgeCheck size={20}/></span><p><b>Reviewed partners</b><small>Dealer checks before onboarding</small></p></div>
      <div><span className="trust-icon"><Headset size={20}/></span><p><b>Personal assistance</b><small>We help coordinate your enquiry</small></p></div>
      <div><span className="trust-icon"><ClipboardCheck size={20}/></span><p><b>Informed decisions</b><small>Independent checks encouraged</small></p></div>
    </section>


    <section className="home-shelves section" aria-label="Curated vehicle categories">
      {featuredCars.length > 0 && <div className="vehicle-shelf"><div className="shelf-heading"><div><span className="eyebrow dark">HANDPICKED BY KETAM</span><h2>Featured cars<span className="heading-period">.</span></h2><p>Standout vehicles selected by our team.</p></div><a href="#cars">Explore all <ArrowRight size={15}/></a></div><div className="shelf-grid">{featuredCars.map(car=><ShelfCard key={"featured-"+car.id} car={car} label="FEATURED"/>)}</div></div>}
      {latestCars.length > 0 && <div className="vehicle-shelf"><div className="shelf-heading"><div><span className="eyebrow dark">JUST ADDED</span><h2>Latest arrivals<span className="heading-period">.</span></h2><p>Fresh listings from our dealer partners.</p></div><a href="#cars">Explore all <ArrowRight size={15}/></a></div><div className="shelf-grid">{latestCars.map(car=><ShelfCard key={"latest-"+car.id} car={car} label="NEW ARRIVAL"/>)}</div></div>}
      {popularCars.length > 0 && <div className="vehicle-shelf"><div className="shelf-heading"><div><span className="eyebrow dark">BUYER INTEREST</span><h2>Popular choices<span className="heading-period">.</span></h2><p>Vehicles receiving the most genuine buyer enquiries.</p></div><a href="#cars">Explore all <ArrowRight size={15}/></a></div><div className="shelf-grid">{popularCars.map(car=><ShelfCard key={"popular-"+car.id} car={car} label="HIGH INTEREST"/>)}</div></div>}
      {valueCars.length > 0 && <div className="vehicle-shelf"><div className="shelf-heading"><div><span className="eyebrow dark">SMART VALUE</span><h2>Value picks<span className="heading-period">.</span></h2><p>Explore the lower-priced vehicles in our current collection.</p></div><a href="#cars">Compare prices <ArrowRight size={15}/></a></div><div className="shelf-grid">{valueCars.map(car=><ShelfCard key={"value-"+car.id} car={car} label="VALUE PICK"/>)}</div></div>}
    </section>
    <section className="collection section" id="cars">
      <div className="collection-intro">
        <div className="section-heading"><div><div className="eyebrow dark">FIND YOUR DRIVE</div><h2>Explore the collection<span className="heading-period">.</span></h2><p className="section-lead">A closer look at vehicles currently presented by our dealer partners.</p></div><span className="collection-note"><span className="live-dot"/> Listings reviewed before publishing</span></div>
        <div className="collection-search">
          <div className="searchbar"><Search size={19}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Try Toyota, Mazda, SUV or Mombasa"/></div>
          <a href="/request-car" className="search-request-link">Looking for something specific? <b>Tell us what you need <ArrowRight size={15}/></b></a>
        </div>
        {types.length > 0 && <div className="quick-browse"><span>QUICK BROWSE</span><button type="button" className={type === "All" ? "quick-chip active" : "quick-chip"} onClick={() => setType("All")}>All vehicles</button>{types.slice(0,5).map(v => <button type="button" key={v} className={type === v ? "quick-chip active" : "quick-chip"} onClick={() => setType(v)}>{v}</button>)}</div>}
      </div>
      <div className="vehicle-filter-panel" aria-label="Filter vehicles">
        <label><span>Make</span><select value={make} onChange={e => { setMake(e.target.value); setModel("All"); }}><option value="All">All makes</option>{makes.map(v => <option key={v} value={v}>{v}</option>)}</select></label>
        <label><span>Model</span><select value={model} onChange={e => setModel(e.target.value)}><option value="All">All models</option>{models.map(v => <option key={v} value={v}>{v}</option>)}</select></label>
        <label><span>County</span><select value={county} onChange={e => setCounty(e.target.value)}><option value="All">All counties</option>{counties.map(v => <option key={v} value={v}>{v}</option>)}</select></label>
        <label><span>Body type</span><select value={type} onChange={e => setType(e.target.value)}><option value="All">All body types</option>{types.map(v => <option key={v} value={v}>{v}</option>)}</select></label>
        <label><span>Fuel</span><select value={fuel} onChange={e => setFuel(e.target.value)}><option value="All">Any fuel</option>{fuels.map(v => <option key={v} value={v}>{v}</option>)}</select></label>
        <label><span>Transmission</span><select value={transmission} onChange={e => setTransmission(e.target.value)}><option value="All">Any transmission</option>{transmissions.map(v => <option key={v} value={v}>{v}</option>)}</select></label>
        <label><span>Year from</span><input type="number" inputMode="numeric" placeholder="e.g. 2015" value={minYear} onChange={e => setMinYear(e.target.value)} /></label>
        <label><span>Year to</span><input type="number" inputMode="numeric" placeholder="Any year" value={maxYear} onChange={e => setMaxYear(e.target.value)} /></label>
        <label><span>Min price (KSh)</span><input type="number" inputMode="numeric" min="0" placeholder="No minimum" value={minPrice} onChange={e => setMinPrice(e.target.value)} /></label>
        <label><span>Max price (KSh)</span><input type="number" inputMode="numeric" min="0" placeholder="No maximum" value={maxPrice} onChange={e => setMaxPrice(e.target.value)} /></label>
        <button type="button" onClick={clearFilters}>Clear filters</button>
      </div>
      <div className="results-line"><div>{loading ? "LOADING VEHICLES…" : `${filtered.length} ${filtered.length === 1 ? "ACTIVE VEHICLE" : "ACTIVE VEHICLES"} FOUND`} <span>Matching your selected filters</span></div><label className="sort-control">SORT BY <select value={sortOrder} onChange={e => setSortOrder(e.target.value)}><option value="newest">Featured & newest</option><option value="price_low">Price: low to high</option><option value="price_high">Price: high to low</option><option value="year_new">Newest year</option><option value="year_old">Oldest year</option></select></label></div>
      {loadError ? <div className="empty collection-error"><ShieldCheck size={25}/><p>Our collection could not be loaded. Check your connection and try again.</p><button type="button" onClick={() => setRetryCount(value => value + 1)}>Retry loading vehicles</button></div>
      : loading ? <KetamLoader label="Loading available vehicles" />
      : filtered.length === 0 ? <div className="empty"><CarFront size={28}/><p>{cars.length === 0 ? "Our first selected vehicles are being prepared. Check back soon." : "No matching vehicles. Try another search."}</p></div>
      : <div className="car-grid">{filtered.map(car => {
        const title = `${car.make} ${car.model}${car.trim ? " " + car.trim : ""}`;
        const images = car.image_urls ?? [];
        const selectedPhoto = Math.min(photoIndex[car.id] ?? 0, Math.max(images.length - 1, 0));
        const image = images[selectedPhoto];
        const isVideoOpen = Boolean(videoOpen[car.id] && car.video_url);
        return <article className="car-card" key={car.id}>
          <div className="car-photo">{isVideoOpen ? <video src={car.video_url ?? undefined} controls playsInline preload="metadata" /> : image ? <><img className="car-image-backdrop" src={image} alt="" aria-hidden="true"/><img className="car-image-main" src={image} alt={title}/></> : <div className="car-no-photo"><CarFront size={42}/><span>PHOTOGRAPHS ON REQUEST</span></div>}<span className="car-tag"><BadgeCheck size={12}/> KETAM LISTING</span><span className="car-availability">AVAILABLE</span><a className="car-image-open" href={`/vehicle/${car.id}`}>Explore vehicle <ArrowRight size={15}/></a></div>
          {images.length > 0 && <div className="car-view-row"><a className="car-view-button" href={`/vehicle/${car.id}`}>View all photos <ArrowRight size={15}/></a><span>{images.length} {images.length === 1 ? "photo" : "photos"}</span></div>}
          {(images.length > 1 || car.video_url) && <div className="car-media-controls">{images.map((photo, index) => <button type="button" key={photo + index} className={!isVideoOpen && selectedPhoto === index ? "media-thumb selected" : "media-thumb"} onClick={() => { setPhotoIndex(prev => ({...prev,[car.id]:index})); setVideoOpen(prev => ({...prev,[car.id]:false})); }} aria-label={"Show photo " + (index + 1)}>{index + 1}</button>)}{car.video_url && <button type="button" className={isVideoOpen ? "media-video selected" : "media-video"} onClick={() => setVideoOpen(prev => ({...prev,[car.id]:!prev[car.id]}))}>{isVideoOpen ? "View photos" : "▶ Watch video"}</button>}</div>}
          <div className="car-info"><div className="car-year">{car.year} <span>·</span> {car.body_type ?? "Vehicle"}</div><h3>{title}</h3><div className="car-price">{money(car.price_kes)}</div>
            <div className="car-specs"><span><Gauge size={14}/>{car.mileage_km == null ? "Mileage on request" : `${car.mileage_km.toLocaleString("en-KE")} km`}</span><span><Fuel size={14}/>{car.fuel_type ?? "Fuel on request"}</span></div>
            <div className="car-location"><MapPin size={14}/>{car.location}, {car.county}</div>
            <a className="car-action" href={`/vehicle/${car.id}#enquire`}>View vehicle &amp; enquire <ArrowRight size={16}/></a>
          </div>
        </article>;
      })}</div>}
    </section>


    <section className="approach section" id="about">
      <div className="approach-visual"><div className="approach-visual-image"/><div className="approach-stamp"><Sparkles size={18}/><b>TRUST<br/>MOVES US.</b></div><span className="approach-image-caption">A smarter way to find your next vehicle</span></div>
      <div className="approach-copy"><div className="eyebrow dark">THE KETAM DIFFERENCE</div><h2>More than a listing. <span>A better way to buy.</span></h2><p>Buying a vehicle is a big decision. KETAM connects you with reviewed dealer partners and helps coordinate the next steps, so you can ask better questions and make a more informed choice.</p><a href={contact} target="_blank" rel="noreferrer" className="text-link">Talk to our team <ArrowRight size={16}/></a>
        <div className="approach-points"><div><span>01</span><b>Dealer partners reviewed</b></div><div><span>02</span><b>Enquiries coordinated</b></div><div><span>03</span><b>Independent checks encouraged</b></div></div>
      </div>
    </section>

    <section className="request-strip"><div><span className="request-strip-kicker">YOUR SEARCH DOESN'T END HERE</span><h2>Have a particular car in mind?</h2><p>Tell us the make, model and budget you're considering. Our team can help you take the next step.</p></div><a href="/request-car">Request a vehicle <ArrowRight size={18}/></a></section>

    <section className="dealer-band" id="dealers"><div><div className="eyebrow">FOR SELECTED DEALERS</div><h2>Meet your next<br/>serious buyer.</h2><p>Join our dealer network and present your vehicles to buyers across Kenya.</p><a href="/dealer" target="_blank" rel="noreferrer" className="dealer-btn">Dealer sign in / register <ArrowRight size={17}/></a></div><div className="dealer-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><CarFront size={112} strokeWidth={1}/><span>TRUST MOVES US.</span></div></section>

    <footer><a className="brand footer-brand" href="#"><BrandMark size={40} /><span><b>KETAM</b><small>MOTORS</small></span></a><p>Trust Moves Us.</p><div className="footer-contact"><a href="tel:+254796710100">Call +254 796 710 100</a><a href={contact} target="_blank" rel="noreferrer">WhatsApp our team</a></div><nav className="footer-info-links" aria-label="Marketplace information"><a href="/about">About</a><a href="/buyer-guide">Buyer guide</a><a href="/contact">Contact</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a></nav><a className="admin-footer-link" href="/admin">Admin access</a><small>© {new Date().getFullYear()} KETAM MOTORS</small></footer>
  </main>;
}
