import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CourtReady — rehearse your small claims hearing",
  description:
    "Turn your texts, emails and photos into a cited case file, then rehearse your hearing out loud with an AI judge. Free, private, and built so every claim is backed by a source.",
};

export const viewport: Viewport = {
  themeColor: "#13233a",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
