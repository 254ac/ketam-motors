"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, ArrowRight, CarFront, MapPin, Gauge, Fuel } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Vehicle = {
  id: string; make: string; model: string; trim: string | null; year: number;
  price_kes: number; mileage_km: number | null; fuel_type: string | null;
  body_type: string | null; location: string; county: string;
  image_urls: string[] | null; video_url: string | null;
};

const money = (n: number) => "KSh " + Number(n).toLocaleString("en-KE");
const contact = "https://wa.me/254700000000?text=Hello%20KETAM%20MOTORS";

export default function VehiclePage() {
  const params = useParams<{ id: string }>();
  const [car, setCar] = useState<Vehicle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activePhoto, setActivePhoto] = useState(0);

  useEffect(() => {
    let alive = true;
    async function load() {
      const supabase = createClient();
      const { data, error } = await supabase.from("vehicles")
        .select("id, make, model, trim, year, price_kes, mileage_km, fuel_type, body_type, location, county, image_urls, video_url")
        .eq("id", params.id).eq("status", "active").maybeSingle();
      if (!alive) return;
      if (error || !data) setError("This vehicle listing is unavailable.");
      else setCar(data as Vehicle);
      setLoading(false);
    }
    if (params.id) load();
    return () => { alive = false; };
  }, [params.id]);

  if (loading) return <main className="vehicle-detail-page"><div className="vehicle-detail-loading">Loading vehicle photos…</div></main>;
  if (error || !car) return <main className="vehicle-detail-page"><div className="vehicle-detail-loading"><p>{error || "Vehicle not found."}</p><Link href="/">← Back to collection</Link></div></main>;

  const title = car.make + " " + car.model + (car.trim ? " " + car.trim : "");
  const images = car.image_urls ?? [];
  const selected = images[activePhoto];

  return <main className="vehicle-detail-page">
    <header className="vehicle-detail-header">
      <Link href="/" className="vehicle-detail-brand"><span className="brand-mark"><CarFront size={24}/></span><span><b>KETAM</b><small>MOTORS</small></span></Link>
      <Link href="/#cars" className="vehicle-back-link"><ArrowLeft size={16}/> Back to collection</Link>
    </header>
    <div className="vehicle-detail-wrap">
      <div className="vehicle-detail-kicker">KETAM MOTORS · VEHICLE GALLERY</div>
      <div className="vehicle-detail-title"><div><h1>{car.year} {title}</h1><p><MapPin size={15}/>{car.location}, {car.county}</p></div><strong>{money(car.price_kes)}</strong></div>
      <section className="vehicle-gallery-layout">
        <div className="vehicle-gallery-main">
          {selected ? <img src={selected} alt={title + " photo " + (activePhoto + 1)}/> : <div className="vehicle-gallery-empty"><CarFront size={48}/><span>PHOTOGRAPHS ON REQUEST</span></div>}
          {images.length > 1 && <div className="vehicle-gallery-nav"><button onClick={()=>setActivePhoto(i=>(i-1+images.length)%images.length)} aria-label="Previous photo">‹ Previous</button><span>{activePhoto+1} / {images.length}</span><button onClick={()=>setActivePhoto(i=>(i+1)%images.length)} aria-label="Next photo">Next ›</button></div>}
        </div>
        <aside className="vehicle-gallery-side">
          <div className="vehicle-gallery-count">{images.length} {images.length===1?"PHOTO":"PHOTOS"}</div>
          <div className="vehicle-gallery-thumbnails">{images.map((src,i)=><button key={src+i} onClick={()=>setActivePhoto(i)} className={activePhoto===i?"active":""} aria-label={"View photo "+(i+1)}><img src={src} alt={title+" thumbnail "+(i+1)}/></button>)}</div>
          {car.video_url && <div className="vehicle-video-box"><small>VEHICLE VIDEO</small><video src={car.video_url} controls playsInline preload="metadata"/></div>}
        </aside>
      </section>
      <section className="vehicle-detail-facts">
        <div><small>YEAR / BODY</small><b>{car.year} · {car.body_type ?? "Vehicle"}</b></div>
        <div><small>MILEAGE</small><b><Gauge size={15}/>{car.mileage_km == null ? "On request" : car.mileage_km.toLocaleString("en-KE")+" km"}</b></div>
        <div><small>FUEL</small><b><Fuel size={15}/>{car.fuel_type ?? "On request"}</b></div>
      </section>
      <a className="vehicle-enquiry-button" href={contact+"%20-%20I%20am%20interested%20in%20the%20"+encodeURIComponent(car.year+" "+title)} target="_blank" rel="noreferrer">Enquire about this vehicle <ArrowRight size={17}/></a>
      <p className="vehicle-detail-note">We recommend an independent mechanical inspection and official vehicle-document checks before purchase.</p>
    </div>
  </main>;
}
