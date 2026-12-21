import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "KETAM MOTORS | Trust Moves Us",
  description: "Kenya's trusted marketplace for verified pre-owned vehicles. Find your next car with confidence.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}