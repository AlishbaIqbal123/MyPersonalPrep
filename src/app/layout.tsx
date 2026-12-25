import type { Metadata } from "next";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/600.css";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { OfflineSupport } from "@/components/OfflineSupport";
import { FloatingStudyDecor } from "@/components/FloatingStudyDecor";

export const metadata: Metadata = {
  title: "NSCT Studio — Aesthetic Offline HEC NSCT & Tech Career Prep",
  description:
    "Sunlit offline study studio for the HEC National Skill Competency Test (NSCT), 3D concept flashcards, timed weighted mocks, IT interviews, and engineering case studies.",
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
      <body className="min-h-screen overflow-x-clip bg-[#FAF7F2] font-sans text-[#1C1917] antialiased selection:bg-[#FFF1EB] selection:text-[#1C1917]">
        <FloatingStudyDecor />
        <Navbar />
        <main className="mx-auto max-w-7xl px-4 pb-20 pt-5 sm:px-6 sm:pt-6 lg:px-8">
          {children}
        </main>
        <footer className="border-t border-[#E4DACD] bg-[#FFFFFF] py-10 text-xs text-[#57534E]">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
            <div className="space-y-1">
              <p className="ts-title text-sm font-semibold text-[#1C1917]">
                NSCT Studio
              </p>
              <p className="text-[#6C665F]">
                10 HEC Annexure-A subjects · 2,017 MCQs · 1,105 3D concept flashcards · 196 role interviews · Stored locally in this browser.
              </p>
            </div>
            <OfflineSupport />
          </div>
        </footer>
      </body>
    </html>
  );
}
