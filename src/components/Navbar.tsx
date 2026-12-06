"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  BookOpen,
  Briefcase,
  ClipboardCheck,
  Compass,
  FileText,
  Home,
  Menu,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

const NAV_ITEMS = [
  { href: "/", label: "Home", shortLabel: "Home", sub: "Overview", icon: Home },
  {
    href: "/boards",
    label: "Study Boards",
    shortLabel: "Boards",
    sub: "10 HEC Areas",
    icon: BookOpen,
  },
  {
    href: "/mock-exam",
    label: "Mock Exam",
    shortLabel: "Mock",
    sub: "CBT Timer",
    icon: ClipboardCheck,
  },
  {
    href: "/interviews",
    label: "Role Interviews",
    shortLabel: "Interviews",
    sub: "196 Role Qs",
    icon: Briefcase,
  },
  {
    href: "/solutions",
    label: "Case Studies",
    shortLabel: "Cases",
    sub: "Blogs & Papers",
    icon: Compass,
  },
  {
    href: "/syllabus",
    label: "HEC Syllabus",
    shortLabel: "Syllabus",
    sub: "149 Subtopics",
    icon: FileText,
  },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  const isRouteActive = (href: string) =>
    href === "/"
      ? pathname === "/"
      : href === "/boards"
      ? pathname.startsWith("/boards") || pathname.startsWith("/subjects")
      : pathname.startsWith(href);

  return (
    <div className="sticky top-2.5 z-50 mx-auto max-w-7xl px-3 sm:top-3 sm:px-6 lg:px-8">
      <header className="relative overflow-hidden rounded-2xl border border-[#D4C0B2]/95 bg-[#FFFFFF]/88 shadow-[0_10px_34px_rgba(38,22,15,0.09)] backdrop-blur-2xl sm:rounded-full">
        {/* Warm editorial top hairline accent */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#A8564B]/45 to-transparent"
        />

        <div className="flex items-center justify-between gap-3 px-3.5 py-2 sm:px-4">
          {/* Brand */}
          <Link
            href="/"
            className="group flex min-w-0 shrink-0 items-center gap-2.5"
          >
            <BrandLogo
              size={34}
              className="transition-transform duration-300 group-hover:scale-105"
            />
            <div className="flex items-baseline gap-2">
              <span className="font-display text-xl font-bold italic tracking-tight text-[#1C120E] sm:text-2xl">
                nsct studio
              </span>
              <span className="hidden rounded-full border border-[#D4C0B2] bg-[#FAF4EE] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#664F43] xl:inline-block">
                offline · hec it
              </span>
            </div>
          </Link>

          {/* Desktop Center Pill Dock */}
          <nav
            aria-label="Primary Navigation"
            className="hidden items-center gap-1 rounded-full border border-[#E0CFC2] bg-[#FAF4EE]/95 p-1 shadow-inner md:flex"
          >
            {NAV_ITEMS.map(({ href, label, shortLabel, icon: Icon }) => {
              const active = isRouteActive(href);
              return (
                <Link
                  key={href}
                  href={href}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all duration-200 lg:px-3.5 ${
                    active
                      ? "bg-[#241610] text-white shadow-sm"
                      : "text-[#3D2D25] hover:bg-[#EDE2D8] hover:text-[#1C120E]"
                  }`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 ${
                      active ? "text-[#F3C49B]" : "text-[#664F43]"
                    }`}
                  />
                  <span className="lg:hidden">{shortLabel}</span>
                  <span className="hidden lg:inline">{label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Desktop Quick Action + Mobile Menu Trigger */}
          <div className="flex shrink-0 items-center gap-2">
            <Link
              href={pathname.startsWith("/mock-exam") ? "/boards" : "/mock-exam"}
              className="inline-flex items-center gap-1 rounded-full bg-[#A8564B] px-3 py-1.5 text-[11px] font-bold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#8F2420] sm:px-3.5 sm:text-xs"
            >
              <span>
                {pathname.startsWith("/mock-exam") ? "Boards" : "Start Mock"}
              </span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? "Close menu" : "Open navigation menu"}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#D4C0B2] bg-[#FAF4EE] text-[#1C120E] transition-colors hover:bg-[#EDE2D8] md:hidden"
            >
              {mobileOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Panel (< 768px) */}
      {mobileOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="mt-2 rounded-2xl border border-[#D4C0B2] bg-[#FFFFFF]/96 p-3 shadow-[0_18px_40px_rgba(38,22,15,0.16)] backdrop-blur-2xl md:hidden"
        >
          <div className="grid grid-cols-2 gap-2">
            {NAV_ITEMS.map(({ href, label, sub, icon: Icon }) => {
              const active = isRouteActive(href);
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-start gap-2.5 rounded-xl border p-3 transition-all ${
                    active
                      ? "border-[#241610] bg-[#241610] text-white shadow-sm"
                      : "border-[#E3D3C7] bg-[#FAF6F2] text-[#1C120E] hover:border-[#B59580] hover:bg-[#FFFFFF]"
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                      active
                        ? "bg-[#3A241B] text-[#F3C49B]"
                        : "border border-[#D4C0B2] bg-white text-[#6D3E29]"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-xs font-bold">{label}</div>
                    <div
                      className={`truncate text-[10px] font-medium ${
                        active ? "text-[#EADAD0]" : "text-[#664F43]"
                      }`}
                    >
                      {sub}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}
