import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "KETAM MOTORS | Trust Moves Us",
  description: "Find pre-owned vehicles from reviewed dealer partners across Kenya. KETAM MOTORS coordinates buyer enquiries and supports informed decisions.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}