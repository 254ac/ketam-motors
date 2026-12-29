import type { MetadataRoute } from "next";
import { createClient } from "@/lib/supabase/server";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = "https://ketam-motors.vercel.app";
  const staticPages = ["", "/about", "/contact", "/privacy", "/terms", "/buyer-guide", "/request-car"];
  const entries: MetadataRoute.Sitemap = staticPages.map((path) => ({
    url: base + path,
    lastModified: new Date(),
    changeFrequency: path === "" ? "daily" : "monthly",
    priority: path === "" ? 1 : 0.6,
  }));

  try {
    const supabase = await createClient();
    const { data } = await supabase.from("vehicles").select("id,created_at").eq("status", "active");
    for (const vehicle of data ?? []) {
      entries.push({
        url: base + "/vehicle/" + vehicle.id,
        lastModified: vehicle.created_at ? new Date(vehicle.created_at) : new Date(),
        changeFrequency: "weekly",
        priority: 0.7,
      });
    }
  } catch {
    // Keep the public information pages in the sitemap if the listing query is unavailable.
  }

  return entries;
}
