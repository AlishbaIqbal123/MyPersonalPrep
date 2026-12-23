"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Briefcase,
  ClipboardCheck,
  Compass,
  FileText,
  Home,
  Menu,
  Search,
  Terminal,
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

interface JumpEntry {
  title: string;
  subtitle: string;
  badge: string;
  href: string;
  group: "Pages" | "HEC Boards" | "Interview Tracks" | "Engineering Cases";
}

const QUICK_JUMP_ITEMS: JumpEntry[] = [
  { title: "Home Studio", subtitle: "Overview, live code preview & FAQ", badge: "Page", href: "/", group: "Pages" },
  { title: "All 10 Study Boards", subtitle: "Browse 3,234 HEC MCQs, flashcards & prompts", badge: "100%", href: "/boards", group: "Pages" },
  { title: "Weighted CBT Mock Exam", subtitle: "100-Q official & 40-Q timed sprint", badge: "CBT", href: "/mock-exam", group: "Pages" },
  { title: "Role Interview Hub", subtitle: "196 Qs across 8 IT graduate tracks", badge: "196 Qs", href: "/interviews", group: "Pages" },
  { title: "Case Studies & CS Papers", subtitle: "12 company blogs, 8 papers & 24 playbooks", badge: "44 Cards", href: "/solutions", group: "Pages" },
  { title: "Official HEC Syllabus Tracker", subtitle: "149 subtopics circular checklist", badge: "149", href: "/syllabus", group: "Pages" },

  { title: "Analytical & Problem Solving", subtitle: "Logic, patterns, dry-run tracing & Big-O", badge: "20%", href: "/subjects/analytical", group: "HEC Boards" },
  { title: "Programming (C++ / Java / Python)", subtitle: "90 MCQs + 517 C/C++/Java/Python & OOP cards", badge: "10%", href: "/subjects/prog", group: "HEC Boards" },
  { title: "Web Development", subtitle: "HTML, CSS Grid, JS Event Loop, React & Next.js", badge: "10%", href: "/subjects/web", group: "HEC Boards" },
  { title: "Data Structures & Algorithms", subtitle: "Trees, heaps, graphs, sorting & hashing", badge: "10%", href: "/subjects/dsa", group: "HEC Boards" },
  { title: "Database Systems", subtitle: "SQL, normalization, ACID, MVCC & indexing", badge: "10%", href: "/subjects/db", group: "HEC Boards" },
  { title: "Software Engineering", subtitle: "SDLC, Agile, UML/DFD diagrams & QA metrics", badge: "10%", href: "/subjects/se", group: "HEC Boards" },
  { title: "AI / ML & Data Analytics", subtitle: "Search, neural nets, ML metrics & features", badge: "10%", href: "/subjects/ai", group: "HEC Boards" },
  { title: "Computer Networks & Cloud", subtitle: "OSI, subnetting, OSPF/BGP, TCP/DNS & K8s", badge: "10%", href: "/subjects/networks", group: "HEC Boards" },
  { title: "Operating Systems", subtitle: "Processes, scheduling, deadlocks & VM", badge: "5%", href: "/subjects/os", group: "HEC Boards" },
  { title: "Cyber Security", subtitle: "80 MCQs + 64 flashcards + 112 open prompts", badge: "5%", href: "/subjects/cyber", group: "HEC Boards" },

  { title: "Software Engineer (SWE)", subtitle: "OOP, concurrency, caching & coding bugs", badge: "26 Qs", href: "/interviews?role=swe", group: "Interview Tracks" },
  { title: "Frontend Engineer", subtitle: "React hooks, event loop, DOM & CSS Grid", badge: "24 Qs", href: "/interviews?role=frontend", group: "Interview Tracks" },
  { title: "Backend Engineer", subtitle: "Race conditions, cursor pagination & IDOR", badge: "24 Qs", href: "/interviews?role=backend", group: "Interview Tracks" },
  { title: "AI / ML Engineer", subtitle: "Data leakage, transformers, RAG & evals", badge: "26 Qs", href: "/interviews?role=aiml", group: "Interview Tracks" },
  { title: "Data Engineer & Analyst", subtitle: "Window functions, vectorized ETL & A/B tests", badge: "24 Qs", href: "/interviews?role=data", group: "Interview Tracks" },
  { title: "Cyber Security Analyst", subtitle: "SIEM triage, JWT bypass, SSRF & traversal", badge: "24 Qs", href: "/interviews?role=cyber", group: "Interview Tracks" },
  { title: "DevOps & Cloud Engineer", subtitle: "Docker caching, K8s probes & 502 debug", badge: "24 Qs", href: "/interviews?role=devops", group: "Interview Tracks" },
  { title: "QA & Test Automation", subtitle: "Flaky Playwright tests, API contracts & CI", badge: "24 Qs", href: "/interviews?role=qa", group: "Interview Tracks" },

  { title: "Company Engineering Blogs", subtitle: "Discord, Stripe, Uber, Netflix & Cloudflare", badge: "12 Stories", href: "/solutions?tab=blogs", group: "Engineering Cases" },
  { title: "Landmark CS Research Papers", subtitle: "Dynamo, Spanner, Raft, MapReduce & Transformers", badge: "8 Papers", href: "/solutions?tab=papers", group: "Engineering Cases" },
  { title: "Problem → Solution Playbooks", subtitle: "Interview bottlenecks paired with runnable fixes", badge: "24 Recipes", href: "/solutions?tab=playbook", group: "Engineering Cases" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState("");
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [navigating, setNavigating] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);
  const [pillStyle, setPillStyle] = useState<{
    left: number;
    width: number;
    opacity: number;
  }>({ left: 0, width: 0, opacity: 0 });

  const navContainerRef = useRef<HTMLElement>(null);
  const itemRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const scrollBarRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const isRouteActive = useCallback(
    (href: string) =>
      href === "/"
        ? pathname === "/"
        : href === "/boards"
        ? pathname.startsWith("/boards") || pathname.startsWith("/subjects")
        : pathname.startsWith(href),
    [pathname]
  );

  const activeHref = useMemo(
    () => NAV_ITEMS.find((n) => isRouteActive(n.href))?.href ?? "/",
    [isRouteActive]
  );

  // Stop route-transition shimmer bar as soon as pathname settles
  useEffect(() => {
    setMobileOpen(false);
    setCmdOpen(false);
    setNavigating(false);
  }, [pathname]);

  // Trigger top route progress bar immediately on any internal link click
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
        return;
      const anchor = (e.target as HTMLElement | null)?.closest("a");
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (!href || !href.startsWith("/") || href.startsWith("//")) return;
      const targetPath = href.split("?")[0];
      if (targetPath !== pathname) {
        setNavigating(true);
      }
    };
    document.addEventListener("click", onDocClick, true);
    return () => document.removeEventListener("click", onDocClick, true);
  }, [pathname]);

  // Smooth RAF-throttled scroll state + top reading progress hairline
  useEffect(() => {
    let rafId = 0;
    const updateScroll = () => {
      rafId = 0;
      const y = window.scrollY;
      setScrolled(y > 14);
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, y / maxScroll));
      if (scrollBarRef.current) {
        scrollBarRef.current.style.transform = `scaleX(${ratio})`;
      }
    };
    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateScroll);
      }
    };
    updateScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [pathname]);

  // Measure sliding hover/active highlight pill cleanly
  const updatePill = useCallback(() => {
    const container = navContainerRef.current;
    const targetHref = hoveredHref ?? activeHref;
    const el = itemRefs.current[targetHref];
    if (!container || !el) return;
    setPillStyle({
      left: el.offsetLeft,
      width: el.offsetWidth,
      opacity: 1,
    });
  }, [hoveredHref, activeHref]);

  useEffect(() => {
    updatePill();
  }, [updatePill]);

  useEffect(() => {
    window.addEventListener("resize", updatePill);
    return () => window.removeEventListener("resize", updatePill);
  }, [updatePill]);

  // Global Cmd/Ctrl + K Quick-Jump shortcut & Escape handling
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((o) => !o);
        return;
      }
      if (e.key === "Escape") {
        setMobileOpen(false);
        setCmdOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (cmdOpen) {
      setCmdQuery("");
      setSelectedIdx(0);
      const id = window.setTimeout(() => searchInputRef.current?.focus(), 20);
      return () => window.clearTimeout(id);
    }
  }, [cmdOpen]);

  const filteredJump = useMemo(() => {
    const q = cmdQuery.trim().toLowerCase();
    if (!q) return QUICK_JUMP_ITEMS;
    return QUICK_JUMP_ITEMS.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.badge.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    );
  }, [cmdQuery]);

  const navigateTo = (href: string) => {
    setCmdOpen(false);
    setMobileOpen(false);
    if (href.split("?")[0] !== pathname) {
      setNavigating(true);
    }
    router.push(href);
  };

  return (
    <>
      {/* Top Edge Scroll Progress & Route Transition Bar */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] bg-transparent"
      >
        <div
          ref={scrollBarRef}
          className="h-full origin-left bg-gradient-to-r from-[#6D3E29] via-[#A8564B] to-[#D68A59] transition-opacity duration-200"
          style={{
            transform: "scaleX(0)",
            opacity: navigating ? 0 : 0.85,
          }}
        />
        {navigating && (
          <div className="animate-route-bar absolute inset-0 bg-gradient-to-r from-[#A8564B] via-[#F3C49B] to-[#241610]" />
        )}
      </div>

      {/* Floating Editorial Studio Navbar */}
      <div className="sticky top-2.5 z-50 mx-auto max-w-7xl px-3 sm:top-3 sm:px-6 lg:px-8">
        <header
          className={`relative overflow-hidden rounded-2xl border transition-[box-shadow,border-color,background-color] duration-200 sm:rounded-full ${
            scrolled
              ? "border-[#B59580]/90 bg-[#FFFFFF]/95 shadow-[0_14px_38px_rgba(36,22,16,0.14)] backdrop-blur-md"
              : "border-[#D4C0B2]/95 bg-[#FFFFFF]/90 shadow-[0_8px_28px_rgba(38,22,15,0.08)] backdrop-blur-md"
          }`}
        >
          {/* Warm top highlight accent */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#A8564B]/55 to-transparent"
          />

          <div className="flex items-center justify-between gap-2 px-3.5 py-2 sm:px-4">
            {/* Brand */}
            <Link
              href="/"
              prefetch={true}
              className="group flex min-w-0 shrink-0 items-center gap-2.5"
            >
              <BrandLogo
                size={34}
                className="transition-transform duration-300 group-hover:rotate-[-4deg] group-hover:scale-105"
              />
              <div className="flex items-center gap-2">
                <span className="font-display text-xl font-bold italic tracking-tight text-[#1C120E] sm:text-2xl">
                  nsct studio
                </span>
                <span className="hidden items-center gap-1 rounded-full border border-[#D4C0B2] bg-[#FAF4EE] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#3D2D25] xl:inline-flex">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#1F5132]" />
                  <span>2.6k pins</span>
                </span>
              </div>
            </Link>

            {/* Desktop Interactive Sliding Pill Dock */}
            <nav
              ref={navContainerRef}
              aria-label="Primary Navigation"
              onMouseLeave={() => setHoveredHref(null)}
              className="relative hidden items-center gap-0.5 rounded-full border border-[#E0CFC2] bg-[#FAF4EE] p-1 shadow-inner md:flex"
            >
              {/* Sliding Hover Preview Track */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-1 left-0 top-1 rounded-full transition-[transform,width,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  transform: `translate3d(${pillStyle.left}px, 0, 0)`,
                  width: `${pillStyle.width}px`,
                  opacity: pillStyle.opacity,
                  backgroundColor:
                    hoveredHref && hoveredHref !== activeHref
                      ? "rgba(212, 192, 178, 0.45)"
                      : "#241610",
                }}
              />

              {NAV_ITEMS.map(({ href, label, shortLabel, icon: Icon }) => {
                const active = isRouteActive(href);
                const isHoverHighlight =
                  hoveredHref === href || (!hoveredHref && active);
                return (
                  <Link
                    key={href}
                    href={href}
                    prefetch={true}
                    ref={(el) => {
                      itemRefs.current[href] = el;
                    }}
                    onMouseEnter={() => setHoveredHref(href)}
                    className={`relative z-10 inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-semibold transition-colors duration-200 lg:px-3.5 ${
                      active && (!hoveredHref || hoveredHref === activeHref)
                        ? "text-white"
                        : active
                        ? "bg-[#241610]/10 text-[#1C120E]"
                        : isHoverHighlight
                        ? "text-[#1C120E]"
                        : "text-[#3D2D25] hover:text-[#1C120E]"
                    }`}
                  >
                    <Icon
                      className={`h-3.5 w-3.5 transition-transform duration-200 ${
                        active && (!hoveredHref || hoveredHref === activeHref)
                          ? "text-[#F3C49B]"
                          : active
                          ? "text-[#A8564B]"
                          : "text-[#664F43]"
                      }`}
                    />
                    <span className="lg:hidden">{shortLabel}</span>
                    <span className="hidden lg:inline">{label}</span>
                  </Link>
                );
              })}
            </nav>

            {/* Right Controls: Quick Jump Cmd+K + Primary CTA + Mobile Menu */}
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => setCmdOpen(true)}
                aria-label="Quick search navigation (Ctrl+K)"
                className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#D4C0B2] bg-[#FAF4EE] px-2.5 text-xs font-semibold text-[#3D2D25] transition-colors hover:border-[#B59580] hover:bg-[#EDE2D8] hover:text-[#1C120E] sm:px-3"
              >
                <Search className="h-3.5 w-3.5 text-[#6D3E29]" />
                <span className="hidden sm:inline">Jump</span>
                <kbd className="hidden rounded border border-[#D4C0B2] bg-white px-1.5 py-[1px] font-mono text-[10px] font-bold text-[#664F43] xl:inline-block">
                  ⌘K
                </kbd>
              </button>

              <Link
                href={
                  pathname.startsWith("/mock-exam") ? "/boards" : "/mock-exam"
                }
                prefetch={true}
                className="group inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#241610] via-[#4A271B] to-[#9E4234] px-3 py-1.5 text-[11px] font-bold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md sm:px-3.5 sm:text-xs"
              >
                <span>
                  {pathname.startsWith("/mock-exam") ? "Boards" : "Start Mock"}
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>

              <button
                type="button"
                onClick={() => setMobileOpen((o) => !o)}
                aria-expanded={mobileOpen}
                aria-label={
                  mobileOpen ? "Close menu" : "Open navigation menu"
                }
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#D4C0B2] bg-[#FAF4EE] text-[#1C120E] transition-colors hover:bg-[#EDE2D8] md:hidden"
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
            className="mt-2 rounded-2xl border border-[#D4C0B2] bg-[#FFFFFF] p-3 shadow-[0_18px_40px_rgba(38,22,15,0.16)] md:hidden"
          >
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                setCmdOpen(true);
              }}
              className="mb-2.5 flex w-full items-center justify-between rounded-xl border border-[#D4C0B2] bg-[#FAF4EE] px-3.5 py-2.5 text-xs font-semibold text-[#3D2D25] hover:bg-[#EDE2D8]"
            >
              <span className="inline-flex items-center gap-2">
                <Search className="h-3.5 w-3.5 text-[#6D3E29]" />
                <span>Search 10 boards, 8 interview roles...</span>
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-[#664F43]" />
            </button>

            <div className="grid grid-cols-2 gap-2">
              {NAV_ITEMS.map(({ href, label, sub, icon: Icon }) => {
                const active = isRouteActive(href);
                return (
                  <Link
                    key={href}
                    href={href}
                    prefetch={true}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-start gap-2.5 rounded-xl border p-3 transition-colors ${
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

      {/* Global Quick-Jump Spotlight Modal (Ctrl+K / Cmd+K) */}
      {cmdOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-start justify-center bg-[#1C120E]/45 p-4 pt-16 backdrop-blur-[2px] sm:pt-24"
          onClick={() => setCmdOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Quick Jump Navigation"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-[24px] border border-[#D4C0B2] bg-[#FFFFFF] shadow-[0_24px_64px_rgba(28,18,14,0.28)]"
          >
            <div className="flex items-center gap-3 border-b border-[#EDE2D8] px-4 py-3.5">
              <Terminal className="h-4 w-4 shrink-0 text-[#A8564B]" />
              <input
                ref={searchInputRef}
                type="text"
                value={cmdQuery}
                onChange={(e) => {
                  setCmdQuery(e.target.value);
                  setSelectedIdx(0);
                }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") {
                    e.preventDefault();
                    setSelectedIdx((i) =>
                      Math.min(filteredJump.length - 1, i + 1)
                    );
                  } else if (e.key === "ArrowUp") {
                    e.preventDefault();
                    setSelectedIdx((i) => Math.max(0, i - 1));
                  } else if (e.key === "Enter" && filteredJump[selectedIdx]) {
                    e.preventDefault();
                    navigateTo(filteredJump[selectedIdx].href);
                  }
                }}
                placeholder="Jump to a subject, interview role, mock exam, or case study..."
                className="w-full bg-transparent text-sm font-medium text-[#1C120E] placeholder:text-[#664F43] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setCmdOpen(false)}
                className="rounded-lg border border-[#D4C0B2] bg-[#FAF4EE] px-2 py-1 font-mono text-[10px] font-bold text-[#3D2D25] hover:bg-[#EDE2D8]"
              >
                ESC
              </button>
            </div>

            <div className="max-h-[360px] overflow-y-auto p-2">
              {filteredJump.length === 0 ? (
                <div className="py-10 text-center text-xs font-medium text-[#664F43]">
                  No boards or tracks matched &ldquo;{cmdQuery}&rdquo;.
                </div>
              ) : (
                filteredJump.map((item, idx) => {
                  const selected = idx === selectedIdx;
                  return (
                    <button
                      key={`${item.group}-${item.href}`}
                      type="button"
                      onMouseEnter={() => setSelectedIdx(idx)}
                      onClick={() => navigateTo(item.href)}
                      className={`flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left transition-colors ${
                        selected
                          ? "bg-[#241610] text-white"
                          : "text-[#1C120E] hover:bg-[#FAF4EE]"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-[10px] font-bold uppercase tracking-wider ${
                              selected ? "text-[#F3C49B]" : "text-[#664F43]"
                            }`}
                          >
                            {item.group}
                          </span>
                        </div>
                        <div className="truncate text-sm font-bold">
                          {item.title}
                        </div>
                        <div
                          className={`truncate text-xs ${
                            selected ? "text-[#EADAD0]" : "text-[#3D2D25]"
                          }`}
                        >
                          {item.subtitle}
                        </div>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold ${
                          selected
                            ? "bg-[#3A241B] text-[#F3C49B]"
                            : "border border-[#D4C0B2] bg-[#FAF4EE] text-[#1C120E]"
                        }`}
                      >
                        {item.badge}
                      </span>
                    </button>
                  );
                })
              )}
            </div>

            <div className="flex items-center justify-between border-t border-[#EDE2D8] bg-[#FAF6F2] px-4 py-2 text-[11px] font-medium text-[#664F43]">
              <span>Use ↑ ↓ to navigate · Enter to open</span>
              <span>{filteredJump.length} destinations</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
