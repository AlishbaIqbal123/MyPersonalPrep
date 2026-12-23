import type { Metadata } from "next";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/600.css";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { OfflineSupport } from "@/components/OfflineSupport";

export const metadata: Metadata = {
  title: "NSCT Studio — Offline HEC NSCT & Tech Career Prep",
  description:
    "Offline study workspace for the HEC National Skill Competency Test (NSCT), IT graduate interviews, engineering case studies, and landmark CS research papers.",
  manifest: "/manifest.webmanifest",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="stylesheet" href="/fonts/figtree.css" />
      </head>
      <body className="min-h-screen overflow-x-clip bg-[#F6F4F0] font-sans text-[#15171A] antialiased selection:bg-[#FFF1EB] selection:text-[#15171A]">
        <Navbar />
        <main className="mx-auto max-w-7xl px-4 pb-20 pt-6 sm:px-6 sm:pt-8 lg:px-8">
          {children}
        </main>
        <footer className="border-t border-[#DDD7CE] bg-[#FFFFFF] py-10 text-xs text-[#464A52]">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
            <div className="space-y-1">
              <p className="ts-title text-sm font-semibold text-[#15171A]">
                NSCT Studio
              </p>
              <p className="text-[#575B64]">
                10 HEC Annexure-A subjects · 2,017 MCQs · 1,105 concept flashcards · 196 role interviews · Stored locally in this browser.
              </p>
            </div>
            <OfflineSupport />
          </div>
        </footer>
      </body>
    </html>
  );
}
