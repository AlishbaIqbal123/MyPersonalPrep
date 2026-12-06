"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Briefcase,
  ClipboardCheck,
  Compass,
  FileText,
  Home,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

const NAV_ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/boards", label: "Study Boards", icon: BookOpen },
  { href: "/mock-exam", label: "Mock Exam", icon: ClipboardCheck },
  { href: "/interviews", label: "Role Interviews", icon: Briefcase },
  { href: "/solutions", label: "Case Studies", icon: Compass },
  { href: "/syllabus", label: "HEC Syllabus", icon: FileText },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <div className="sticky top-2.5 z-40 mx-auto max-w-7xl px-3 sm:px-6 lg:px-8">
      <header className="rounded-2xl border border-[#D4C0B2] bg-[#FFFFFF]/92 px-4 py-2.5 shadow-pin backdrop-blur-xl sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/" className="group flex items-center gap-2.5">
            <BrandLogo
              size={36}
              className="transition-transform duration-300 group-hover:scale-105"
            />
            <div className="flex items-baseline gap-2">
              <span className="font-display text-2xl font-bold italic tracking-tight text-[#1C120E]">
                nsct studio
              </span>
              <span className="hidden rounded-full border border-[#D4C0B2] bg-[#F7F1EC] px-2.5 py-0.5 text-[11px] font-semibold text-[#3D2D25] xl:inline-block">
                hec it &amp; interviews
              </span>
            </div>
          </Link>

          <nav
            aria-label="Primary Navigation"
            className="flex items-center gap-1.5 overflow-x-auto pb-0.5 sm:gap-2"
          >
            {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
              const active =
                href === "/"
                  ? pathname === "/"
                  : href === "/boards"
                  ? pathname.startsWith("/boards") || pathname.startsWith("/subjects")
                  : pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all sm:px-3.5 sm:text-[13px] ${
                    active
                      ? "bg-[#241610] text-[#FFFFFF] shadow-sm"
                      : "bg-[#F7F1EC] text-[#3D2D25] hover:bg-[#E7D8CB] hover:text-[#1C120E]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </header>
    </div>
  );
}
