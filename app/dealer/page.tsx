"use client";

import { FormEvent, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import KetamLoader from "@/components/KetamLoader";
import { ArrowLeft, CarFront, CheckCircle2, Clock3, LogOut, Menu, X, Plus, ShieldCheck, UploadCloud } from "lucide-react";

type Dealer = {
  id: string;
  business_name: string;
  contact_name: string;
  phone: string;
  email: string | null;
  location: string;
  county: string;
  verification_status: "pending" | "verified" | "rejected" | "suspended";
};

type Vehicle = {
  id: string;
  make: string;
  model: string;
  year: number;
  price_kes: number;
  status: string;
  created_at: string;
};

type Enquiry = {
  enquiry_id: string;
  enquiry_ref: string;
  vehicle_id: string;
  vehicle_make: string;
  vehicle_model: string;
  vehicle_year: number;
  preferred_viewing_at: string | null;
  confirmed_viewing_at: string | null;
  inspection_requested: boolean;
  inspection_status: "not_requested" | "requested" | "scheduled" | "completed" | "declined";
  status: "new" | "contacted" | "viewing_arranged" | "closed";
  created_at: string;
};

const supabase = createClient();

export default function DealerPortal() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [checkingSession, setCheckingSession] = useState(true);
  const [user, setUser] = useState<{ id: string; email?: string } | null>(null);
  const [dealer, setDealer] = useState<Dealer | null>(null);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [showVehicleForm, setShowVehicleForm] = useState(false);
  const [activeSection, setActiveSection] = useState<"vehicles" | "enquiries">("vehicles");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [profile, setProfile] = useState({ business_name: "", contact_name: "", phone: "", location: "", county: "Mombasa", description: "" });
  const [car, setCar] = useState({ make: "", model: "", trim: "", year: String(new Date().getFullYear()), price_kes: "", mileage_km: "", fuel_type: "Petrol", transmission: "Automatic", body_type: "SUV", location: "", county: "Mombasa", description: "" });
  const [photos, setPhotos] = useState<FileList | null>(null);
  const [video, setVideo] = useState<File | null>(null);

  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(async ({ data }) => {
      const sessionUser = data.session?.user;
      if (sessionUser) {
        setUser({ id: sessionUser.id, email: sessionUser.email });
        await loadDealer(sessionUser.id);
      }
    }).catch(() => {
      if (active) setError("We could not check your sign-in session. Please refresh and try again.");
    }).finally(() => {
      if (active) setCheckingSession(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, session) => {
      const sessionUser = session?.user;
      if (sessionUser) {
        setUser({ id: sessionUser.id, email: sessionUser.email });
        await loadDealer(sessionUser.id);
      } else {
        setUser(null);
        setDealer(null);
        setVehicles([]);
        setEnquiries([]);
      }
      if (active) setCheckingSession(false);
    });
    return () => { active = false; listener.subscription.unsubscribe(); };
  }, []);

  async function loadDealer(userId: string) {
    const { data, error: loadError } = await supabase.from("dealers").select("*").eq("user_id", userId).maybeSingle();
    if (loadError) { setError(loadError.message); return; }
    if (data) {
      setDealer(data as Dealer);
      const { data: listings, error: listingError } = await supabase.from("vehicles").select("id,make,model,year,price_kes,status,created_at").eq("dealer_id", data.id).order("created_at", { ascending: false });
      if (listingError) setError(listingError.message);
      else {
        setVehicles((listings ?? []) as Vehicle[]);
        const vehicleIds = (listings ?? []).map((item: { id: string }) => item.id);
        if (vehicleIds.length) {
          const { data: requests, error: enquiryError } = await supabase
            .rpc("dealer_enquiry_summaries");
          if (enquiryError) setError(enquiryError.message);
          else setEnquiries((requests ?? []) as Enquiry[]);
        } else setEnquiries([]);
      }
    } else {
      setDealer(null);
    }
  }

  async function authenticate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setNotice("");
    try {
      if (mode === "signup") {
        const { data, error: authError } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin + "/dealer" } });
        if (authError) throw authError;
        if (data.session && data.user) {
          setUser({ id: data.user.id, email: data.user.email });
          setNotice("Account created. Complete your dealer registration below.");
        } else {
          setNotice("Account created. Check your email to confirm your address, then return here and sign in to complete dealer registration.");
        }
      } else {
        const { data, error: authError } = await supabase.auth.signInWithPassword({ email, password });
        if (authError) throw authError;
        if (data.user) { setUser({ id: data.user.id, email: data.user.email }); await loadDealer(data.user.id); }
      }
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to continue. Please try again."); }
    finally { setBusy(false); }
  }

  async function registerDealer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!user) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const { data, error: insertError } = await supabase.from("dealers").insert({ ...profile, email: user.email ?? email, user_id: user.id, verification_status: "pending" }).select("*").single();
      if (insertError) throw insertError;
      setDealer(data as Dealer);
      setNotice("Dealer application submitted. KETAM will review your business details before activation.");
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to submit dealer registration."); }
    finally { setBusy(false); }
  }

  async function submitVehicle(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!dealer || dealer.verification_status !== "verified") return;
    setBusy(true); setError(""); setNotice("");
    try {
      const imageUrls: string[] = [];
      if (photos && photos.length > 5) throw new Error("Please select no more than 5 photos.");
      if (photos?.length) {
        for (const file of Array.from(photos)) {
          if (!file.type.startsWith("image/")) throw new Error("Please upload image files only.");
          if (file.size > 8 * 1024 * 1024) throw new Error("Each photo must be smaller than 8 MB.");
          const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
          const path = user!.id + "/" + crypto.randomUUID() + "-" + safeName;
          const { error: uploadError } = await supabase.storage.from("vehicle-photos").upload(path, file, { upsert: false });
          if (uploadError) throw uploadError;
          const { data } = supabase.storage.from("vehicle-photos").getPublicUrl(path);
          imageUrls.push(data.publicUrl);
        }
      }
      let videoUrl: string | null = null;
      if (video) {
        if (!["video/mp4", "video/webm", "video/quicktime"].includes(video.type)) throw new Error("Please upload an MP4, WebM or MOV video.");
        if (video.size > 50 * 1024 * 1024) throw new Error("The video must be smaller than 50 MB.");
        const safeName = video.name.replace(/[^a-zA-Z0-9._-]/g, "-");
        const path = user!.id + "/" + crypto.randomUUID() + "-" + safeName;
        const { error: uploadError } = await supabase.storage.from("vehicle-photos").upload(path, video, { upsert: false, contentType: video.type });
        if (uploadError) throw uploadError;
        videoUrl = supabase.storage.from("vehicle-photos").getPublicUrl(path).data.publicUrl;
      }
      const payload = {
        dealer_id: dealer.id, make: car.make.trim(), model: car.model.trim(), trim: car.trim.trim() || null,
        year: Number(car.year), price_kes: Number(car.price_kes), mileage_km: car.mileage_km ? Number(car.mileage_km) : null,
        fuel_type: car.fuel_type, transmission: car.transmission, body_type: car.body_type,
        location: car.location.trim(), county: car.county, description: car.description.trim() || null,
        image_urls: imageUrls, video_url: videoUrl, status: "pending"
      };
      const { error: insertError } = await supabase.from("vehicles").insert(payload);
      if (insertError) throw insertError;
      setNotice("Vehicle submitted for review. It will appear publicly only after KETAM approval.");
      setShowVehicleForm(false); setPhotos(null); setVideo(null);
      setCar({ make: "", model: "", trim: "", year: String(new Date().getFullYear()), price_kes: "", mileage_km: "", fuel_type: "Petrol", transmission: "Automatic", body_type: "SUV", location: "", county: dealer.county, description: "" });
      await loadDealer(user!.id);
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to submit vehicle."); }
    finally { setBusy(false); }
  }

  async function updateEnquiry(id: string, status: Enquiry["status"]) {
    setBusy(true); setError(""); setNotice("");
    const { error: updateError } = await supabase.from("enquiries").update({ status }).eq("id", id);
    if (updateError) setError(updateError.message);
    else { setNotice("Buyer enquiry updated."); if (user) await loadDealer(user.id); }
    setBusy(false);
  }

  async function signOut() { await supabase.auth.signOut(); setDealer(null); setVehicles([]); setEnquiries([]); setNotice(""); setError(""); }

  const field = (label: string, value: string, onChange: (value: string) => void, type = "text", required = true) => (
    <label className="dealer-field"><span>{label}</span><input type={type} value={value} onChange={e => onChange(e.target.value)} required={required} /></label>
  );

  if (checkingSession) return <KetamLoader label="Checking dealer access" />;

  return (
    <main className="dealer-portal">
      <header className="dealer-top"><a href="/" className="dealer-back"><ArrowLeft size={16}/> KETAM MOTORS</a><span>DEALER PORTAL</span></header>
      <section className="dealer-shell">
        <div className="dealer-intro"><div className="dealer-kicker"><ShieldCheck size={15}/> KETAM PARTNER NETWORK</div><h1>Your business.<br/><em>More visibility.</em></h1><p>Manage your dealership profile and submit vehicles to Kenya’s trusted automotive marketplace.</p></div>
        {notice && <div className="dealer-alert success"><CheckCircle2 size={17}/>{notice}</div>}
        {error && <div className="dealer-alert failure">{error}</div>}

        {!user ? (
          <div className="dealer-panel">
            <div className="dealer-panel-head"><div><small>PARTNER ACCESS</small><h2>{mode === "login" ? "Welcome back" : "Create a dealer account"}</h2></div><CarFront size={27}/></div>
            <form onSubmit={authenticate} className="dealer-form">
              {field("Email address", email, setEmail, "email")}
              {field("Password", password, setPassword, "password")}
              {mode === "signup" && <><p className="dealer-hint">Use at least 8 characters. You may need to confirm your email before continuing.</p><p className="dealer-hint">Creating an account does not make your dealership verified. Submit your business details for review; vehicle publishing is unlocked only after KETAM approves your dealer profile. See our <a href="/terms">marketplace terms</a> and <a href="/privacy">privacy notice</a>.</p></>}
              <button className="dealer-submit" disabled={busy}>{busy ? "PLEASE WAIT…" : mode === "login" ? "Sign in" : "Create account"} <span>→</span></button>
            </form>
            <p className="dealer-switch">{mode === "login" ? "New to the network?" : "Already registered?"} <button onClick={() => { setMode(mode === "login" ? "signup" : "login"); setError(""); setNotice(""); }}>{mode === "login" ? "Create an account" : "Sign in"}</button></p>
          </div>
        ) : !dealer ? (
          <div className="dealer-panel">
            <div className="dealer-panel-head"><div><small>BUSINESS REGISTRATION</small><h2>Tell us about your dealership</h2></div><Clock3 size={27}/></div>
            <form onSubmit={registerDealer} className="dealer-form">
              {field("Dealership / business name", profile.business_name, v => setProfile({...profile,business_name:v}))}
              {field("Contact person", profile.contact_name, v => setProfile({...profile,contact_name:v}))}
              {field("Business phone", profile.phone, v => setProfile({...profile,phone:v}), "tel")}
              {field("Physical location / area", profile.location, v => setProfile({...profile,location:v}))}
              <label className="dealer-field"><span>County</span><select value={profile.county} onChange={e => setProfile({...profile,county:e.target.value})}><option>Mombasa</option><option>Nairobi</option><option>Kilifi</option><option>Kwale</option><option>Kiambu</option><option>Nakuru</option><option>Kisumu</option><option>Uasin Gishu</option><option>Other</option></select></label>
              <label className="dealer-field dealer-wide"><span>About your business (optional)</span><textarea value={profile.description} onChange={e => setProfile({...profile,description:e.target.value})} rows={3}/></label>
              <button className="dealer-submit dealer-wide" disabled={busy}>{busy ? "SUBMITTING…" : "Submit for verification"} <span>→</span></button>
            </form>
            <p className="dealer-hint">Your profile will remain pending while our team verifies your dealership. You cannot publish vehicles until approved.</p>
          </div>
        ) : (
          <div className="dealer-dashboard">
            <div className="dealer-dashboard-head"><div><small>DEALER DASHBOARD</small><h2>{dealer.business_name}</h2><p>{dealer.location}, {dealer.county} · {dealer.phone}</p></div><button className="dealer-signout" onClick={signOut}><LogOut size={15}/> Sign out</button></div>
            <div className="dealer-status"><span className={"dealer-status-dot " + dealer.verification_status}/><div><b>{dealer.verification_status === "verified" ? "Verified dealer" : dealer.verification_status === "pending" ? "Verification in progress" : "Account requires attention"}</b><small>{dealer.verification_status === "verified" ? "You can submit vehicles for review." : dealer.verification_status === "pending" ? "Our team is reviewing your business details. Vehicle submissions unlock after approval." : "Please contact the KETAM team for assistance."}</small></div></div>
            <nav className="dealer-section-tabs" aria-label="Dealer dashboard sections">
              <button type="button" className={activeSection === "vehicles" ? "active" : ""} onClick={() => setActiveSection("vehicles")}><CarFront size={16}/> My vehicles <span>{vehicles.length}</span></button>
              <button type="button" className={activeSection === "enquiries" ? "active" : ""} onClick={() => setActiveSection("enquiries")}><ShieldCheck size={16}/> Controlled enquiries <span>{enquiries.length}</span></button>
            </nav>
            {activeSection === "vehicles" && <>
            <div className="dealer-list-head"><div><small>YOUR INVENTORY</small><h3>Vehicle submissions</h3></div>{dealer.verification_status === "verified" && <button className="dealer-add" onClick={() => setShowVehicleForm(!showVehicleForm)}><Plus size={16}/> Add vehicle</button>}</div>
            {showVehicleForm && <form className="dealer-form vehicle-form" onSubmit={submitVehicle}>
              <div className="dealer-form-grid">
                {field("Make", car.make, v => setCar({...car,make:v}))}
                {field("Model", car.model, v => setCar({...car,model:v}))}
                {field("Trim / variant", car.trim, v => setCar({...car,trim:v}), "text", false)}
                {field("Year", car.year, v => setCar({...car,year:v}), "number")}
                {field("Cash price (KSh)", car.price_kes, v => setCar({...car,price_kes:v}), "number")}
                {field("Mileage (km)", car.mileage_km, v => setCar({...car,mileage_km:v}), "number", false)}
                <label className="dealer-field"><span>Fuel</span><select value={car.fuel_type} onChange={e => setCar({...car,fuel_type:e.target.value})}><option>Petrol</option><option>Diesel</option><option>Hybrid</option><option>Electric</option><option>Other</option></select></label>
                <label className="dealer-field"><span>Transmission</span><select value={car.transmission} onChange={e => setCar({...car,transmission:e.target.value})}><option>Automatic</option><option>Manual</option><option>CVT</option></select></label>
                <label className="dealer-field"><span>Body type</span><select value={car.body_type} onChange={e => setCar({...car,body_type:e.target.value})}><option>SUV</option><option>Sedan</option><option>Hatchback</option><option>Pickup</option><option>Wagon</option><option>Van</option><option>Coupe</option><option>Other</option></select></label>
                {field("Vehicle location / area", car.location, v => setCar({...car,location:v}))}
                <label className="dealer-field"><span>County</span><select value={car.county} onChange={e => setCar({...car,county:e.target.value})}><option>Mombasa</option><option>Nairobi</option><option>Kilifi</option><option>Kwale</option><option>Kiambu</option><option>Nakuru</option><option>Kisumu</option><option>Uasin Gishu</option><option>Other</option></select></label>
                <label className="dealer-field dealer-wide"><span>Description</span><textarea rows={3} value={car.description} onChange={e => setCar({...car,description:e.target.value})}/></label>
                <label className="dealer-field dealer-wide"><span>Vehicle photos (up to 5, max 8 MB each)</span><input type="file" accept="image/*" multiple onChange={e => setPhotos(e.target.files)}/><small className="dealer-hint">Select up to five clear, current photos of the actual vehicle.</small></label>
                <label className="dealer-field dealer-wide"><span>Vehicle video (optional, max 50 MB)</span><input type="file" accept="video/mp4,video/webm,video/quicktime" onChange={e => setVideo(e.target.files?.[0] ?? null)}/><small className="dealer-hint">MP4, WebM or MOV. A short walk-around video helps buyers see more.</small></label>
              </div>
              <div className="dealer-form-actions"><button type="button" className="dealer-cancel" onClick={() => setShowVehicleForm(false)}>Cancel</button><button className="dealer-submit" disabled={busy}>{busy ? "UPLOADING…" : "Submit vehicle for review"} <UploadCloud size={16}/></button></div>
            </form>}
            {vehicles.length === 0 ? <div className="dealer-empty"><CarFront size={28}/><p>No vehicle submissions yet.</p></div> : <div className="dealer-vehicle-list">{vehicles.map(v => <div className="dealer-vehicle-row" key={v.id}><div><b>{v.year} {v.make} {v.model}</b><small>KSh {Number(v.price_kes).toLocaleString("en-KE")}</small></div><span className={"listing-status " + v.status}>{v.status.replace("_"," ")}</span></div>)}</div>}
            </>}
            {activeSection === "enquiries" && <>
            <div className="dealer-enquiries-head"><div><small>BUYER INTEREST</small><h3>Controlled enquiries</h3></div><span>{enquiries.length} total</span></div>
            {enquiries.length === 0 ? <div className="dealer-empty"><p>No buyer enquiries yet. KETAM will share approved viewing requests here.</p></div> : <div className="dealer-enquiry-list">{enquiries.map(q => <article className="dealer-enquiry-card" key={q.enquiry_ref}><div className="dealer-enquiry-top"><div><small>REFERENCE {q.enquiry_ref.toUpperCase()} · {new Date(q.created_at).toLocaleString("en-KE")}</small><h4>{q.vehicle_year} {q.vehicle_make} {q.vehicle_model}</h4></div><span className={"listing-status " + q.status}>{q.status.replace("_", " ")}</span></div><p className="dealer-buyer-name">Buyer details are held securely by KETAM MOTORS.</p>{q.preferred_viewing_at && <p className="dealer-viewing-request">Requested viewing: {new Date(q.preferred_viewing_at).toLocaleString("en-KE")}</p>}{q.confirmed_viewing_at && <p className="dealer-viewing-request">KETAM confirmed: {new Date(q.confirmed_viewing_at).toLocaleString("en-KE")}</p>}{q.inspection_requested && <p className="dealer-viewing-request">Independent inspection: {q.inspection_status.replace("_"," ")}</p>}<p className="dealer-buyer-message">Please coordinate buyer communication and viewing through the KETAM team. Quote reference {q.enquiry_ref.toUpperCase()} when contacting us.</p><div className="dealer-enquiry-actions">{q.status === "new" && <button className="dealer-enquiry-action primary" disabled={busy} onClick={() => updateEnquiry(q.enquiry_id, "contacted")}>Mark contacted</button>}{q.status !== "viewing_arranged" && q.status !== "closed" && <button className="dealer-enquiry-action" disabled={busy} onClick={() => updateEnquiry(q.enquiry_id, "viewing_arranged")}>Viewing arranged</button>}{q.status !== "closed" && <button className="dealer-enquiry-action" disabled={busy} onClick={() => updateEnquiry(q.enquiry_id, "closed")}>Close enquiry</button>}</div></article>)}</div>}
            </>}
          </div>
        )}
        <div className="dealer-footnote">KETAM MOTORS · TRUST MOVES US · <a href="/">Return to marketplace</a></div>
      </section>
    </main>
  );
}
