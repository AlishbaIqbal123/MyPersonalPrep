"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Check,
  ClipboardCheck,
  Code2,
  Compass,
  FileText,
  Layers,
  Terminal,
} from "lucide-react";
import type { InterviewRole, SubjectManifest } from "@/types/nsct";
import { SubjectIcon } from "@/components/SubjectIcon";
import {
  BentoCard,
  BentoGrid,
  FaqAccordion,
  GridHeroBackdrop,
  InfiniteMarquee,
  SpotlightCard,
} from "@/components/aceternity/StartupPrimitives";
import {
  getCardMastery,
  getInterviewPracticed,
  getMcqProgress,
  getPromptMastery,
  getSavedPins,
} from "@/lib/storage";

interface Props {
  manifest: SubjectManifest[];
  roles: InterviewRole[];
  totalInterviewQuestions: number;
}

const MARQUEE_ITEMS = [
  { label: "Analytical & Logic", tag: "20% Weight" },
  { label: "Networks & Cloud", tag: "10% Weight" },
  { label: "Data Structures & Algorithms", tag: "10% Weight" },
  { label: "Database Systems", tag: "10% Weight" },
  { label: "Web Engineering", tag: "10% Weight" },
  { label: "Software Engineering", tag: "10% Weight" },
  { label: "AI / ML & Analytics", tag: "10% Weight" },
  { label: "Programming (C++/Java/Py)", tag: "10% Weight" },
  { label: "Operating Systems", tag: "5% Weight" },
  { label: "Cyber Security", tag: "5% Weight" },
  { label: "Discord Engineering", tag: "Case Study" },
  { label: "Stripe Engineering", tag: "Case Study" },
  { label: "Uber Engineering", tag: "Case Study" },
  { label: "Cloudflare Edge", tag: "Case Study" },
];

const FAQ_ITEMS = [
  {
    q: "Does NSCT Studio cover 100% of the official HEC Annexure-A exam blueprint?",
    a: "Yes. All 10 official HEC IT competency areas are mapped to exact exam weightages summing to 100% (20% Analytical, 70% Core Pillars, 10% OS & Cyber Security), with 3,234 verified MCQs, full-course concept flashcards across every subject, and scenario prompts.",
  },
  {
    q: "How are diagrams, SQL schemas, and 'what does this code output' questions handled?",
    a: "Every question referencing a flowchart, state transition, sequence diagram, risk table, SQL query, or pseudocode block includes its structured diagram, data table, or code snippet directly inline—never hidden or missing.",
  },
  {
    q: "What makes the Role Interviews & Case Studies useful after clearing HEC NSCT?",
    a: "In addition to HEC CBT prep, you get 196 curated interview questions across 8 IT graduate roles (complete with concrete code examples, interviewer checklists, and follow-up probes) plus 12 company engineering blogs, 8 CS papers, and 24 Problem → Solution playbooks.",
  },
  {
    q: "How is the Weighted Mock Exam scored?",
    a: "The CBT Mock Simulator samples 100 questions (or 40 for a Sprint) strictly proportional to HEC Annexure-A weights, runs a 90-minute countdown timer, and generates a per-subject scorecard plus filtered answer review.",
  },
  {
    q: "Where is my progress and pinned card list stored?",
    a: "Everything is stored locally in your browser via localStorage—no login wall, zero latency, and instant resume whenever you reopen nsct studio.",
  },
];

export function LandingPage({
  manifest,
  roles,
  totalInterviewQuestions,
}: Props) {
  const [masteredCount, setMasteredCount] = useState(0);
  const [savedPinsCount, setSavedPinsCount] = useState(0);
  const [interviewsDone, setInterviewsDone] = useState(0);

  const totalItems = manifest.reduce((acc, s) => acc + s.totalCount, 0);
  const totalMcqs = manifest.reduce((acc, s) => acc + s.mcqCount, 0);

  useEffect(() => {
    let mastered = 0;
    for (const s of manifest) {
      const mcq = getMcqProgress(s.id);
      mastered += Object.values(mcq).filter((r) => r.correct).length;
      mastered += Object.keys(getCardMastery(s.id)).length;
      mastered += Object.keys(getPromptMastery(s.id)).length;
    }
    setMasteredCount(mastered);
    setSavedPinsCount(getSavedPins().length);
    setInterviewsDone(Object.keys(getInterviewPracticed()).length);
  }, [manifest]);

  return (
    <div className="space-y-14 pb-8">
      {/* ==================== ACETERNITY GRID HERO ==================== */}
      <GridHeroBackdrop className="p-5 sm:p-10 lg:p-14">
        <div className="grid items-center gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:gap-10">
          {/* Left Editorial Pitch */}
          <div className="min-w-0 space-y-5 sm:space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D4C0B2] bg-[#FAF4EE] px-3.5 py-1.5 text-[11px] font-bold text-[#3D2D25] shadow-sm sm:px-4 sm:text-xs">
              <span className="h-2 w-2 shrink-0 rounded-full bg-[#1F5132]" />
              <span>100% Official HEC Annexure-A · Offline &amp; Instant</span>
            </div>

            <h1 className="font-display text-[2.05rem] font-bold leading-[1.08] tracking-tight text-[#1C120E] sm:text-5xl lg:text-[3.55rem]">
              Master HEC NSCT,{" "}
              <span className="italic text-[#A8564B]">ace every code round</span>{" "}
              &amp; ship with clarity.
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-[#3D2D25] sm:text-base">
              All HEC PDFs, OOP workbooks, diagrams, and technical interview
              banks unified in one crisp, high-contrast study studio—with{" "}
              <strong className="font-semibold text-[#1C120E]">
                {totalItems.toLocaleString()} competency items
              </strong>
              ,{" "}
              <strong className="font-semibold text-[#1C120E]">
                {totalInterviewQuestions} role interview Qs
              </strong>
              , and real-world Problem → Solution engineering playbooks.
            </p>

            {/* Dual High-Contrast CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/mock-exam"
                className="inline-flex items-center gap-2 rounded-full bg-[#241610] px-7 py-3.5 text-sm font-semibold text-[#FFFFFF] shadow-md transition-all hover:-translate-y-0.5 hover:bg-[#3A241B]"
              >
                <ClipboardCheck className="h-4 w-4" />
                <span>Start Weighted Mock Exam</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/interviews"
                className="inline-flex items-center gap-2 rounded-full border border-[#B59580] bg-[#FFFFFF] px-6 py-3.5 text-sm font-semibold text-[#1C120E] shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#F7F1EC]"
              >
                <Briefcase className="h-4 w-4 text-[#A8564B]" />
                <span>Explore {totalInterviewQuestions} Interviews</span>
              </Link>
              <Link
                href="/boards"
                className="inline-flex items-center gap-2 rounded-full border border-[#D4C0B2] bg-[#FAF4EE] px-5 py-3.5 text-sm font-semibold text-[#3D2D25] transition-all hover:bg-[#EDE2D8] hover:text-[#1C120E]"
              >
                <BookOpen className="h-4 w-4 text-[#6D3E29]" />
                <span>All 10 Boards</span>
              </Link>
            </div>

            {/* Trust Strip */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#D4C0B2] pt-5 text-xs font-semibold text-[#3D2D25]">
              <span>{totalMcqs.toLocaleString()} MCQs w/ Explanations</span>
              <span className="h-1 w-1 rounded-full bg-[#B59580]" />
              <span>66+ Verified Code Scenarios</span>
              <span className="h-1 w-1 rounded-full bg-[#B59580]" />
              <span>12 Blogs · 8 Papers · 24 Playbooks</span>
            </div>
          </div>

          {/* Right Live Product Mockup Card */}
          <div className="min-w-0 space-y-4">
            <div className="overflow-hidden rounded-[22px] border border-[#3E2D25] bg-[#1B1411] p-4 text-[#FAF4EE] shadow-pin-hover sm:rounded-[24px] sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#3E2D25] pb-3">
                <div className="flex items-center gap-2">
                  <Terminal className="h-4 w-4 text-[#F3C49B]" />
                  <span className="font-mono text-xs font-semibold text-[#F3C49B]">
                    live-interview-preview.py
                  </span>
                </div>
                <span className="rounded-full bg-[#36241B] px-2.5 py-0.5 text-[10px] font-bold text-[#F3C49B]">
                  SWE · Basic
                </span>
              </div>

              <div className="mt-3.5 text-xs font-semibold text-[#FFFFFF]">
                Spot the subtle Python mutable-default bug:
              </div>
              <pre className="mt-2.5 overflow-x-auto rounded-xl border border-[#3E2D25] bg-[#120D0B] p-3 font-mono text-[11px] leading-relaxed text-[#FAF4EE]">
                <code>{`def add_task(task, todo=[]):
    todo.append(task)
    return todo

print(add_task('Study'))  # ['Study']
print(add_task('Code'))   # ['Study', 'Code'] !`}</code>
              </pre>
              <div className="mt-3 flex items-center justify-between rounded-xl border border-[#3E2D25] bg-[#261B16] px-3.5 py-2.5 text-[11px]">
                <span className="font-medium text-[#EADAD0]">
                  Default args bind once at <code className="text-[#F3C49B]">def</code> time — use{" "}
                  <code className="text-[#F3C49B]">todo=None</code>
                </span>
                <Link
                  href="/interviews?role=swe"
                  className="ml-2 shrink-0 font-bold text-[#F3C49B] hover:underline"
                >
                  Open →
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4">
              <Link
                href="/syllabus"
                className="rounded-[20px] border border-[#D4C0B2] bg-[#FAF4EE] p-4 shadow-sm transition-all hover:border-[#B59580]"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#664F43]">
                    HEC Blueprint
                  </span>
                  <span className="rounded-full bg-[#FFFFFF] px-2 py-0.5 font-mono text-[11px] font-bold text-[#1C120E] shadow-sm">
                    100%
                  </span>
                </div>
                <div className="mt-1.5 font-display text-lg font-bold text-[#1C120E]">
                  10 Subject Pillars
                </div>
                <div className="mt-2.5 flex h-2.5 w-full overflow-hidden rounded-full border border-[#D4C0B2] bg-[#FFFFFF]">
                  {manifest.map((m) => (
                    <div
                      key={m.id}
                      style={{
                        width: `${m.weightage}%`,
                        backgroundColor: m.accent,
                      }}
                      className="h-full border-r border-white/60 last:border-r-0"
                    />
                  ))}
                </div>
              </Link>

              <Link
                href="/boards"
                className="rounded-[20px] border border-[#B5D2BC] bg-[#EEF6F0] p-4 shadow-sm transition-all hover:border-[#8AB896]"
              >
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#1F5132]">
                  Your Progress
                </div>
                <div className="mt-1 font-display text-2xl font-bold text-[#1C120E]">
                  {masteredCount}
                  <span className="ml-1 text-xs font-medium text-[#3D2D25]">
                    / {totalItems.toLocaleString()}
                  </span>
                </div>
                <div className="mt-1 text-xs font-medium text-[#1F5132]">
                  {savedPinsCount} pinned · {interviewsDone} interviews
                </div>
              </Link>
            </div>
          </div>
        </div>
      </GridHeroBackdrop>

      {/* ==================== MARQUEE STRIP ==================== */}
      <section className="space-y-2">
        <div className="text-center text-[11px] font-bold uppercase tracking-widest text-[#664F43]">
          Complete HEC NSCT Coverage &amp; Industry Engineering Blogs
        </div>
        <InfiniteMarquee items={MARQUEE_ITEMS} />
      </section>

      {/* ==================== ACETERNITY BENTO GRID ==================== */}
      <section className="space-y-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#664F43]">
              Everything Included
            </span>
            <h2 className="mt-1 font-display text-3xl font-bold text-[#1C120E] sm:text-4xl">
              Built like a{" "}
              <span className="italic text-[#A8564B]">modern CS workstation</span>
            </h2>
          </div>
          <Link
            href="/boards"
            className="inline-flex items-center gap-1.5 self-start rounded-full border border-[#B59580] bg-[#FFFFFF] px-5 py-2.5 text-xs font-semibold text-[#1C120E] shadow-sm transition-colors hover:bg-[#F7F1EC]"
          >
            <span>Open Study Boards</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <BentoGrid>
          {/* Bento 1: Wide left card — Study Boards & Diagrams */}
          <BentoCard className="flex flex-col justify-between md:col-span-7">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4C0B2] bg-[#FAF4EE] px-3 py-1 text-xs font-bold text-[#1C120E]">
                  <BookOpen className="h-3.5 w-3.5 text-[#6D3E29]" />
                  <span>10 Official Study Boards</span>
                </span>
                <span className="font-mono text-xs font-bold text-[#1F5132]">
                  100% Weight
                </span>
              </div>
              <h3 className="mt-4 font-display text-2xl font-bold text-[#1C120E]">
                Every PDF, Workbook, CSV &amp; Diagram Included
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#3D2D25]">
                Study, Practice, or take Keyboard Quizzes plus full-course Concept Flashcards across Analytical (20%),
                Networks, DSA, AI/ML, DB, Web, SE (with embedded flowcharts &amp;
                tables), Programming (517 cards), OS, and Cyber Security.
              </p>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
              {manifest.slice(0, 5).map((s) => (
                <Link
                  key={s.id}
                  href={`/subjects/${s.id}`}
                  className="rounded-xl border border-[#D4C0B2] bg-[#FAF4EE] p-2.5 transition-colors hover:border-[#6D3E29] hover:bg-[#FFFFFF]"
                >
                  <div className="font-mono text-[10px] font-bold text-[#664F43]">
                    {s.weightage}%
                  </div>
                  <div className="mt-0.5 truncate text-xs font-bold text-[#1C120E]">
                    {s.short}
                  </div>
                  <div className="text-[11px] font-medium text-[#3D2D25]">
                    {s.totalCount} items
                  </div>
                </Link>
              ))}
            </div>
          </BentoCard>

          {/* Bento 2: Right card — Role Interviews */}
          <BentoCard className="flex flex-col justify-between md:col-span-5">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5B3AE] bg-[#FCEEEB] px-3 py-1 text-xs font-bold text-[#8F2420]">
                <Briefcase className="h-3.5 w-3.5" />
                <span>8 Career Role Tracks</span>
              </span>
              <h3 className="mt-4 font-display text-2xl font-bold text-[#1C120E]">
                {totalInterviewQuestions} Role-Based Interviews
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#3D2D25]">
                Basic fundamentals, system design, debugging scenarios with real
                code snippets, interviewer checklists, and likely follow-ups.
              </p>
            </div>
            <div className="mt-5 flex flex-wrap gap-1.5">
              {roles.map((r) => (
                <Link
                  key={r.id}
                  href={`/interviews?role=${r.id}`}
                  className="rounded-full border border-[#D4C0B2] bg-[#FAF4EE] px-3 py-1 text-xs font-semibold text-[#1C120E] transition-colors hover:border-[#6D3E29] hover:bg-[#EDE2D8]"
                >
                  {r.shortTitle}
                </Link>
              ))}
            </div>
          </BentoCard>

          {/* Bento 3: Bottom left — Case Studies */}
          <BentoCard className="flex flex-col justify-between md:col-span-5">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E8C882] bg-[#FEF3DC] px-3 py-1 text-xs font-bold text-[#7A4407]">
                <Layers className="h-3.5 w-3.5" />
                <span>Real Engineering</span>
              </span>
              <h3 className="mt-4 font-display text-2xl font-bold text-[#1C120E]">
                12 Company Blogs, 8 CS Papers &amp; 24 Playbooks
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#3D2D25]">
                Understand real incidents from Stripe, Discord, Uber, Netflix &amp;
                Cloudflare—and turn classic systems papers into interview intuition.
              </p>
            </div>
            <div className="mt-5">
              <Link
                href="/solutions"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6D3E29] hover:text-[#1C120E]"
              >
                <Compass className="h-3.5 w-3.5" />
                <span>Open Case Studies &amp; Playbooks</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </BentoCard>

          {/* Bento 4: Bottom right — Timed CBT Mock Exam */}
          <BentoCard className="flex flex-col justify-between md:col-span-7">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="max-w-md">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B5D2BC] bg-[#EEF6F0] px-3 py-1 text-xs font-bold text-[#1F5132]">
                  <ClipboardCheck className="h-3.5 w-3.5" />
                  <span>VU CBT Simulator</span>
                </span>
                <h3 className="mt-3 font-display text-2xl font-bold text-[#1C120E]">
                  Weighted 100-Q Timed Exam Mode
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#3D2D25]">
                  Run full 90-minute HEC-weighted mocks, 40-question daily
                  sprints, or custom subject mixes with instant domain analytics
                  and wrong-answer review.
                </p>
              </div>
              <div className="shrink-0 space-y-2 rounded-2xl border border-[#D4C0B2] bg-[#FAF4EE] p-4 text-xs">
                <div className="flex items-center gap-2 font-semibold text-[#1C120E]">
                  <Check className="h-3.5 w-3.5 text-[#1F5132]" />
                  <span>90-min countdown &amp; flags</span>
                </div>
                <div className="flex items-center gap-2 font-semibold text-[#1C120E]">
                  <Check className="h-3.5 w-3.5 text-[#1F5132]" />
                  <span>Exact Annexure-A weights</span>
                </div>
                <div className="flex items-center gap-2 font-semibold text-[#1C120E]">
                  <Check className="h-3.5 w-3.5 text-[#1F5132]" />
                  <span>Sub-50ms instant start</span>
                </div>
              </div>
            </div>
          </BentoCard>
        </BentoGrid>
      </section>

      {/* ==================== 10 HEC BOARDS GRID (NO CSS COLUMNS) ==================== */}
      <section className="space-y-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#664F43]">
              HEC Annexure-A Directory
            </span>
            <h2 className="mt-1 font-display text-3xl font-bold text-[#1C120E] sm:text-4xl">
              Study boards for{" "}
              <span className="italic text-[#6D3E29]">every exam pillar</span>
            </h2>
          </div>
          <Link
            href="/syllabus"
            className="inline-flex items-center gap-1.5 self-start rounded-full border border-[#B59580] bg-[#FFFFFF] px-5 py-2.5 text-xs font-semibold text-[#1C120E] shadow-sm transition-colors hover:bg-[#F7F1EC]"
          >
            <FileText className="h-3.5 w-3.5" />
            <span>149-Subtopic Syllabus Tracker</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {manifest.map((subj) => (
            <Link key={subj.id} href={`/subjects/${subj.id}`} className="block">
              <SpotlightCard className="flex h-full flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D4C0B2]"
                      style={{
                        backgroundColor: subj.softBg,
                        color: subj.accent,
                      }}
                    >
                      <SubjectIcon name={subj.icon} className="h-5 w-5" />
                    </span>
                    <span className="rounded-full border border-[#D4C0B2] bg-[#FAF4EE] px-3 py-1 font-mono text-xs font-bold text-[#1C120E]">
                      {subj.weightage}% Weight
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-2xl font-bold leading-tight text-[#1C120E]">
                    {subj.name}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#3D2D25]">
                    {subj.desc}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[#EDE2D8] pt-3 text-xs font-bold">
                  <span className="text-[#664F43]">
                    {subj.totalCount} study items
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#6D3E29] group-hover:translate-x-0.5">
                    <span>Open Board</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </SpotlightCard>
            </Link>
          ))}
        </div>
      </section>

      {/* ==================== 3-STEP WORKFLOW ==================== */}
      <section className="grid gap-5 md:grid-cols-3">
        {[
          {
            num: "01",
            title: "Build logical foundations first",
            desc: "Start with Analytical (20%) and Programming (10%) basic concepts, step-by-step code tracing, and OOP workbook active recall.",
          },
          {
            num: "02",
            title: "Stress-test in CBT Mock Mode",
            desc: "Run weighted 100-question simulated exams under a real timer and review every weak competency board immediately.",
          },
          {
            num: "03",
            title: "Bridge into Role Interviews",
            desc: "Switch directly into 8 tech career interview hubs and 24 Problem → Solution engineering recipes with runnable code patterns.",
          },
        ].map((step) => (
          <div key={step.num} className="pin-card p-6 sm:p-7">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#D4C0B2] bg-[#FAF4EE] font-mono text-xs font-bold text-[#1C120E]">
              {step.num}
            </span>
            <h3 className="mt-4 font-display text-2xl font-bold text-[#1C120E]">
              {step.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#3D2D25]">
              {step.desc}
            </p>
          </div>
        ))}
      </section>

      {/* ==================== STARTUP FAQ ACCORDION ==================== */}
      <section className="mx-auto max-w-4xl space-y-5">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-[#664F43]">
            Frequently Asked
          </span>
          <h2 className="mt-1 font-display text-3xl font-bold text-[#1C120E]">
            Everything about your prep workflow
          </h2>
        </div>
        <FaqAccordion items={FAQ_ITEMS} />
      </section>

      {/* ==================== DARK ESPRESSO FINAL CTA ==================== */}
      <section className="relative overflow-hidden rounded-[28px] border border-[#3E2D25] bg-[#1F1510] p-8 text-center text-[#FAF4EE] shadow-pin-hover sm:p-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-35"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(243, 196, 155, 0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(243, 196, 155, 0.16) 1px, transparent 1px)",
            backgroundSize: "34px 34px",
          }}
        />
        <div className="relative z-10 mx-auto max-w-2xl space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#4D382D] bg-[#2D1E17] px-3.5 py-1 text-xs font-semibold text-[#F3C49B]">
            <Code2 className="h-3.5 w-3.5" />
            <span>Ready to launch</span>
          </span>
          <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">
            Step into both the{" "}
            <span className="italic text-[#F3C49B]">HEC NSCT</span> &amp; tech
            interviews prepared.
          </h2>
          <p className="text-sm leading-relaxed text-[#EADAD0]">
            Clean contrast, zero raw formatting glitches, instant page speed,
            and every situation/code problem paired cleanly with its solution.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href="/mock-exam"
              className="inline-flex items-center gap-2 rounded-full bg-[#F3C49B] px-6 py-3 text-xs font-bold text-[#1C120E] transition-colors hover:bg-white"
            >
              <ClipboardCheck className="h-4 w-4" />
              <span>Start Mock Exam</span>
            </Link>
            <Link
              href="/interviews"
              className="inline-flex items-center gap-2 rounded-full border border-[#5A4235] bg-[#2D1E17] px-6 py-3 text-xs font-bold text-white transition-colors hover:bg-[#3E2B22]"
            >
              <Briefcase className="h-4 w-4 text-[#F3C49B]" />
              <span>Role Interviews</span>
            </Link>
            <Link
              href="/boards"
              className="inline-flex items-center gap-2 rounded-full border border-[#5A4235] bg-[#2D1E17] px-6 py-3 text-xs font-bold text-white transition-colors hover:bg-[#3E2B22]"
            >
              <BookOpen className="h-4 w-4 text-[#F3C49B]" />
              <span>Study Boards</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
