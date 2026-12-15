import type { Metadata } from "next";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/cormorant-garamond/700.css";
import "@fontsource/cormorant-garamond/500-italic.css";
import "@fontsource/cormorant-garamond/600-italic.css";
import "@fontsource/cormorant-garamond/700-italic.css";
import "@fontsource/plus-jakarta-sans/400.css";
import "@fontsource/plus-jakarta-sans/500.css";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/plus-jakarta-sans/700.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/600.css";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { BrandLogo } from "@/components/BrandLogo";
import { OfflineSupport } from "@/components/OfflineSupport";

export const metadata: Metadata = {
  title: "nsct studio — Offline HEC NSCT & Tech Career Prep",
  description:
    "100% offline editorial study studio for the HEC National Skill Competency Test (NSCT), IT graduate interviews, engineering blogs, and landmark CS research papers.",
  manifest: "/manifest.webmanifest",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen overflow-x-clip font-sans antialiased selection:bg-[#FCEEEB] selection:text-[#1C120E]">
        {/* GPU-composited static dot-grid backdrop (prevents body background-attachment:fixed scroll jank) */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-10 transform-gpu"
          style={{
            backgroundColor: "#f2eae3",
            backgroundImage:
              "radial-gradient(rgba(58, 34, 24, 0.085) 1px, transparent 1px), radial-gradient(at 15% 0%, rgba(255, 255, 255, 0.72) 0px, transparent 55%), radial-gradient(at 88% 8%, rgba(235, 212, 198, 0.45) 0px, transparent 50%)",
            backgroundSize: "24px 24px, 100% 100%, 100% 100%",
          }}
        />
        <Navbar />
        <main className="mx-auto max-w-7xl px-3 pb-16 pt-5 sm:px-6 sm:pb-20 sm:pt-6 lg:px-8">
          {children}
        </main>
        <footer className="border-t border-[#D4C0B2] bg-[#FFFFFF]/90 py-9 text-center text-xs text-[#3D2D25]">
          <div className="mx-auto flex max-w-7xl flex-col items-center px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2">
              <BrandLogo size={26} />
              <p className="font-display text-base font-semibold italic text-[#1C120E]">
                nsct studio · HEC IT competency, interviews &amp; engineering case studies
              </p>
            </div>
            <p className="mt-1.5 text-[#664F43]">
              All 10 official HEC Annexure-A boards (100% weight) · 196 role interview Qs · Company blogs &amp; CS papers · Saved locally in your browser.
            </p>
            <OfflineSupport />
          </div>
        </footer>
      </body>
    </html>
  );
}
