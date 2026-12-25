import type { Metadata } from "next";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/600.css";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { OfflineSupport } from "@/components/OfflineSupport";

export const metadata: Metadata = {
  title: "NSCT Studio — Dark Obsidian HEC NSCT & Tech Career Prep",
  description:
    "Offline dark developer study studio for the HEC National Skill Competency Test (NSCT), 3D concept flashcards, timed weighted mocks, IT interviews, and engineering case studies.",
  manifest: "/manifest.webmanifest",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="stylesheet" href="/fonts/figtree.css" />
      </head>
      <body className="min-h-screen overflow-x-clip bg-[#09090B] font-sans text-[#F4F4F5] antialiased selection:bg-[#22D3EE]/25 selection:text-[#67E8F9]">
        <Navbar />
        <main className="mx-auto max-w-7xl px-4 pb-20 pt-6 sm:px-6 sm:pt-8 lg:px-8">
          {children}
        </main>
        <footer className="border-t border-white/10 bg-[#0C0D10] py-10 text-xs text-[#A1A1AA]">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
            <div className="space-y-1">
              <p className="ts-title text-sm font-semibold text-[#F4F4F5]">
                NSCT Studio
              </p>
              <p className="text-[#9CA3AF]">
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
