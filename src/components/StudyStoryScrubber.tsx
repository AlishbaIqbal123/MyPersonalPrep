"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowDown, BookOpen, Headphones, Layers, ClipboardCheck } from "lucide-react";

const FRAMES = [
  "/frames/frame-01.jpg",
  "/frames/frame-02.jpg",
  "/frames/frame-03.jpg",
  "/frames/frame-04.jpg",
  "/frames/frame-03.jpg",
  "/frames/frame-02.jpg",
  "/frames/frame-05.jpg",
];

interface Chapter {
  id: string;
  range: [number, number];
  tag: string;
  title: string;
  body: string;
}

const CHAPTERS: Chapter[] = [
  {
    id: "open",
    range: [0, 0.25],
    tag: "01 · Settle In",
    title: "Put on your music. Open your HEC study desk.",
    body: "All 10 official HEC Annexure-A subjects, 2,017 explained MCQs, and 1,105 concept flashcards — offline in one calm, sunlit workspace.",
  },
  {
    id: "learn",
    range: [0.25, 0.56],
    tag: "02 · Open the Book",
    title: "Learn the concept behind every single answer.",
    body: "Flip 3D concept flashcards covering all 149 syllabus subtopics, or read full textbook explanations with inline code and SQL traces.",
  },
  {
    id: "practice",
    range: [0.56, 0.82],
    tag: "03 · Turn the Chapter",
    title: "Test your pacing with weighted CBT mocks & role interviews.",
    body: "Simulate the 90-minute Virtual University CBT exam proportionally by HEC weight, then drill 196 graduate IT interview questions.",
  },
  {
    id: "ready",
    range: [0.82, 1.01],
    tag: "04 · Ready for Exam Day",
    title: "Close the book knowing every domain is covered.",
    body: "Your mastery, bookmarks, and syllabus checklist stay saved locally in this browser — ready whenever you open your desk again.",
  },
];

interface Props {
  totalItems: number;
  totalCards: number;
  totalMcqs: number;
}

export function StudyStoryScrubber({
  totalItems,
  totalCards,
  totalMcqs,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);

    let rafId = 0;
    const update = () => {
      rafId = 0;
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const totalScrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const scrolled = Math.min(totalScrollable, Math.max(0, -rect.top));
      setProgress(scrolled / totalScrollable);
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const frameFloat = progress * (FRAMES.length - 1);
  const activeFrameNum = Math.min(FRAMES.length, Math.round(frameFloat) + 1);
  const activeChapterIndex = Math.min(
    CHAPTERS.length - 1,
    CHAPTERS.findIndex((c) => progress >= c.range[0] && progress < c.range[1]) === -1
      ? CHAPTERS.length - 1
      : CHAPTERS.findIndex((c) => progress >= c.range[0] && progress < c.range[1])
  );
  const activeChapter = CHAPTERS[activeChapterIndex];

  // Subtle camera breath (zoom in slightly when book is wide open, pull back when closed)
  const cameraScale = reducedMotion
    ? 1
    : 1 + Math.sin(progress * Math.PI) * 0.075;

  const jumpToChapter = (idx: number) => {
    const el = containerRef.current;
    if (!el) return;
    const targetProgress =
      idx === 0 ? 0.02 : idx === 1 ? 0.38 : idx === 2 ? 0.68 : 0.96;
    const totalScrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    const top = el.offsetTop + targetProgress * totalScrollable;
    window.scrollTo({ top, behavior: "smooth" });
  };

  return (
    <section
      ref={containerRef}
      aria-label="Interactive Study Book Scroll Story"
      className="relative -mx-4 sm:-mx-6 lg:-mx-8"
      style={{ height: reducedMotion ? "auto" : "360vh" }}
    >
      <div
        className={`${
          reducedMotion
            ? "relative py-6"
            : "sticky top-[62px] flex h-[calc(100vh-62px)] min-h-[540px] items-center"
        } px-4 sm:px-6 lg:px-8`}
      >
        <div className="relative mx-auto h-[84%] max-h-[720px] min-h-[480px] w-full max-w-7xl overflow-hidden rounded-3xl border border-[#E4DACD] bg-[#F5EFE6] shadow-[0_24px_64px_rgba(28,25,23,0.12)]">
          {/* Layered Photorealistic Book Frames (smooth crossfade video scrub) */}
          <div
            className="absolute inset-0 will-change-transform"
            style={{
              transform: `scale(${cameraScale.toFixed(4)})`,
              transition: reducedMotion ? "none" : "transform 80ms linear",
            }}
          >
            {FRAMES.map((src, idx) => {
              const dist = Math.abs(frameFloat - idx);
              const opacity =
                idx === 0 && progress === 0
                  ? 1
                  : Math.max(0, Math.min(1, 1 - dist));
              return (
                <img
                  key={`${src}-${idx}`}
                  src={src}
                  alt={
                    idx === 0
                      ? "Sunlit study desk with closed linen textbook and floating headphones"
                      : ""
                  }
                  aria-hidden={idx !== 0}
                  loading="eager"
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover"
                  style={{
                    opacity,
                    zIndex: opacity > 0 ? 2 : 1,
                  }}
                />
              );
            })}
          </div>

          {/* Warm sunlit left-side legibility scrim so text stays razor-sharp over the photo */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-[#FAF7F2]/96 via-[#FAF7F2]/82 to-[#FAF7F2]/15 sm:via-[#FAF7F2]/62 sm:to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-32 bg-gradient-to-t from-[#FAF7F2]/92 via-[#FAF7F2]/50 to-transparent"
          />

          {/* Top Bar inside Cinema Frame */}
          <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 px-6 pt-5 sm:px-10 sm:pt-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#E4DACD] bg-[#FFFFFF]/90 px-3.5 py-1.5 text-xs font-medium text-[#1C1917] backdrop-blur-sm">
              <Headphones className="h-3.5 w-3.5 text-[#C2410C]" />
              <span>Study with music · Offline HEC NSCT Studio</span>
            </span>

            <span className="rounded-full border border-[#E4DACD] bg-[#FFFFFF]/90 px-3 py-1 font-mono text-xs font-medium text-[#57534E] backdrop-blur-sm">
              Frame 0{activeFrameNum} / 0{FRAMES.length}
            </span>
          </div>

          {/* Synchronized Storytelling Chapter Content */}
          <div className="relative z-20 flex h-[calc(100%-132px)] flex-col justify-center px-6 sm:px-10">
            <div className="max-w-xl space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#1C1917] px-3 py-1 font-mono text-[11px] font-medium text-[#FAF7F2]">
                <span>{activeChapter.tag}</span>
              </div>

              <h1 className="ts-title text-3xl leading-[1.06] text-[#1C1917] sm:text-5xl">
                {activeChapter.title}
              </h1>

              <p className="max-w-[46ch] text-sm leading-relaxed text-[#44403C] sm:text-base">
                {activeChapter.body}
              </p>

              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                <Link href="/boards" className="ts-button">
                  <BookOpen className="h-4 w-4" />
                  <span>Open 10 Study Boards</span>
                </Link>
                <Link
                  href="/mock-exam"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#1C1917]/20 bg-[#FFFFFF]/90 px-5 py-3 text-sm font-medium text-[#1C1917] backdrop-blur-sm transition-colors hover:border-[#1C1917] hover:bg-[#FFFFFF]"
                >
                  <ClipboardCheck className="h-4 w-4 text-[#C2410C]" />
                  <span>Weighted Mock</span>
                </Link>
                <Link
                  href="/subjects/analytical?tab=cards"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E4DACD] bg-[#F2EBE1]/90 px-4 py-3 text-sm font-medium text-[#1C1917] backdrop-blur-sm transition-colors hover:bg-[#FFFFFF]"
                >
                  <Layers className="h-4 w-4 text-[#2F6F4E]" />
                  <span>{totalCards.toLocaleString()} 3D Cards</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Bottom Timeline Scrubber & Chapter Controls */}
          <div className="relative z-20 flex flex-wrap items-center justify-between gap-4 px-6 pb-5 sm:px-10 sm:pb-6">
            <div className="flex flex-1 items-center gap-3">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#1C1917]/15">
                <div
                  className="h-full rounded-full bg-[#C2410C]"
                  style={{ width: `${Math.max(4, Math.round(progress * 100))}%` }}
                />
              </div>
              <div className="hidden items-center gap-1.5 sm:flex">
                {CHAPTERS.map((ch, idx) => (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => jumpToChapter(idx)}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
                      idx === activeChapterIndex
                        ? "bg-[#1C1917] text-[#FFFFFF]"
                        : "bg-[#FFFFFF]/80 text-[#57534E] hover:bg-[#FFFFFF] hover:text-[#1C1917]"
                    }`}
                  >
                    {ch.tag.split(" · ")[1]}
                  </button>
                ))}
              </div>
            </div>

            {progress < 0.85 ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#57534E]">
                <ArrowDown className="h-3.5 w-3.5 text-[#C2410C]" />
                <span>Scroll to open &amp; turn book</span>
              </span>
            ) : (
              <span className="font-mono text-xs font-medium text-[#2F6F4E]">
                {totalItems.toLocaleString()} items · {totalMcqs.toLocaleString()} MCQs ready
              </span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
