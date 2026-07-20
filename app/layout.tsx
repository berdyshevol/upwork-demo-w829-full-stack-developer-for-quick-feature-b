import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RentBoard — Property & Rent Tracking Dashboard",
  description: "Role-aware tenant/unit dashboard with rent tracking, filtering, CSV export, and AI reminder drafting.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">{children}</body>
    </html>
  );
}
