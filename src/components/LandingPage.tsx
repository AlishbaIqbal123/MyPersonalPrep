"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Check, RotateCcw, RefreshCw } from "lucide-react";
import type {
  FlashcardItem,
  InterviewRole,
  McqQuestion,
  SubjectManifest,
} from "@/types/nsct";
import { FormattedText } from "@/components/FormattedText";
import { ProgressRing } from "@/components/ProgressRing";
import {
  getCardMastery,
  getInterviewPracticed,
  getMcqProgress,
  getPromptMastery,
  getSavedPins,
} from "@/lib/storage";

export interface SubjectPreviewSample {
  card: FlashcardItem;
  mcq: McqQuestion;
}

interface Props {
  manifest: SubjectManifest[];
  roles: InterviewRole[];
  totalInterviewQuestions: number;
  samples: Record<string, SubjectPreviewSample>;
}

const LETTERS = ["A", "B", "C", "D"];

export function LandingPage({
  manifest,
  roles,
  totalInterviewQuestions,
  samples,
}: Props) {
  const [selectedId, setSelectedId] = useState<string>(
    manifest[0]?.id ?? "analytical"
  );
  const [heroFlipped, setHeroFlipped] = useState(false);

  const [tryMode, setTryMode] = useState<"mcq" | "card">("mcq");
  const [tryChosen, setTryChosen] = useState<number | null>(null);
  const [tryCardFlipped, setTryCardFlipped] = useState(false);

  const [masteredBySubject, setMasteredBySubject] = useState<
    Record<string, number>
  >({});
  const [savedPinsCount, setSavedPinsCount] = useState(0);
  const [interviewsDone, setInterviewsDone] = useState(0);

  const totalItems = useMemo(
    () => manifest.reduce((acc, s) => acc + s.totalCount, 0),
    [manifest]
  );
  const totalMcqs = useMemo(
    () => manifest.reduce((acc, s) => acc + s.mcqCount, 0),
    [manifest]
  );
  const totalCards = useMemo(
    () => manifest.reduce((acc, s) => acc + s.cardCount, 0),
    [manifest]
  );

  const totalMastered = useMemo(
    () => Object.values(masteredBySubject).reduce((a, b) => a + b, 0),
    [masteredBySubject]
  );

  const overallPct =
    totalItems > 0 ? Math.round((totalMastered / totalItems) * 100) : 0;

  useEffect(() => {
    const map: Record<string, number> = {};
    for (const s of manifest) {
      const mcq = getMcqProgress(s.id);
      const m =
        Object.values(mcq).filter((r) => r.correct).length +
        Object.keys(getCardMastery(s.id)).length +
        Object.keys(getPromptMastery(s.id)).length;
      map[s.id] = m;
    }
    setMasteredBySubject(map);
    setSavedPinsCount(getSavedPins().length);
    setInterviewsDone(Object.keys(getInterviewPracticed()).length);
  }, [manifest]);

  const selectedSubject =
    manifest.find((s) => s.id === selectedId) ?? manifest[0];
  const selectedSample = samples[selectedSubject.id];

  const handleSelectSubject = (id: string) => {
    setSelectedId(id);
    setHeroFlipped(false);
    setTryChosen(null);
    setTryCardFlipped(false);
  };

  return (
    <div className="space-y-20 pb-12 sm:space-y-24">
      {/* ==================== 1. KINETIC DARK OBSIDIAN HERO ==================== */}
      <section className="ts-courier pt-4 sm:pt-8">
        <h1 className="title ts-title bg-gradient-to-br from-[#FFFFFF] via-[#E4E4E7] to-[#67E8F9] bg-clip-text text-[2.25rem] leading-[1.05] text-transparent sm:text-[3.35rem] lg:text-[3.85rem]">
          HEC NSCT prep, offline and complete.
        </h1>

        <p className="context max-w-[44ch] text-base leading-relaxed text-[#A1A1AA] sm:text-lg">
          Ten official Annexure-A subjects, {totalMcqs.toLocaleString()}{" "}
          explained MCQs, {totalCards.toLocaleString()} 3D concept flashcards,
          and a timed weighted mock exam — running locally at zero latency.
        </p>

        {/* Subject Selector Rail */}
        <div className="work space-y-2.5">
          <div className="flex items-center justify-between text-xs text-[#9CA3AF]">
            <span>Select a subject to load its live 3D flashcard</span>
            <span className="font-mono text-[#FBBF24]">100% weight</span>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {manifest.map((subj) => {
              const active = subj.id === selectedSubject.id;
              return (
                <button
                  key={subj.id}
                  type="button"
                  onClick={() => handleSelectSubject(subj.id)}
                  aria-pressed={active}
                  className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-sm transition-all ${
                    active
                      ? "border-cyan-400/60 bg-cyan-400/15 text-[#FFFFFF] shadow-[0_0_20px_rgba(34,211,238,0.16)]"
                      : "border-white/10 bg-[#111216] text-[#D4D4D8] hover:border-white/25 hover:bg-[#181A20]"
                  }`}
                >
                  <span className="truncate font-medium">{subj.short}</span>
                  <span
                    className={`shrink-0 font-mono text-xs ${
                      active ? "text-[#67E8F9]" : "text-[#9CA3AF]"
                    }`}
                  >
                    {subj.weightage}%
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Live Interactive 3D Flip Flashcard + Anchored Action */}
        <div className="other flex flex-col justify-between gap-4">
          <div className="flip-scene flex-1">
            <div
              onClick={() => setHeroFlipped((f) => !f)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setHeroFlipped((f) => !f);
                }
              }}
              aria-label="Flip preview flashcard"
              className={`flip-card-inner cursor-pointer ${
                heroFlipped ? "is-flipped" : ""
              }`}
            >
              {/* Front Face */}
              <div className="flip-face pin-card absolute inset-0 flex flex-col justify-between p-6 sm:p-7">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3.5">
                    <div>
                      <div className="text-sm font-semibold text-[#F4F4F5]">
                        {selectedSubject.name}
                      </div>
                      <div className="text-xs text-[#22D3EE]">
                        {selectedSample?.card.topic ?? "Syllabus Concept"}
                      </div>
                    </div>
                    <span className="font-mono text-xs text-[#FBBF24]">
                      {selectedSubject.mcqCount} MCQs · {selectedSubject.cardCount} cards
                    </span>
                  </div>

                  {selectedSample && (
                    <FormattedText
                      text={selectedSample.card.prompt}
                      block
                      className="mt-5 text-base font-medium leading-relaxed text-[#FFFFFF] sm:text-lg"
                    />
                  )}
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-3.5 text-xs text-[#9CA3AF]">
                  <span className="inline-flex items-center gap-1.5 text-[#67E8F9]">
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>Click card to flip for concept answer</span>
                  </span>
                  <span className="font-mono">FRONT</span>
                </div>
              </div>

              {/* Back Face */}
              <div className="flip-face flip-face-back absolute inset-0 flex flex-col justify-between rounded-[14px] border border-cyan-400/40 bg-[#0F1722] p-6 shadow-[0_0_32px_rgba(34,211,238,0.12)] sm:p-7">
                <div className="space-y-3 overflow-y-auto">
                  <div className="flex items-center justify-between border-b border-cyan-400/20 pb-2.5 text-xs">
                    <span className="font-medium text-[#67E8F9]">
                      Concept Answer
                    </span>
                    <span className="font-mono text-[#9CA3AF]">BACK</span>
                  </div>
                  {selectedSample && (
                    <>
                      <FormattedText
                        text={selectedSample.card.answer}
                        block
                        className="text-sm leading-relaxed text-[#F4F4F5]"
                      />
                      {selectedSample.card.note && (
                        <div className="rounded-lg border border-amber-400/30 bg-amber-400/10 px-3.5 py-2.5 text-xs leading-relaxed text-[#FDE68A]">
                          <FormattedText text={selectedSample.card.note} />
                        </div>
                      )}
                    </>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-cyan-400/20 pt-3 text-xs text-[#9CA3AF]">
                  <span className="inline-flex items-center gap-1.5 text-[#67E8F9]">
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>Click to flip back</span>
                  </span>
                  <span className="font-mono">{selectedSubject.short}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#111216] px-4 py-3.5">
            <Link
              href={`/subjects/${selectedSubject.id}?tab=cards`}
              className="ts-button"
            >
              Open {selectedSubject.short} Flashcards
            </Link>
            <div className="flex flex-wrap items-center gap-4 text-sm font-medium">
              <Link
                href={`/subjects/${selectedSubject.id}`}
                className="text-[#E4E4E7] underline decoration-white/25 underline-offset-4 hover:text-[#67E8F9] hover:decoration-[#67E8F9]"
              >
                Practice MCQs
              </Link>
              <Link
                href="/mock-exam"
                className="text-[#FBBF24] underline decoration-amber-400/40 underline-offset-4 hover:decoration-[#FBBF24]"
              >
                Weighted Mock
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== EDITORIAL STORY FLOW (PIECES 2–8) ==================== */}
      <div className="ts-flow space-y-20 sm:space-y-24">
        {/* 2. SCOPE */}
        <section className="piece-2 border-t border-white/10 pt-12">
          <h2 className="heading ts-title text-2xl leading-tight text-[#FFFFFF] sm:text-4xl">
            Mapped to the official HEC Annexure-A exam blueprint
          </h2>
          <div className="context space-y-3 text-base leading-relaxed text-[#A1A1AA]">
            <p>
              Based on HEC circular{" "}
              <span className="font-mono text-sm text-[#67E8F9]">
                HEC/Academics/SkillTest/2026/8656
              </span>{" "}
              (28 January 2026), the National Skill Competency Test is a free
              Computer-Based Test administered by Virtual University of Pakistan
              for 7th and 8th semester computing graduates.
            </p>
            <p className="text-sm text-[#9CA3AF]">
              Part A weights 10 competency domains to 100% (20% Analytical, 70%
              core engineering pillars, 10% OS and Cyber Security). Part B is a
              30-minute AI Prompt Writing task (300–600 words).
            </p>
          </div>
        </section>

        {/* 3. TRY IT — Interactive MCQ & 3D Flashcard Sandbox */}
        <section className="piece-3 border-t border-white/10 pt-12">
          <div className="work pin-card p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTryMode("mcq")}
                  className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors ${
                    tryMode === "mcq"
                      ? "bg-[#22D3EE] text-[#09090B]"
                      : "bg-[#181A20] text-[#A1A1AA] hover:text-[#FFFFFF]"
                  }`}
                >
                  Practice MCQ
                </button>
                <button
                  type="button"
                  onClick={() => setTryMode("card")}
                  className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors ${
                    tryMode === "card"
                      ? "bg-[#22D3EE] text-[#09090B]"
                      : "bg-[#181A20] text-[#A1A1AA] hover:text-[#FFFFFF]"
                  }`}
                >
                  3D Concept Flashcard
                </button>
              </div>
              <div className="flex items-center gap-3 text-xs text-[#9CA3AF]">
                <span className="text-[#E4E4E7]">{selectedSubject.name}</span>
                {tryMode === "mcq" && tryChosen !== null && (
                  <button
                    type="button"
                    onClick={() => setTryChosen(null)}
                    className="inline-flex items-center gap-1 font-medium text-[#67E8F9] hover:underline"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Reset
                  </button>
                )}
              </div>
            </div>

            {selectedSample && tryMode === "mcq" && (
              <div className="mt-5 space-y-4">
                <FormattedText
                  text={selectedSample.mcq.q}
                  block
                  className="text-base font-medium leading-relaxed text-[#FFFFFF]"
                />
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {selectedSample.mcq.options.map((opt, idx) => {
                    const locked = tryChosen !== null;
                    const isPicked = tryChosen === idx;
                    const isRight = idx === selectedSample.mcq.answer;
                    let cls =
                      "border-white/10 bg-[#181A20] text-[#E4E4E7] hover:border-cyan-400/50 hover:bg-[#1E222B]";
                    if (locked) {
                      if (isRight) {
                        cls =
                          "border-emerald-400/60 bg-emerald-500/15 text-[#A7F3D0]";
                      } else if (isPicked) {
                        cls = "border-rose-400/60 bg-rose-500/15 text-[#FECDD3]";
                      } else {
                        cls = "border-white/5 bg-[#121318] text-[#71717A]";
                      }
                    }
                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={locked}
                        onClick={() => setTryChosen(idx)}
                        className={`flex items-start gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-colors ${cls}`}
                      >
                        <span className="mt-0.5 font-mono text-xs font-semibold text-[#67E8F9]">
                          {LETTERS[idx]}
                        </span>
                        <span className="flex-1">
                          <FormattedText text={opt} />
                        </span>
                        {locked && isRight && (
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#34D399]" />
                        )}
                      </button>
                    );
                  })}
                </div>
                {tryChosen !== null && (
                  <div className="rounded-lg border border-emerald-400/35 bg-emerald-500/10 p-4 text-sm text-[#F4F4F5]">
                    <div className="mb-1 text-xs font-semibold text-[#34D399]">
                      Correct answer: {LETTERS[selectedSample.mcq.answer]}
                    </div>
                    <FormattedText
                      text={selectedSample.mcq.explanation}
                      block
                    />
                  </div>
                )}
              </div>
            )}

            {selectedSample && tryMode === "card" && (
              <div className="mt-5 space-y-4">
                <div className="text-xs text-[#22D3EE]">
                  Topic: {selectedSample.card.topic}
                </div>
                <FormattedText
                  text={selectedSample.card.prompt}
                  block
                  className="text-base font-medium leading-relaxed text-[#FFFFFF]"
                />
                {tryCardFlipped ? (
                  <div className="space-y-3">
                    <div className="rounded-lg border border-cyan-400/30 bg-[#0F1722] p-4 text-sm leading-relaxed text-[#F4F4F5]">
                      <FormattedText text={selectedSample.card.answer} block />
                    </div>
                    {selectedSample.card.note && (
                      <div className="rounded-lg border border-amber-400/30 bg-amber-400/10 px-4 py-2.5 text-xs text-[#FDE68A]">
                        <FormattedText text={selectedSample.card.note} />
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => setTryCardFlipped(false)}
                      className="text-xs font-medium text-[#67E8F9] hover:underline"
                    >
                      Hide answer
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setTryCardFlipped(true)}
                    className="rounded-lg border border-cyan-400/35 bg-cyan-400/10 px-4 py-2.5 text-sm font-medium text-[#67E8F9] hover:bg-cyan-400/20"
                  >
                    Reveal full explanation
                  </button>
                )}
              </div>
            )}
          </div>

          <h2 className="heading ts-title text-2xl leading-tight text-[#FFFFFF] sm:text-3xl">
            Every question pairs the answer with the reasoning behind it
          </h2>
          <div className="action flex flex-wrap items-center gap-3 md:justify-end">
            <Link
              href={`/subjects/${selectedSubject.id}`}
              className="ts-button"
            >
              Open {selectedSubject.short} Board
            </Link>
          </div>
        </section>

        {/* 4. EVIDENCE — Complete 10-Subject Coverage Ledger */}
        <section className="piece-4 border-t border-white/10 pt-12">
          <h2 className="heading ts-title text-2xl leading-tight text-[#FFFFFF] sm:text-4xl">
            All ten subjects, {totalItems.toLocaleString()} study items
          </h2>

          <div className="records pin-card min-w-0 max-w-full overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 bg-[#181A20] text-xs font-medium text-[#9CA3AF]">
                  <th className="px-4 py-3">Subject</th>
                  <th className="px-4 py-3 text-right">HEC Weight</th>
                  <th className="px-4 py-3 text-right">MCQs</th>
                  <th className="px-4 py-3 text-right">Flashcards</th>
                  <th className="px-4 py-3 text-right">Mastered</th>
                  <th className="px-4 py-3 text-right">Open</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {manifest.map((s) => {
                  const done = masteredBySubject[s.id] ?? 0;
                  const pct =
                    s.totalCount > 0
                      ? Math.round((done / s.totalCount) * 100)
                      : 0;
                  return (
                    <tr
                      key={s.id}
                      className="transition-colors hover:bg-white/[0.03]"
                    >
                      <td className="px-4 py-3.5">
                        <Link
                          href={`/subjects/${s.id}`}
                          className="font-medium text-[#F4F4F5] hover:text-[#67E8F9]"
                        >
                          {s.name}
                        </Link>
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-xs text-[#FBBF24]">
                        {s.weightage}%
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-xs text-[#A1A1AA]">
                        {s.mcqCount}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-xs text-[#A1A1AA]">
                        {s.cardCount}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-xs text-[#34D399]">
                        {done}/{s.totalCount} ({pct}%)
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-3 text-xs font-medium">
                          <Link
                            href={`/subjects/${s.id}?tab=cards`}
                            className="text-[#A1A1AA] hover:text-[#FFFFFF]"
                          >
                            Cards
                          </Link>
                          <Link
                            href={`/subjects/${s.id}`}
                            className="text-[#67E8F9] hover:underline"
                          >
                            Board
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="border-t border-white/10 bg-[#181A20] text-xs font-semibold text-[#FFFFFF]">
                  <td className="px-4 py-3">
                    Total (includes 112 Cyber open prompts)
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-[#FBBF24]">
                    100%
                  </td>
                  <td className="px-4 py-3 text-right font-mono">
                    {totalMcqs.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-right font-mono">
                    {totalCards.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-[#34D399]">
                    {totalMastered}/{totalItems.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href="/boards"
                      className="text-[#67E8F9] hover:underline"
                    >
                      All boards
                    </Link>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </section>

        {/* 5. EXCEPTION — Code Tracing & Exam-Day Weight Scale */}
        <section className="piece-5 border-t border-white/10 pt-12">
          <div className="work scroll-slide-right overflow-hidden rounded-xl border border-cyan-400/25 bg-[#0C0E13] p-5 text-[#F4F4F5] shadow-[0_0_32px_rgba(34,211,238,0.08)] sm:p-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-3 font-mono text-xs text-[#9CA3AF]">
              <span className="text-[#67E8F9]">code-trace-example.py</span>
              <span className="text-[#FBBF24]">Mutable default trap</span>
            </div>
            <pre className="mt-4 overflow-x-auto font-mono text-xs leading-relaxed text-[#F4F4F5] sm:text-sm">
              <code>{`def add_task(task, todo=[]):
    todo.append(task)
    return todo

print(add_task("Study"))  # ['Study']
print(add_task("Code"))   # ['Study', 'Code']`}</code>
            </pre>
            <p className="mt-4 border-t border-white/10 pt-3.5 text-xs leading-relaxed text-[#A1A1AA]">
              Default list arguments bind once at function definition time, not
              on each call. Use{" "}
              <code className="font-mono text-[#67E8F9]">todo=None</code> and
              create a new list inside the body.
            </p>
          </div>

          <div className="other scroll-slide-left pin-card p-5">
            <div className="text-xs font-medium text-[#9CA3AF]">
              Exam weight distribution (100%)
            </div>
            <div className="mt-3 flex h-3 w-full overflow-hidden rounded-full bg-white/10">
              {manifest.map((m, idx) => (
                <div
                  key={m.id}
                  title={`${m.short}: ${m.weightage}%`}
                  style={{
                    width: `${m.weightage}%`,
                    backgroundColor:
                      idx === 0
                        ? "#22D3EE"
                        : idx % 2 === 0
                        ? "#38BDF8"
                        : "#F59E0B",
                    opacity: 0.65 + (idx % 3) * 0.12,
                  }}
                  className="h-full border-r border-[#09090B] last:border-r-0"
                />
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between text-xs text-[#A1A1AA]">
              <span>Analytical: 20%</span>
              <span>7 Core Pillars: 70%</span>
              <span>OS + Cyber: 10%</span>
            </div>
          </div>

          <div className="context space-y-2.5 text-sm leading-relaxed text-[#A1A1AA]">
            <h3 className="ts-title text-xl text-[#FFFFFF]">
              Inline code, SQL schemas, and Part B prompt writing
            </h3>
            <p>
              Questions referencing code traces, SQL tables, or state diagrams
              include their full snippet inline. For Part B, review the 4-part
              prompt checklist (Role, Context, Constraints, Output Format) on
              the{" "}
              <Link
                href="/syllabus"
                className="font-medium text-[#67E8F9] underline decoration-cyan-400/40 underline-offset-4 hover:decoration-[#67E8F9]"
              >
                Syllabus page
              </Link>
              .
            </p>
          </div>
        </section>

        {/* 6. ALTERNATIVE — Weighted Mock vs Role Interviews */}
        <section className="piece-6 border-t border-white/10 pt-12">
          <h2 className="heading ts-title text-2xl leading-tight text-[#FFFFFF] sm:text-4xl">
            Two timed and career tracks beyond subject study
          </h2>

          <div className="work scroll-slide-left pin-card flex flex-col justify-between p-6">
            <div className="space-y-2">
              <div className="font-mono text-xs text-[#FBBF24]">
                100 Qs · 90 min / 40 Qs · 35 min
              </div>
              <h3 className="ts-title text-2xl text-[#FFFFFF]">
                Weighted CBT Mock Exam
              </h3>
              <p className="text-sm leading-relaxed text-[#A1A1AA]">
                Samples questions strictly proportional to HEC Annexure-A
                weights from the 2,017-MCQ pool, tracks flagged items, and
                outputs a per-subject score breakdown with filtered answer
                review.
              </p>
            </div>
            <div className="mt-6">
              <Link href="/mock-exam" className="ts-button">
                Open Mock Simulator
              </Link>
            </div>
          </div>

          <div className="other scroll-slide-right pin-card flex flex-col justify-between p-6">
            <div className="space-y-2">
              <div className="font-mono text-xs text-[#67E8F9]">
                {totalInterviewQuestions} Qs · {roles.length} IT roles · 44
                engineering cases
              </div>
              <h3 className="ts-title text-2xl text-[#FFFFFF]">
                Role Interviews &amp; Case Studies
              </h3>
              <p className="text-sm leading-relaxed text-[#A1A1AA]">
                Prepare for graduate interviews across SWE, Frontend, Backend,
                AI/ML, Data, Cyber, DevOps, and QA — paired with 12 company
                engineering blogs, 8 landmark CS papers, and 24 system
                playbooks.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/interviews"
                className="inline-flex items-center rounded-full border border-cyan-400/40 bg-cyan-400/10 px-5 py-2.5 text-sm font-medium text-[#67E8F9] hover:bg-cyan-400/20"
              >
                Browse Interviews
              </Link>
              <Link
                href="/solutions"
                className="inline-flex items-center rounded-full border border-white/15 bg-[#181A20] px-5 py-2.5 text-sm font-medium text-[#E4E4E7] hover:border-white/35"
              >
                Read Case Studies
              </Link>
            </div>
          </div>

          <p className="context text-sm leading-relaxed text-[#9CA3AF]">
            Use 3D Concept Flashcards and Study mode to cover weak topics first,
            then test exam pacing under the 90-minute CBT timer.
          </p>
        </section>

        {/* 7. CONSEQUENCE — Full-Width Local Progress Band with Live SVG Ring */}
        <div className="scroll-band rounded-2xl border border-cyan-400/20 bg-gradient-to-r from-[#0E131B] via-[#111216] to-[#15120E] p-6 sm:p-10">
          <div className="grid gap-8 md:grid-cols-[1.25fr_1fr] md:items-center">
            <div className="flex flex-wrap items-center gap-6 border-b border-white/10 pb-6 md:border-b-0 md:border-r md:pb-0 md:pr-8">
              <ProgressRing
                value={overallPct}
                size={76}
                strokeWidth={6}
                color="#22D3EE"
                label={`Overall mastery ${overallPct}%`}
              />
              <div className="grid flex-1 grid-cols-3 gap-4">
                <div>
                  <div className="text-xs text-[#9CA3AF]">Mastered</div>
                  <div className="mt-1 font-mono text-2xl font-semibold text-[#FFFFFF]">
                    {totalMastered}
                  </div>
                  <div className="font-mono text-xs text-[#67E8F9]">
                    / {totalItems.toLocaleString()}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#9CA3AF]">Saved pins</div>
                  <div className="mt-1 font-mono text-2xl font-semibold text-[#FFFFFF]">
                    {savedPinsCount}
                  </div>
                  <div className="text-xs text-[#9CA3AF]">MCQs &amp; cards</div>
                </div>
                <div>
                  <div className="text-xs text-[#9CA3AF]">Interviews</div>
                  <div className="mt-1 font-mono text-2xl font-semibold text-[#FFFFFF]">
                    {interviewsDone}
                  </div>
                  <div className="font-mono text-xs text-[#FBBF24]">
                    / {totalInterviewQuestions}
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-2 text-sm leading-relaxed text-[#A1A1AA]">
              <p className="font-medium text-[#FFFFFF]">
                Saved locally in this browser — zero cloud latency.
              </p>
              <p className="text-xs text-[#9CA3AF]">
                Answers, flashcard mastery, pins, and syllabus checkboxes stay
                on this device in localStorage. Export a JSON backup anytime
                from the{" "}
                <Link
                  href="/syllabus"
                  className="text-[#67E8F9] underline underline-offset-4"
                >
                  Syllabus page
                </Link>
                .
              </p>
            </div>
          </div>
        </div>

        {/* 8. CONTINUE */}
        <section className="piece-8 pt-4">
          <div className="context space-y-2">
            <h2 className="ts-title text-2xl leading-tight text-[#FFFFFF] sm:text-4xl">
              Ready to master {selectedSubject.name}?
            </h2>
            <p className="text-sm leading-relaxed text-[#A1A1AA] sm:text-base">
              {selectedSubject.desc}
            </p>
          </div>

          <div className="action flex flex-wrap items-center gap-3">
            <Link
              href={`/subjects/${selectedSubject.id}?tab=cards`}
              className="ts-button"
            >
              Open {selectedSubject.short} Flashcards
            </Link>
            <Link
              href={`/subjects/${selectedSubject.id}`}
              className="inline-flex items-center rounded-full border border-white/15 bg-[#111216] px-5 py-3 text-sm font-medium text-[#F4F4F5] hover:border-cyan-400/50"
            >
              Practice MCQs
            </Link>
          </div>

          <div className="work pin-card p-5">
            <div className="flex items-center justify-between text-xs text-[#9CA3AF]">
              <span>Selected board</span>
              <span className="font-mono text-[#FBBF24]">
                {selectedSubject.weightage}% HEC weight
              </span>
            </div>
            <div className="mt-2 ts-title text-xl text-[#FFFFFF]">
              {selectedSubject.name}
            </div>
            <div className="mt-3 flex flex-wrap gap-3 font-mono text-xs text-[#A1A1AA]">
              <span>{selectedSubject.mcqCount} MCQs</span>
              <span>·</span>
              <span className="text-[#67E8F9]">
                {selectedSubject.cardCount} 3D Flashcards
              </span>
              {selectedSubject.promptCount > 0 && (
                <>
                  <span>·</span>
                  <span>{selectedSubject.promptCount} Open Prompts</span>
                </>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
