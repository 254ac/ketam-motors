import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://ketam-motors.vercel.app";
  const pages = ["", "/about", "/contact", "/privacy", "/terms", "/buyer-guide", "/request-car"];
  return pages.map((path) => ({ url: base + path, lastModified: new Date(), changeFrequency: path === "" ? "daily" : "monthly", priority: path === "" ? 1 : 0.6 }));
}
