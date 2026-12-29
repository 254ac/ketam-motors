"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, ArrowRight, CarFront, MapPin, Gauge, Fuel, CheckCircle2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import KetamLoader from "@/components/KetamLoader";

type Vehicle = {
  id: string; make: string; model: string; trim: string | null; year: number;
  price_kes: number; mileage_km: number | null; fuel_type: string | null;
  body_type: string | null; location: string; county: string;
  image_urls: string[] | null; video_url: string | null;
};

const money = (n: number) => "KSh " + Number(n).toLocaleString("en-KE");

export default function VehiclePage() {
  const params = useParams<{ id: string }>();
  const [car, setCar] = useState<Vehicle | null>(null);
  const [loading, setLoading] = useState(true);
  const [retryCount, setRetryCount] = useState(0);
  const [error, setError] = useState("");
  const [activePhoto, setActivePhoto] = useState(0);
  const [buyerName, setBuyerName] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("");
  const [buyerEmail, setBuyerEmail] = useState("");
  const [buyerMessage, setBuyerMessage] = useState("");
  const [viewingAt, setViewingAt] = useState("");
  const [inspectionRequested, setInspectionRequested] = useState(false);
  const [sending, setSending] = useState(false);
  const [enquiryError, setEnquiryError] = useState("");
  const [enquirySent, setEnquirySent] = useState(false);

  useEffect(() => {
    let alive = true;
    async function load() {
      setLoading(true);
      setError("");
      try {
        const supabase = createClient();
        const { data, error } = await supabase.from("vehicles")
          .select("id, make, model, trim, year, price_kes, mileage_km, fuel_type, body_type, location, county, image_urls, video_url")
          .eq("id", params.id).eq("status", "active").maybeSingle()
          .abortSignal(AbortSignal.timeout(15000));
        if (!alive) return;
        if (error || !data) setError("This vehicle listing is unavailable or no longer active.");
        else setCar(data as Vehicle);
      } catch {
        if (alive) setError("We could not load this vehicle. Check your connection and try again.");
      } finally {
        if (alive) setLoading(false);
      }
    }
    if (params.id) load();
    return () => { alive = false; };
  }, [params.id, retryCount]);

  if (loading) return <KetamLoader label="Loading vehicle details" />;
  if (error || !car) return <main className="vehicle-detail-page"><div className="vehicle-detail-loading"><p>{error || "Vehicle not found."}</p>{error && <button type="button" onClick={() => setRetryCount(value => value + 1)}>Try again</button>}<Link href="/">← Back to collection</Link></div></main>;

  const title = car.make + " " + car.model + (car.trim ? " " + car.trim : "");
  const images = car.image_urls ?? [];
  const selected = images[activePhoto];

  async function submitEnquiry(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setSending(true); setEnquiryError(""); setEnquirySent(false);
    try {
      const supabase = createClient();
      const { error } = await supabase.from("enquiries").insert({ vehicle_id: car!.id, buyer_name: buyerName.trim(), buyer_phone: buyerPhone.trim(), buyer_email: buyerEmail.trim() || null, message: buyerMessage.trim() || null, preferred_viewing_at: viewingAt ? new Date(viewingAt).toISOString() : null, inspection_requested: inspectionRequested, inspection_status: inspectionRequested ? "requested" : "not_requested" });
      if (error) throw error;
      setEnquirySent(true); setBuyerName(""); setBuyerPhone(""); setBuyerEmail(""); setBuyerMessage(""); setViewingAt(""); setInspectionRequested(false);
    } catch (err) { setEnquiryError(err instanceof Error ? err.message : "We could not send your enquiry. Please try again."); }
    finally { setSending(false); }
  }

  return <main className="vehicle-detail-page">
    <header className="vehicle-detail-header">
      <Link href="/" className="vehicle-detail-brand"><span className="brand-mark"><CarFront size={24}/></span><span><b>KETAM</b><small>MOTORS</small></span></Link>
      <Link href="/#cars" className="vehicle-back-link"><ArrowLeft size={16}/> Back to collection</Link>
    </header>
    <div className="vehicle-detail-wrap">
      <div className="vehicle-detail-kicker">KETAM MOTORS · VEHICLE GALLERY</div>
      <div className="vehicle-detail-title"><div><h1>{car.year} {title}</h1><p><MapPin size={15}/>{car.location}, {car.county}</p></div><div className="vehicle-price-actions"><strong>{money(car.price_kes)}</strong><a href="#enquire">Arrange a viewing <ArrowRight size={15}/></a></div></div>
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
      <section className="buyer-enquiry-panel" id="enquire">
        <div className="buyer-enquiry-heading"><div className="vehicle-detail-kicker">PRIVATE ENQUIRY</div><h2>Interested in this vehicle?</h2><p>Send your details and our team will connect you with the relevant dealer.</p></div>
        {enquirySent && <div className="enquiry-success"><CheckCircle2 size={18}/> Your enquiry has been received. The KETAM team will be in touch.</div>}
        {enquiryError && <div className="enquiry-error">{enquiryError}</div>}
        <form className="buyer-enquiry-form" onSubmit={submitEnquiry}>
          <label>Your name<input value={buyerName} onChange={e=>setBuyerName(e.target.value)} required maxLength={100} placeholder="Full name"/></label>
          <label>Phone number<input value={buyerPhone} onChange={e=>setBuyerPhone(e.target.value)} required type="tel" maxLength={30} placeholder="07xx xxx xxx"/></label>
          <label>Email address <span>(optional)</span><input value={buyerEmail} onChange={e=>setBuyerEmail(e.target.value)} type="email" maxLength={150} placeholder="you@example.com"/></label>
          <label>Preferred viewing date & time <span>(optional)</span><input value={viewingAt} onChange={e=>setViewingAt(e.target.value)} type="datetime-local" min={new Date().toISOString().slice(0,16)}/></label>
          <label className="buyer-enquiry-wide buyer-inspection-choice"><input type="checkbox" checked={inspectionRequested} onChange={e=>setInspectionRequested(e.target.checked)}/> I would also like KETAM to coordinate an independent vehicle inspection.</label>
          <label className="buyer-enquiry-wide">Message <span>(optional)</span><textarea value={buyerMessage} onChange={e=>setBuyerMessage(e.target.value)} rows={3} maxLength={1000} placeholder="Ask a question or tell us when you would like to view the car."/></label>
          <button className="vehicle-enquiry-button" disabled={sending}>{sending ? "SENDING…" : "Send enquiry"} <ArrowRight size={17}/></button>
        </form>
      </section>
      <p className="vehicle-detail-note">Your details are handled by KETAM MOTORS to respond to this enquiry and coordinate with the relevant dealer. They are not displayed publicly. We recommend an independent mechanical inspection and official vehicle-document checks before purchase.</p>
    </div>
  </main>;
}
