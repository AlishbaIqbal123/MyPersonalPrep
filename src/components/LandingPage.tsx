"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Check, RefreshCw, RotateCcw } from "lucide-react";
import type {
  FlashcardItem,
  InterviewRole,
  McqQuestion,
  SubjectManifest,
} from "@/types/nsct";
import { FormattedText } from "@/components/FormattedText";
import { ProgressRing } from "@/components/ProgressRing";
import { StudyStoryScrubber } from "@/components/StudyStoryScrubber";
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
      {/* ==================== 1. CINEMATIC BOOK-OPENING SCROLL STORY ==================== */}
      <StudyStoryScrubber
        totalItems={totalItems}
        totalCards={totalCards}
        totalMcqs={totalMcqs}
      />

      {/* ==================== 2. INTERACTIVE SUBJECT + 3D FLIP FLASHCARD HANDOFF ==================== */}
      <section className="ts-courier scroll-reveal pt-2">
        <h2 className="title ts-title text-[2rem] leading-[1.08] text-[#1C1917] sm:text-[3rem]">
          Pick a subject, flip a real 3D concept card.
        </h2>

        <p className="context max-w-[44ch] text-base leading-relaxed text-[#57534E]">
          Every one of the 10 HEC Annexure-A subjects includes full-course
          concept flashcards paired with explained MCQs and local progress
          tracking.
        </p>

        {/* Subject Selector Rail */}
        <div className="work space-y-2.5">
          <div className="flex items-center justify-between text-xs text-[#6C665F]">
            <span>Select a subject to load its 3D flashcard</span>
            <span className="font-mono font-medium text-[#C2410C]">
              100% weight
            </span>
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
                  className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-sm transition-all ${
                    active
                      ? "border-[#1C1917] bg-[#1C1917] text-[#FFFFFF] shadow-sm"
                      : "border-[#E4DACD] bg-[#FFFFFF] text-[#1C1917] hover:border-[#C2410C]/45 hover:bg-[#FAF7F2]"
                  }`}
                >
                  <span className="truncate font-medium">{subj.short}</span>
                  <span
                    className={`shrink-0 font-mono text-xs ${
                      active ? "text-[#FAF7F2]/80" : "text-[#6C665F]"
                    }`}
                  >
                    {subj.weightage}%
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Live 3D Flip Flashcard + Action */}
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
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F2EBE1] pb-3.5">
                    <div>
                      <div className="text-sm font-semibold text-[#1C1917]">
                        {selectedSubject.name}
                      </div>
                      <div className="text-xs font-medium text-[#C2410C]">
                        {selectedSample?.card.topic ?? "Syllabus Concept"}
                      </div>
                    </div>
                    <span className="font-mono text-xs text-[#57534E]">
                      {selectedSubject.mcqCount} MCQs · {selectedSubject.cardCount} cards
                    </span>
                  </div>

                  {selectedSample && (
                    <FormattedText
                      text={selectedSample.card.prompt}
                      block
                      className="mt-5 text-base font-medium leading-relaxed text-[#1C1917] sm:text-lg"
                    />
                  )}
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[#F2EBE1] pt-3.5 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#C2410C]">
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>Click card to flip for concept answer</span>
                  </span>
                  <span className="font-mono text-[#6C665F]">Front</span>
                </div>
              </div>

              {/* Back Face */}
              <div className="flip-face flip-face-back absolute inset-0 flex flex-col justify-between rounded-2xl border border-[#B7D7C4] bg-[#F5FBF7] p-6 shadow-md sm:p-7">
                <div className="space-y-3 overflow-y-auto">
                  <div className="flex items-center justify-between border-b border-[#D6EADF] pb-2.5 text-xs">
                    <span className="font-semibold text-[#2F6F4E]">
                      Concept Answer
                    </span>
                    <span className="font-mono text-[#6C665F]">Back</span>
                  </div>
                  {selectedSample && (
                    <>
                      <FormattedText
                        text={selectedSample.card.answer}
                        block
                        className="text-sm leading-relaxed text-[#1C1917]"
                      />
                      {selectedSample.card.note && (
                        <div className="rounded-xl border border-[#F3D1B0] bg-[#FFF8F1] px-3.5 py-2.5 text-xs leading-relaxed text-[#9A3412]">
                          <FormattedText text={selectedSample.card.note} />
                        </div>
                      )}
                    </>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#D6EADF] pt-3 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#2F6F4E]">
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>Click to flip back</span>
                  </span>
                  <span className="font-mono text-[#6C665F]">
                    {selectedSubject.short}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E4DACD] bg-[#FFFFFF] px-4 py-3.5">
            <Link
              href={`/subjects/${selectedSubject.id}?tab=cards`}
              className="ts-button"
            >
              Open {selectedSubject.short} Flashcards
            </Link>
            <div className="flex flex-wrap items-center gap-4 text-sm font-medium">
              <Link
                href={`/subjects/${selectedSubject.id}`}
                className="text-[#1C1917] underline decoration-[#CBBBA7] underline-offset-4 hover:decoration-[#1C1917]"
              >
                Practice MCQs
              </Link>
              <Link
                href="/mock-exam"
                className="text-[#C2410C] underline decoration-[#C2410C]/40 underline-offset-4 hover:decoration-[#C2410C]"
              >
                Weighted Mock
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== EDITORIAL STORY FLOW ==================== */}
      <div className="ts-flow space-y-20 overflow-x-clip sm:space-y-24">
        {/* 3. TRY IT — Interactive MCQ & Flashcard Switcher */}
        <section className="piece-3 border-t border-[#E4DACD] pt-12">
          <div className="work pin-card p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F2EBE1] pb-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTryMode("mcq")}
                  className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                    tryMode === "mcq"
                      ? "bg-[#1C1917] text-[#FFFFFF]"
                      : "bg-[#F2EBE1] text-[#57534E] hover:text-[#1C1917]"
                  }`}
                >
                  Practice MCQ
                </button>
                <button
                  type="button"
                  onClick={() => setTryMode("card")}
                  className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                    tryMode === "card"
                      ? "bg-[#1C1917] text-[#FFFFFF]"
                      : "bg-[#F2EBE1] text-[#57534E] hover:text-[#1C1917]"
                  }`}
                >
                  Concept Flashcard
                </button>
              </div>
              <div className="flex items-center gap-3 text-xs text-[#6C665F]">
                <span className="font-medium text-[#1C1917]">
                  {selectedSubject.name}
                </span>
                {tryMode === "mcq" && tryChosen !== null && (
                  <button
                    type="button"
                    onClick={() => setTryChosen(null)}
                    className="inline-flex items-center gap-1 font-medium text-[#C2410C] hover:underline"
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
                  className="text-base font-medium leading-relaxed text-[#1C1917]"
                />
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {selectedSample.mcq.options.map((opt, idx) => {
                    const locked = tryChosen !== null;
                    const isPicked = tryChosen === idx;
                    const isRight = idx === selectedSample.mcq.answer;
                    let cls =
                      "border-[#E4DACD] bg-[#FAF7F2] text-[#1C1917] hover:border-[#1C1917]/40 hover:bg-[#FFFFFF]";
                    if (locked) {
                      if (isRight) {
                        cls =
                          "border-[#2F6F4E] bg-[#EDF6F0] text-[#2F6F4E]";
                      } else if (isPicked) {
                        cls = "border-[#991B1B] bg-[#FEF2F2] text-[#991B1B]";
                      } else {
                        cls = "border-[#F2EBE1] bg-[#FAF7F2] text-[#6C665F]";
                      }
                    }
                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={locked}
                        onClick={() => setTryChosen(idx)}
                        className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors ${cls}`}
                      >
                        <span className="mt-0.5 font-mono text-xs font-semibold">
                          {LETTERS[idx]}
                        </span>
                        <span className="flex-1">
                          <FormattedText text={opt} />
                        </span>
                        {locked && isRight && (
                          <Check className="mt-0.5 h-4 w-4 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
                {tryChosen !== null && (
                  <div className="rounded-xl border border-[#B7D7C4] bg-[#EDF6F0] p-4 text-sm text-[#1C1917]">
                    <div className="mb-1 text-xs font-semibold text-[#2F6F4E]">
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
                <div className="text-xs font-medium text-[#C2410C]">
                  Topic: {selectedSample.card.topic}
                </div>
                <FormattedText
                  text={selectedSample.card.prompt}
                  block
                  className="text-base font-medium leading-relaxed text-[#1C1917]"
                />
                {tryCardFlipped ? (
                  <div className="space-y-3">
                    <div className="rounded-xl border border-[#E4DACD] bg-[#FAF7F2] p-4 text-sm leading-relaxed text-[#1C1917]">
                      <FormattedText text={selectedSample.card.answer} block />
                    </div>
                    {selectedSample.card.note && (
                      <div className="rounded-xl border border-[#B7D7C4] bg-[#EDF6F0] px-4 py-2.5 text-xs text-[#2F6F4E]">
                        <FormattedText text={selectedSample.card.note} />
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => setTryCardFlipped(false)}
                      className="text-xs font-medium text-[#57534E] hover:text-[#1C1917]"
                    >
                      Hide answer
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setTryCardFlipped(true)}
                    className="rounded-full border border-[#E4DACD] bg-[#FAF7F2] px-5 py-2.5 text-sm font-medium text-[#1C1917] hover:border-[#1C1917]/40"
                  >
                    Reveal full explanation
                  </button>
                )}
              </div>
            )}
          </div>

          <h2 className="heading ts-title text-2xl leading-tight text-[#1C1917] sm:text-3xl">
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
        <section className="piece-4 border-t border-[#E4DACD] pt-12">
          <h2 className="heading ts-title text-2xl leading-tight text-[#1C1917] sm:text-4xl">
            All ten subjects, {totalItems.toLocaleString()} study items
          </h2>

          <div className="records pin-card min-w-0 max-w-full overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#E4DACD] bg-[#FAF7F2] text-xs font-medium text-[#57534E]">
                  <th className="px-4 py-3">Subject</th>
                  <th className="px-4 py-3 text-right">HEC Weight</th>
                  <th className="px-4 py-3 text-right">MCQs</th>
                  <th className="px-4 py-3 text-right">3D Cards</th>
                  <th className="px-4 py-3 text-right">Mastered</th>
                  <th className="px-4 py-3 text-right">Open</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2EBE1]">
                {manifest.map((s) => {
                  const done = masteredBySubject[s.id] ?? 0;
                  const pct =
                    s.totalCount > 0
                      ? Math.round((done / s.totalCount) * 100)
                      : 0;
                  return (
                    <tr
                      key={s.id}
                      className="transition-colors hover:bg-[#FAF7F2]/80"
                    >
                      <td className="px-4 py-3.5">
                        <Link
                          href={`/subjects/${s.id}`}
                          className="font-medium text-[#1C1917] hover:text-[#C2410C]"
                        >
                          {s.name}
                        </Link>
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-xs text-[#C2410C]">
                        {s.weightage}%
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-xs text-[#57534E]">
                        {s.mcqCount}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-xs text-[#57534E]">
                        {s.cardCount}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-xs text-[#2F6F4E]">
                        {done}/{s.totalCount} ({pct}%)
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-3 text-xs font-medium">
                          <Link
                            href={`/subjects/${s.id}?tab=cards`}
                            className="text-[#57534E] hover:text-[#1C1917]"
                          >
                            Cards
                          </Link>
                          <Link
                            href={`/subjects/${s.id}`}
                            className="text-[#C2410C] hover:underline"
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
                <tr className="border-t border-[#E4DACD] bg-[#FAF7F2] text-xs font-semibold text-[#1C1917]">
                  <td className="px-4 py-3">
                    Total (includes 112 Cyber open prompts)
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-[#C2410C]">
                    100%
                  </td>
                  <td className="px-4 py-3 text-right font-mono">
                    {totalMcqs.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-right font-mono">
                    {totalCards.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-[#2F6F4E]">
                    {totalMastered}/{totalItems.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href="/boards"
                      className="text-[#C2410C] hover:underline"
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
        <section className="piece-5 border-t border-[#E4DACD] pt-12">
          <div className="work scroll-slide-right overflow-hidden rounded-2xl border border-[#292524] bg-[#1C1917] p-5 text-[#FAF7F2] shadow-lg sm:p-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-3 font-mono text-xs text-[#A8A29E]">
              <span>code-trace-example.py</span>
              <span className="text-[#FBBF24]">Mutable default trap</span>
            </div>
            <pre className="mt-4 overflow-x-auto font-mono text-xs leading-relaxed text-[#FAF7F2] sm:text-sm">
              <code>{`def add_task(task, todo=[]):
    todo.append(task)
    return todo

print(add_task("Study"))  # ['Study']
print(add_task("Code"))   # ['Study', 'Code']`}</code>
            </pre>
            <p className="mt-4 border-t border-white/10 pt-3.5 text-xs leading-relaxed text-[#D6D3D1]">
              Default list arguments bind once at function definition time, not
              on each call. Use{" "}
              <code className="font-mono text-[#FDE68A]">todo=None</code> and
              create a new list inside the body.
            </p>
          </div>

          <div className="other scroll-slide-left pin-card p-5">
            <div className="text-xs font-medium text-[#6C665F]">
              Exam weight distribution (100%)
            </div>
            <div className="mt-3 flex h-3 w-full overflow-hidden rounded-full bg-[#F2EBE1]">
              {manifest.map((m) => (
                <div
                  key={m.id}
                  title={`${m.short}: ${m.weightage}%`}
                  style={{
                    width: `${m.weightage}%`,
                    backgroundColor: m.accent,
                  }}
                  className="h-full border-r border-white/70 last:border-r-0"
                />
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between text-xs text-[#57534E]">
              <span>Analytical: 20%</span>
              <span>7 Core Pillars: 70%</span>
              <span>OS + Cyber: 10%</span>
            </div>
          </div>

          <div className="context space-y-2.5 text-sm leading-relaxed text-[#57534E]">
            <h3 className="ts-title text-xl text-[#1C1917]">
              Inline code, SQL schemas, and Part B prompt writing
            </h3>
            <p>
              Questions referencing code traces, SQL tables, or state diagrams
              include their full snippet inline. For Part B, review the 4-part
              prompt checklist on the{" "}
              <Link
                href="/syllabus"
                className="font-medium text-[#1C1917] underline decoration-[#CBBBA7] underline-offset-4 hover:decoration-[#1C1917]"
              >
                Syllabus page
              </Link>
              .
            </p>
          </div>
        </section>

        {/* 6. ALTERNATIVE — Weighted Mock vs Role Interviews */}
        <section className="piece-6 border-t border-[#E4DACD] pt-12">
          <h2 className="heading ts-title text-2xl leading-tight text-[#1C1917] sm:text-4xl">
            Two timed and career tracks beyond subject study
          </h2>

          <div className="work scroll-slide-left pin-card flex flex-col justify-between p-6">
            <div className="space-y-2">
              <div className="font-mono text-xs text-[#C2410C]">
                100 Qs · 90 min / 40 Qs · 35 min
              </div>
              <h3 className="ts-title text-2xl text-[#1C1917]">
                Weighted CBT Mock Exam
              </h3>
              <p className="text-sm leading-relaxed text-[#57534E]">
                Samples questions strictly proportional to HEC Annexure-A
                weights from the 2,017-MCQ pool, tracks flagged items, and
                outputs a per-subject scorecard with filtered answer review.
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
              <div className="font-mono text-xs text-[#2F6F4E]">
                {totalInterviewQuestions} Qs · {roles.length} IT roles · 44
                engineering cases
              </div>
              <h3 className="ts-title text-2xl text-[#1C1917]">
                Role Interviews &amp; Case Studies
              </h3>
              <p className="text-sm leading-relaxed text-[#57534E]">
                Prepare for graduate interviews across SWE, Frontend, Backend,
                AI/ML, Data, Cyber, DevOps, and QA — paired with 12 company
                engineering blogs, 8 landmark CS papers, and 24 playbooks.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/interviews"
                className="inline-flex items-center rounded-full border border-[#1C1917] bg-[#FFFFFF] px-5 py-2.5 text-sm font-medium text-[#1C1917] hover:bg-[#FAF7F2]"
              >
                Browse Interviews
              </Link>
              <Link
                href="/solutions"
                className="inline-flex items-center rounded-full border border-[#E4DACD] bg-[#FAF7F2] px-5 py-2.5 text-sm font-medium text-[#57534E] hover:text-[#1C1917]"
              >
                Read Case Studies
              </Link>
            </div>
          </div>

          <p className="context text-sm leading-relaxed text-[#6C665F]">
            Use 3D Concept Flashcards and Study mode to build mastery first,
            then test exam pacing under the 90-minute CBT timer.
          </p>
        </section>

        {/* 7. CONSEQUENCE — Sunlit Progress Band with Live SVG Ring */}
        <div className="scroll-band rounded-3xl border border-[#E4DACD] bg-[#FFFFFF] p-6 shadow-[0_12px_36px_rgba(28,25,23,0.06)] sm:p-10">
          <div className="grid gap-8 md:grid-cols-[1.25fr_1fr] md:items-center">
            <div className="flex flex-wrap items-center gap-6 border-b border-[#F2EBE1] pb-6 md:border-b-0 md:border-r md:pb-0 md:pr-8">
              <ProgressRing
                value={overallPct}
                size={76}
                strokeWidth={6}
                color="#2F6F4E"
                label={`Overall mastery ${overallPct}%`}
              />
              <div className="grid flex-1 grid-cols-3 gap-4">
                <div>
                  <div className="text-xs text-[#6C665F]">Mastered</div>
                  <div className="mt-1 font-mono text-2xl font-semibold text-[#1C1917]">
                    {totalMastered}
                  </div>
                  <div className="font-mono text-xs text-[#2F6F4E]">
                    / {totalItems.toLocaleString()}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#6C665F]">Saved pins</div>
                  <div className="mt-1 font-mono text-2xl font-semibold text-[#1C1917]">
                    {savedPinsCount}
                  </div>
                  <div className="text-xs text-[#6C665F]">MCQs &amp; cards</div>
                </div>
                <div>
                  <div className="text-xs text-[#6C665F]">Interviews</div>
                  <div className="mt-1 font-mono text-2xl font-semibold text-[#1C1917]">
                    {interviewsDone}
                  </div>
                  <div className="font-mono text-xs text-[#C2410C]">
                    / {totalInterviewQuestions}
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-2 text-sm leading-relaxed text-[#57534E]">
              <p className="font-semibold text-[#1C1917]">
                Saved locally in this browser — zero cloud latency.
              </p>
              <p className="text-xs text-[#6C665F]">
                Answers, flashcard mastery, pins, and syllabus checkboxes stay
                on this device in localStorage. Export a JSON backup anytime
                from the{" "}
                <Link
                  href="/syllabus"
                  className="font-medium text-[#1C1917] underline underline-offset-4"
                >
                  Syllabus page
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
