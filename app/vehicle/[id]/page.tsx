import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import VehicleDetailClient from "./VehicleDetailClient";

type PageProps = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  try {
    const supabase = await createClient();
    const { data } = await supabase.from("vehicles")
      .select("make,model,trim,year,price_kes,location,county,image_urls")
      .eq("id", id).eq("status", "active").maybeSingle();

    if (!data) return { title: "Vehicle listing unavailable", robots: { index: false, follow: false } };

    const name = [data.year, data.make, data.model, data.trim].filter(Boolean).join(" ");
    const title = `${name} for Sale in ${data.county}, Kenya`;
    const description = `${name} in ${data.location}, ${data.county}. Asking price KSh ${Number(data.price_kes).toLocaleString("en-KE")}. Send a private vehicle enquiry through KETAM MOTORS.`;
    const firstImage = Array.isArray(data.image_urls) ? data.image_urls[0] : undefined;

    return {
      title,
      description,
      alternates: { canonical: `/vehicle/${id}` },
      openGraph: { type: "website", title, description, images: firstImage ? [{ url: firstImage }] : [] },
    };
  } catch {
    return { title: "Pre-owned vehicle listing | KETAM MOTORS" };
  }
}

export default async function VehiclePage({ params }: PageProps) {
  const { id } = await params;
  return <VehicleDetailClient vehicleId={id} />;
}
