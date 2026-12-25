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

  // Smooth RAF-throttled scroll state (+ JS progress fallback when CSS scroll() timeline is unsupported)
  useEffect(() => {
    let rafId = 0;
    const nativeScrollTimeline =
      typeof CSS !== "undefined" &&
      CSS.supports("animation-timeline", "scroll()");

    const updateScroll = () => {
      rafId = 0;
      const y = window.scrollY;
      setScrolled(y > 14);
      if (!nativeScrollTimeline && scrollBarRef.current) {
        const doc = document.documentElement;
        const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
        const ratio = Math.min(1, Math.max(0, y / maxScroll));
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
        className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2px] bg-transparent"
      >
        <div
          ref={scrollBarRef}
          className="scroll-progress-native h-full origin-left bg-gradient-to-r from-[#22D3EE] via-[#67E8F9] to-[#F59E0B] transition-opacity duration-200"
          style={{
            opacity: navigating ? 0 : 0.9,
          }}
        />
        {navigating && (
          <div className="animate-route-bar absolute inset-0 bg-[#22D3EE]" />
        )}
      </div>

      {/* Crisp Dark Obsidian Top Navigation */}
      <header
        className={`sticky top-0 z-50 border-b transition-colors duration-150 ${
          scrolled
            ? "border-white/15 bg-[#09090B]/95 backdrop-blur-md"
            : "border-white/10 bg-[#09090B]/85 backdrop-blur-md"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-3 sm:gap-4 sm:px-6 lg:px-8">
          {/* Wordmark */}
          <Link
            href="/"
            rel="home"
            prefetch={true}
            className="shrink-0 font-sans text-base font-semibold tracking-tight text-[#FFFFFF] transition-colors hover:text-[#67E8F9] sm:text-lg"
          >
            NSCT Studio
          </Link>

          {/* Desktop Navigation */}
          <nav
            ref={navContainerRef}
            aria-label="Primary Navigation"
            onMouseLeave={() => setHoveredHref(null)}
            className="hidden items-center gap-1 lg:flex"
          >
            {NAV_ITEMS.map(({ href, label }) => {
              const active = isRouteActive(href);
              return (
                <Link
                  key={href}
                  href={href}
                  prefetch={true}
                  ref={(el) => {
                    itemRefs.current[href] = el;
                  }}
                  onMouseEnter={() => setHoveredHref(href)}
                  className={`relative px-3 py-1.5 text-[15px] font-medium transition-colors ${
                    active
                      ? "text-[#FFFFFF]"
                      : "text-[#A1A1AA] hover:text-[#FFFFFF]"
                  }`}
                >
                  <span>{label}</span>
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-3 -bottom-[13px] h-[2px] bg-[#22D3EE] shadow-[0_0_12px_rgba(34,211,238,0.8)]"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Controls: Quick Jump + Primary Action + Mobile Trigger */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              aria-label="Quick search navigation (Ctrl+K)"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/15 bg-[#111216] px-2 text-xs font-medium text-[#A1A1AA] transition-colors hover:border-cyan-400/50 hover:text-[#FFFFFF] sm:h-9 sm:px-3 sm:text-sm"
            >
              <Search className="h-3.5 w-3.5 text-[#67E8F9]" />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden rounded border border-white/15 bg-[#181A20] px-1.5 py-[1px] font-mono text-[11px] text-[#9CA3AF] xl:inline-block">
                Ctrl K
              </kbd>
            </button>

            <Link
              href={
                pathname.startsWith("/mock-exam") ? "/boards" : "/mock-exam"
              }
              prefetch={true}
              className="inline-flex h-8 items-center rounded-full bg-[#22D3EE] px-3 text-xs font-semibold text-[#09090B] transition-all hover:bg-[#67E8F9] hover:shadow-[0_0_18px_rgba(34,211,238,0.4)] sm:h-9 sm:px-4 sm:text-sm"
            >
              <span>
                {pathname.startsWith("/mock-exam") ? "Boards" : "Start Mock"}
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? "Close menu" : "Open navigation menu"}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-[#111216] text-[#F4F4F5] transition-colors hover:bg-[#181A20] sm:h-9 sm:w-9 lg:hidden"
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

        {/* Mobile Drawer Panel (< 1024px) */}
        {mobileOpen && (
          <nav
            aria-label="Mobile Navigation"
            className="border-b border-white/10 bg-[#111216] px-4 py-4 lg:hidden"
          >
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                setCmdOpen(true);
              }}
              className="mb-3 flex w-full items-center justify-between rounded-lg border border-white/10 bg-[#181A20] px-3.5 py-2.5 text-sm font-medium text-[#A1A1AA] hover:text-[#F4F4F5]"
            >
              <span className="inline-flex items-center gap-2">
                <Search className="h-4 w-4 text-[#9CA3AF]" />
                <span>Search 10 boards, 8 interview roles...</span>
              </span>
              <ArrowRight className="h-4 w-4 text-[#9CA3AF]" />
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
                    className={`flex items-start gap-2.5 rounded-lg border p-3 transition-colors ${
                      active
                        ? "border-[#22D3EE] bg-[#22D3EE] text-[#09090B]"
                        : "border-white/10 bg-[#181A20] text-[#F4F4F5] hover:border-[#22D3EE]/35 hover:bg-[#111216]"
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md ${
                        active
                          ? "bg-[#272A30] text-[#FFFFFF]"
                          : "border border-white/10 bg-[#181A20] text-[#A1A1AA]"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium">{label}</div>
                      <div
                        className={`truncate text-xs ${
                          active ? "text-[#CBD0D8]" : "text-[#9CA3AF]"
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

      {/* Global Quick-Jump Spotlight Modal (Ctrl+K / Cmd+K) */}
      {cmdOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-start justify-center bg-[#15171A]/45 p-4 pt-16 backdrop-blur-[2px] sm:pt-24"
          onClick={() => setCmdOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Quick Jump Navigation"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-xl border border-white/10 bg-[#111216] shadow-xl"
          >
            <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5">
              <Terminal className="h-4 w-4 shrink-0 text-[#22D3EE]" />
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
                className="w-full bg-transparent text-sm font-medium text-[#F4F4F5] placeholder:text-[#9CA3AF] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setCmdOpen(false)}
                className="rounded-lg border border-white/10 bg-[#181A20] px-2 py-1 font-mono text-[10px] font-bold text-[#A1A1AA] hover:bg-[#262A34]"
              >
                ESC
              </button>
            </div>

            <div className="max-h-[360px] overflow-y-auto p-2">
              {filteredJump.length === 0 ? (
                <div className="py-10 text-center text-xs font-medium text-[#9CA3AF]">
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
                          ? "bg-[#22D3EE] text-[#09090B]"
                          : "text-[#F4F4F5] hover:bg-[#181A20]"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-[10px] font-bold uppercase tracking-wider ${
                              selected ? "text-[#F3C49B]" : "text-[#9CA3AF]"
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
                            selected ? "text-[#EADAD0]" : "text-[#A1A1AA]"
                          }`}
                        >
                          {item.subtitle}
                        </div>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold ${
                          selected
                            ? "bg-[#2C3038] text-[#F3C49B]"
                            : "border border-white/10 bg-[#181A20] text-[#F4F4F5]"
                        }`}
                      >
                        {item.badge}
                      </span>
                    </button>
                  );
                })
              )}
            </div>

            <div className="flex items-center justify-between border-t border-white/10 bg-[#181A20] px-4 py-2 text-[11px] font-medium text-[#9CA3AF]">
              <span>Use ↑ ↓ to navigate · Enter to open</span>
              <span>{filteredJump.length} destinations</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
