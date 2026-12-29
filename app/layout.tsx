import type { Metadata } from "next";
import "./globals.css";

const siteUrl = "https://ketam-motors.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Used Cars in Mombasa, Kenya | KETAM MOTORS",
    template: "%s | KETAM MOTORS",
  },
  description: "Find pre-owned cars in Mombasa and across Kenya through KETAM MOTORS. Explore reviewed dealer listings, request a vehicle and arrange a private enquiry.",
  applicationName: "KETAM MOTORS",
  keywords: ["used cars Kenya", "pre-owned cars Mombasa", "cars for sale Kenya", "second hand cars Kenya", "Mombasa car dealers", "KETAM MOTORS"],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "KETAM MOTORS",
    title: "Used Cars in Mombasa, Kenya | KETAM MOTORS",
    description: "Explore pre-owned vehicles from reviewed dealer partners. Trust Moves Us.",
    locale: "en_KE",
  },
  twitter: {
    card: "summary_large_image",
    title: "Used Cars in Mombasa, Kenya | KETAM MOTORS",
    description: "Explore pre-owned vehicles from reviewed dealer partners. Trust Moves Us.",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en-KE"><body>{children}</body></html>;
}
