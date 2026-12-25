"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Check, Eye, EyeOff, RotateCcw } from "lucide-react";
import type {
  FlashcardItem,
  InterviewRole,
  McqQuestion,
  SubjectManifest,
} from "@/types/nsct";
import { FormattedText } from "@/components/FormattedText";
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
  const [heroRevealed, setHeroRevealed] = useState(false);

  const [tryMode, setTryMode] = useState<"mcq" | "card">("mcq");
  const [tryChosen, setTryChosen] = useState<number | null>(null);
  const [tryCardRevealed, setTryCardRevealed] = useState(false);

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
    setHeroRevealed(false);
    setTryChosen(null);
    setTryCardRevealed(false);
  };

  return (
    <div className="space-y-20 pb-12 sm:space-y-24">
      {/* ==================== 1. OPENING (COURIER HANDOFF) ==================== */}
      <section className="ts-courier pt-4 sm:pt-8">
        <h1 className="title ts-title text-[2.2rem] leading-[1.06] text-[#15171A] sm:text-[3.25rem] lg:text-[3.75rem]">
          HEC NSCT prep, offline and complete.
        </h1>

        <p className="context max-w-[44ch] text-base leading-relaxed text-[#464A52] sm:text-lg">
          Ten official Annexure-A subjects, {totalMcqs.toLocaleString()}{" "}
          explained MCQs, {totalCards.toLocaleString()} concept flashcards, and
          a weighted mock exam — running locally in your browser with no account
          or network required.
        </p>

        {/* Carrier: pick any of the 10 official subjects to hand to the live sample */}
        <div className="work space-y-2.5">
          <div className="flex items-center justify-between text-xs text-[#575B64]">
            <span>Select a subject to inspect a live concept card</span>
            <span className="font-mono">100% weight</span>
          </div>
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-2">
            {manifest.map((subj) => {
              const active = subj.id === selectedSubject.id;
              return (
                <button
                  key={subj.id}
                  type="button"
                  onClick={() => handleSelectSubject(subj.id)}
                  aria-pressed={active}
                  className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-sm transition-colors ${
                    active
                      ? "border-[#15171A] bg-[#15171A] text-[#FFFFFF]"
                      : "border-[#DDD7CE] bg-[#FFFFFF] text-[#15171A] hover:border-[#15171A]/40"
                  }`}
                >
                  <span className="truncate font-medium">{subj.short}</span>
                  <span
                    className={`shrink-0 font-mono text-xs ${
                      active ? "text-[#F6F4F0]/80" : "text-[#575B64]"
                    }`}
                  >
                    {subj.weightage}%
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Delivered Sample + Action anchored together at destination */}
        <div className="other flex flex-col justify-between gap-5 rounded-xl border border-[#DDD7CE] bg-[#FFFFFF] p-6 sm:p-7">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EDE9E2] pb-3.5">
              <div>
                <div className="text-sm font-semibold text-[#15171A]">
                  {selectedSubject.name}
                </div>
                <div className="text-xs text-[#575B64]">
                  {selectedSample?.card.topic ?? "Syllabus Concept"}
                </div>
              </div>
              <span className="font-mono text-xs text-[#464A52]">
                {selectedSubject.mcqCount} MCQs · {selectedSubject.cardCount} cards
              </span>
            </div>

            {selectedSample ? (
              <div className="mt-5 space-y-4">
                <FormattedText
                  text={selectedSample.card.prompt}
                  block
                  className="text-base font-medium leading-relaxed text-[#15171A]"
                />

                {heroRevealed ? (
                  <div className="space-y-3">
                    <div className="rounded-lg border border-[#DDD7CE] bg-[#F6F4F0] p-4">
                      <FormattedText
                        text={selectedSample.card.answer}
                        block
                        className="text-sm leading-relaxed text-[#15171A]"
                      />
                    </div>
                    {selectedSample.card.note && (
                      <div className="rounded-lg border border-[#B7E4C7] bg-[#ECFDF3] px-3.5 py-2.5 text-xs leading-relaxed text-[#166534]">
                        <FormattedText text={selectedSample.card.note} />
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => setHeroRevealed(false)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#464A52] hover:text-[#15171A]"
                    >
                      <EyeOff className="h-3.5 w-3.5" />
                      <span>Hide answer</span>
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setHeroRevealed(true)}
                    className="inline-flex items-center gap-2 rounded-lg border border-[#DDD7CE] bg-[#F6F4F0] px-4 py-2.5 text-sm font-medium text-[#15171A] transition-colors hover:border-[#15171A]/40 hover:bg-[#EDE9E2]"
                  >
                    <Eye className="h-4 w-4" />
                    <span>Reveal concept answer</span>
                  </button>
                )}
              </div>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EDE9E2] pt-4">
            <Link
              href={`/subjects/${selectedSubject.id}?tab=cards`}
              className="ts-button"
            >
              Open {selectedSubject.short} Flashcards
            </Link>
            <div className="flex flex-wrap items-center gap-4 text-sm font-medium">
              <Link
                href={`/subjects/${selectedSubject.id}`}
                className="text-[#15171A] underline decoration-[#BDB5A8] underline-offset-4 hover:decoration-[#15171A]"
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

      {/* ==================== EDITORIAL STORY FLOW (PIECES 2–8) ==================== */}
      <div className="ts-flow space-y-20 sm:space-y-24">
        {/* 2. SCOPE */}
        <section className="piece-2 border-t border-[#DDD7CE] pt-12">
          <h2 className="heading ts-title text-2xl leading-tight text-[#15171A] sm:text-4xl">
            Mapped to the official HEC Annexure-A exam blueprint
          </h2>
          <div className="context space-y-3 text-base leading-relaxed text-[#464A52]">
            <p>
              Based on HEC circular{" "}
              <span className="font-mono text-sm text-[#15171A]">
                HEC/Academics/SkillTest/2026/8656
              </span>{" "}
              (28 January 2026), the National Skill Competency Test is a free
              Computer-Based Test administered by Virtual University of Pakistan
              for 7th and 8th semester computing graduates.
            </p>
            <p className="text-sm text-[#575B64]">
              Part A weights 10 competency domains to 100% (20% Analytical, 70%
              core engineering pillars, 10% OS and Cyber Security). Part B is a
              30-minute AI Prompt Writing task (300–600 words).
            </p>
          </div>
        </section>

        {/* 3. TRY IT — Interactive MCQ & Flashcard Switcher */}
        <section className="piece-3 border-t border-[#DDD7CE] pt-12">
          <div className="work rounded-xl border border-[#DDD7CE] bg-[#FFFFFF] p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EDE9E2] pb-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTryMode("mcq")}
                  className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors ${
                    tryMode === "mcq"
                      ? "bg-[#15171A] text-[#FFFFFF]"
                      : "bg-[#F6F4F0] text-[#464A52] hover:text-[#15171A]"
                  }`}
                >
                  Practice MCQ
                </button>
                <button
                  type="button"
                  onClick={() => setTryMode("card")}
                  className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors ${
                    tryMode === "card"
                      ? "bg-[#15171A] text-[#FFFFFF]"
                      : "bg-[#F6F4F0] text-[#464A52] hover:text-[#15171A]"
                  }`}
                >
                  Concept Flashcard
                </button>
              </div>
              <div className="flex items-center gap-3 text-xs text-[#575B64]">
                <span>{selectedSubject.name}</span>
                {tryMode === "mcq" && tryChosen !== null && (
                  <button
                    type="button"
                    onClick={() => setTryChosen(null)}
                    className="inline-flex items-center gap-1 font-medium text-[#15171A] hover:underline"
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
                  className="text-base font-medium leading-relaxed text-[#15171A]"
                />
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {selectedSample.mcq.options.map((opt, idx) => {
                    const locked = tryChosen !== null;
                    const isPicked = tryChosen === idx;
                    const isRight = idx === selectedSample.mcq.answer;
                    let cls =
                      "border-[#DDD7CE] bg-[#F6F4F0] text-[#15171A] hover:border-[#15171A]/45 hover:bg-[#FFFFFF]";
                    if (locked) {
                      if (isRight) {
                        cls = "border-[#166534] bg-[#ECFDF3] text-[#166534]";
                      } else if (isPicked) {
                        cls = "border-[#991B1B] bg-[#FEF2F2] text-[#991B1B]";
                      } else {
                        cls = "border-[#EDE9E2] bg-[#FAF9F7] text-[#575B64]";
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
                  <div className="rounded-lg border border-[#B7E4C7] bg-[#ECFDF3] p-4 text-sm text-[#15171A]">
                    <div className="mb-1 text-xs font-semibold text-[#166534]">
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
                <div className="text-xs text-[#575B64]">
                  Topic: {selectedSample.card.topic}
                </div>
                <FormattedText
                  text={selectedSample.card.prompt}
                  block
                  className="text-base font-medium leading-relaxed text-[#15171A]"
                />
                {tryCardRevealed ? (
                  <div className="space-y-3">
                    <div className="rounded-lg border border-[#DDD7CE] bg-[#F6F4F0] p-4 text-sm leading-relaxed text-[#15171A]">
                      <FormattedText text={selectedSample.card.answer} block />
                    </div>
                    {selectedSample.card.note && (
                      <div className="rounded-lg border border-[#B7E4C7] bg-[#ECFDF3] px-4 py-2.5 text-xs text-[#166534]">
                        <FormattedText text={selectedSample.card.note} />
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => setTryCardRevealed(false)}
                      className="text-xs font-medium text-[#464A52] hover:text-[#15171A]"
                    >
                      Hide answer
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setTryCardRevealed(true)}
                    className="rounded-lg border border-[#DDD7CE] bg-[#F6F4F0] px-4 py-2.5 text-sm font-medium text-[#15171A] hover:border-[#15171A]/40"
                  >
                    Reveal full explanation
                  </button>
                )}
              </div>
            )}
          </div>

          <h2 className="heading ts-title text-2xl leading-tight text-[#15171A] sm:text-3xl">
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
        <section className="piece-4 border-t border-[#DDD7CE] pt-12">
          <h2 className="heading ts-title text-2xl leading-tight text-[#15171A] sm:text-4xl">
            All ten subjects, {totalItems.toLocaleString()} study items
          </h2>

          <div className="records overflow-x-auto rounded-xl border border-[#DDD7CE] bg-[#FFFFFF]">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#DDD7CE] bg-[#F6F4F0] text-xs font-medium text-[#464A52]">
                  <th className="px-4 py-3">Subject</th>
                  <th className="px-4 py-3 text-right">HEC Weight</th>
                  <th className="px-4 py-3 text-right">MCQs</th>
                  <th className="px-4 py-3 text-right">Flashcards</th>
                  <th className="px-4 py-3 text-right">Mastered</th>
                  <th className="px-4 py-3 text-right">Open</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDE9E2]">
                {manifest.map((s) => {
                  const done = masteredBySubject[s.id] ?? 0;
                  const pct =
                    s.totalCount > 0
                      ? Math.round((done / s.totalCount) * 100)
                      : 0;
                  return (
                    <tr
                      key={s.id}
                      className="transition-colors hover:bg-[#FAF8F5]"
                    >
                      <td className="px-4 py-3.5">
                        <Link
                          href={`/subjects/${s.id}`}
                          className="font-medium text-[#15171A] hover:text-[#C2410C]"
                        >
                          {s.name}
                        </Link>
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-xs text-[#15171A]">
                        {s.weightage}%
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-xs text-[#464A52]">
                        {s.mcqCount}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-xs text-[#464A52]">
                        {s.cardCount}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-xs text-[#464A52]">
                        {done}/{s.totalCount} ({pct}%)
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-3 text-xs font-medium">
                          <Link
                            href={`/subjects/${s.id}?tab=cards`}
                            className="text-[#464A52] hover:text-[#15171A]"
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
                <tr className="border-t border-[#DDD7CE] bg-[#F6F4F0] text-xs font-semibold text-[#15171A]">
                  <td className="px-4 py-3">Total (includes 112 Cyber open prompts)</td>
                  <td className="px-4 py-3 text-right font-mono">100%</td>
                  <td className="px-4 py-3 text-right font-mono">
                    {totalMcqs.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-right font-mono">
                    {totalCards.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-right font-mono">
                    {totalMastered}/{totalItems.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link href="/boards" className="text-[#C2410C] hover:underline">
                      All boards
                    </Link>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </section>

        {/* 5. EXCEPTION — Code Tracing & Exam-Day Weight Scale */}
        <section className="piece-5 border-t border-[#DDD7CE] pt-12">
          <div className="work scroll-slide-right overflow-hidden rounded-xl border border-[#272A30] bg-[#15171A] p-5 text-[#F6F4F0] sm:p-6">
            <div className="flex items-center justify-between border-b border-[#272A30] pb-3 font-mono text-xs text-[#9FA5B0]">
              <span>code-trace-example.py</span>
              <span>Mutable default trap</span>
            </div>
            <pre className="mt-4 overflow-x-auto font-mono text-xs leading-relaxed text-[#F6F4F0] sm:text-sm">
              <code>{`def add_task(task, todo=[]):
    todo.append(task)
    return todo

print(add_task("Study"))  # ['Study']
print(add_task("Code"))   # ['Study', 'Code']`}</code>
            </pre>
            <p className="mt-4 border-t border-[#272A30] pt-3.5 text-xs leading-relaxed text-[#CBD0D8]">
              Default list arguments bind once at function definition time, not
              on each call. Use <code className="font-mono text-[#FDE68A]">todo=None</code>{" "}
              and create a new list inside the body.
            </p>
          </div>

          <div className="other scroll-slide-left rounded-xl border border-[#DDD7CE] bg-[#FFFFFF] p-5">
            <div className="text-xs font-medium text-[#575B64]">
              Exam weight distribution (100%)
            </div>
            <div className="mt-3 flex h-3 w-full overflow-hidden rounded-full bg-[#EDE9E2]">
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
            <div className="mt-3 flex items-center justify-between text-xs text-[#464A52]">
              <span>Analytical: 20%</span>
              <span>7 Core Pillars: 70%</span>
              <span>OS + Cyber: 10%</span>
            </div>
          </div>

          <div className="context space-y-2.5 text-sm leading-relaxed text-[#464A52]">
            <h3 className="ts-title text-xl text-[#15171A]">
              Inline code, SQL schemas, and Part B prompt writing
            </h3>
            <p>
              Questions referencing code traces, SQL tables, or state diagrams
              include their full snippet inline. For Part B, review the 4-part
              prompt checklist (Role, Context, Constraints, Output Format) on
              the{" "}
              <Link
                href="/syllabus"
                className="font-medium text-[#15171A] underline decoration-[#BDB5A8] underline-offset-4 hover:decoration-[#15171A]"
              >
                Syllabus page
              </Link>
              .
            </p>
          </div>
        </section>

        {/* 6. ALTERNATIVE — Weighted Mock vs Role Interviews on One Axis */}
        <section className="piece-6 border-t border-[#DDD7CE] pt-12">
          <h2 className="heading ts-title text-2xl leading-tight text-[#15171A] sm:text-4xl">
            Two timed and career tracks beyond subject study
          </h2>

          <div className="work scroll-slide-left flex flex-col justify-between rounded-xl border border-[#DDD7CE] bg-[#FFFFFF] p-6">
            <div className="space-y-2">
              <div className="font-mono text-xs text-[#575B64]">
                100 Qs · 90 min  /  40 Qs · 35 min
              </div>
              <h3 className="ts-title text-2xl text-[#15171A]">
                Weighted CBT Mock Exam
              </h3>
              <p className="text-sm leading-relaxed text-[#464A52]">
                Samples questions strictly proportional to HEC Annexure-A
                weights from the 2,017-MCQ pool, tracks flagged items, and
                outputs a per-subject score breakdown with filtered answer
                review.
              </p>
            </div>
            <div className="mt-6">
              <Link
                href="/mock-exam"
                className="inline-flex items-center rounded-full bg-[#15171A] px-5 py-2.5 text-sm font-medium text-[#FFFFFF] hover:bg-[#2C3038]"
              >
                Open Mock Simulator
              </Link>
            </div>
          </div>

          <div className="other scroll-slide-right flex flex-col justify-between rounded-xl border border-[#DDD7CE] bg-[#FFFFFF] p-6">
            <div className="space-y-2">
              <div className="font-mono text-xs text-[#575B64]">
                {totalInterviewQuestions} Qs · {roles.length} IT roles · 44 engineering cases
              </div>
              <h3 className="ts-title text-2xl text-[#15171A]">
                Role Interviews &amp; Case Studies
              </h3>
              <p className="text-sm leading-relaxed text-[#464A52]">
                Prepare for graduate interviews across SWE, Frontend, Backend,
                AI/ML, Data, Cyber, DevOps, and QA — paired with 12 company
                engineering blogs, 8 landmark CS papers, and 24 system
                playbooks.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/interviews"
                className="inline-flex items-center rounded-full border border-[#15171A] bg-[#FFFFFF] px-5 py-2.5 text-sm font-medium text-[#15171A] hover:bg-[#F6F4F0]"
              >
                Browse Interviews
              </Link>
              <Link
                href="/solutions"
                className="inline-flex items-center rounded-full border border-[#DDD7CE] bg-[#F6F4F0] px-5 py-2.5 text-sm font-medium text-[#464A52] hover:text-[#15171A]"
              >
                Read Case Studies
              </Link>
            </div>
          </div>

          <p className="context text-sm leading-relaxed text-[#575B64]">
            Use Concept Flashcards and Study mode to cover weak topics first,
            then test exam pacing under the 90-minute CBT timer.
          </p>
        </section>

        {/* 7. CONSEQUENCE — Full-Width Local Progress & Storage Reality */}
        <div className="scroll-band -mx-4 bg-[#15171A] px-4 py-12 text-[#F6F4F0] sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
          <div className="mx-auto grid max-w-6xl gap-8 md:grid-cols-[1.2fr_1fr] md:items-center">
            <div className="grid grid-cols-3 gap-4 border-b border-[#272A30] pb-6 md:border-b-0 md:border-r md:pb-0 md:pr-8">
              <div>
                <div className="text-xs text-[#9FA5B0]">Mastered items</div>
                <div className="mt-1 font-mono text-2xl font-semibold text-[#FFFFFF] sm:text-3xl">
                  {totalMastered}
                </div>
                <div className="mt-0.5 font-mono text-xs text-[#9FA5B0]">
                  of {totalItems.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#9FA5B0]">Saved pins</div>
                <div className="mt-1 font-mono text-2xl font-semibold text-[#FFFFFF] sm:text-3xl">
                  {savedPinsCount}
                </div>
                <div className="mt-0.5 text-xs text-[#9FA5B0]">
                  MCQs &amp; cards
                </div>
              </div>
              <div>
                <div className="text-xs text-[#9FA5B0]">Interviews</div>
                <div className="mt-1 font-mono text-2xl font-semibold text-[#FFFFFF] sm:text-3xl">
                  {interviewsDone}
                </div>
                <div className="mt-0.5 font-mono text-xs text-[#9FA5B0]">
                  of {totalInterviewQuestions}
                </div>
              </div>
            </div>

            <div className="space-y-2 text-sm leading-relaxed text-[#CBD0D8]">
              <p className="font-medium text-[#FFFFFF]">
                Saved locally in this browser — no cloud sync.
              </p>
              <p className="text-xs text-[#9FA5B0]">
                Answers, flashcard mastery, pins, and syllabus checkboxes stay
                on this device in localStorage. If you switch devices or clear
                browser data, export a JSON backup first from the{" "}
                <Link
                  href="/syllabus"
                  className="text-[#FFFFFF] underline underline-offset-4"
                >
                  Syllabus page
                </Link>
                .
              </p>
            </div>
          </div>
        </div>

        {/* 8. CONTINUE — Bring Back Chosen Subject Next to Final Action */}
        <section className="piece-8 pt-4">
          <div className="context space-y-2">
            <h2 className="ts-title text-2xl leading-tight text-[#15171A] sm:text-4xl">
              Ready to study {selectedSubject.name}?
            </h2>
            <p className="text-sm leading-relaxed text-[#464A52] sm:text-base">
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
              className="inline-flex items-center rounded-full border border-[#DDD7CE] bg-[#FFFFFF] px-5 py-3 text-sm font-medium text-[#15171A] hover:border-[#15171A]/40"
            >
              Practice MCQs
            </Link>
          </div>

          <div className="work rounded-xl border border-[#DDD7CE] bg-[#FFFFFF] p-5">
            <div className="flex items-center justify-between text-xs text-[#575B64]">
              <span>Selected board</span>
              <span className="font-mono text-[#15171A]">
                {selectedSubject.weightage}% HEC weight
              </span>
            </div>
            <div className="mt-2 ts-title text-xl text-[#15171A]">
              {selectedSubject.name}
            </div>
            <div className="mt-3 flex flex-wrap gap-3 font-mono text-xs text-[#464A52]">
              <span>{selectedSubject.mcqCount} MCQs</span>
              <span>·</span>
              <span>{selectedSubject.cardCount} Concept Flashcards</span>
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
