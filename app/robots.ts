import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/dealer"] },
    sitemap: "https://ketam-motors.vercel.app/sitemap.xml",
  };
}
