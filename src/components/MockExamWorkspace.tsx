"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Flag,
  Lightbulb,
  Loader2,
  Play,
  RotateCcw,
  Trophy,
  XCircle,
} from "lucide-react";
import type { MockPoolItem, SubjectManifest } from "@/types/nsct";
import { CodeSnippetBlock } from "@/components/CodeSnippetBlock";
import { FormattedText } from "@/components/FormattedText";

interface Props {
  manifest: SubjectManifest[];
  pools?: Record<string, MockPoolItem[]>;
}

type PresetId = "official100" | "sprint40" | "custom";
type Phase = "setup" | "running" | "results";

const LETTERS = ["A", "B", "C", "D"];

let cachedStaticPools: Record<string, MockPoolItem[]> | null = null;

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function MockExamWorkspace({ manifest, pools: initialPools }: Props) {
  const [pools, setPools] = useState<Record<string, MockPoolItem[]> | null>(
    initialPools ?? cachedStaticPools
  );
  const [poolsError, setPoolsError] = useState<string | null>(null);

  const [phase, setPhase] = useState<Phase>("setup");
  const [preset, setPreset] = useState<PresetId>("official100");
  const [customSubjects, setCustomSubjects] = useState<string[]>(
    manifest.map((m) => m.id)
  );
  const [customCount, setCustomCount] = useState<number>(30);

  const [examQuestions, setExamQuestions] = useState<MockPoolItem[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(90 * 60);
  const [reviewFilter, setReviewFilter] = useState<"all" | "wrong" | "flagged">(
    "all"
  );

  useEffect(() => {
    if (pools) return;
    let active = true;
    fetch("/data/mock-pools.json")
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<{ pools: Record<string, MockPoolItem[]> }>;
      })
      .then((payload) => {
        if (!active) return;
        cachedStaticPools = payload.pools;
        setPools(payload.pools);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setPoolsError(
          err instanceof Error ? err.message : "Failed to load exam question bank"
        );
      });
    return () => {
      active = false;
    };
  }, [pools]);

  useEffect(() => {
    if (phase !== "running") return;
    if (secondsLeft <= 0) {
      setPhase("results");
      return;
    }
    const timer = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase, secondsLeft]);

  const startExam = (chosenPreset: PresetId) => {
    if (!pools) return;
    let picked: MockPoolItem[] = [];
    let durationSec = 90 * 60;

    if (chosenPreset === "official100" || chosenPreset === "sprint40") {
      const totalTarget = chosenPreset === "official100" ? 100 : 40;
      durationSec = chosenPreset === "official100" ? 90 * 60 : 35 * 60;

      for (const subj of manifest) {
        const count = Math.round((subj.weightage / 100) * totalTarget);
        const pool = shuffle(pools[subj.id] || []);
        picked.push(...pool.slice(0, count));
      }
      picked = shuffle(picked);
    } else {
      const selected = manifest.filter((m) => customSubjects.includes(m.id));
      const merged = shuffle(selected.flatMap((m) => pools[m.id] || []));
      picked = merged.slice(0, Math.min(customCount, merged.length));
      durationSec = Math.max(10, Math.round(picked.length * 0.9)) * 60;
    }

    if (picked.length === 0) return;
    setExamQuestions(picked);
    setCurrentIdx(0);
    setAnswers({});
    setFlagged({});
    setSecondsLeft(durationSec);
    setReviewFilter("all");
    setPhase("running");
  };

  const results = useMemo(() => {
    const total = examQuestions.length;
    const correct = examQuestions.reduce(
      (acc, q) => acc + (answers[q.id] === q.answer ? 1 : 0),
      0
    );
    const pct = total > 0 ? Math.round((correct / total) * 100) : 0;

    const bySubject: Record<
      string,
      {
        name: string;
        accent: string;
        weightage: number;
        total: number;
        correct: number;
      }
    > = {};
    for (const s of manifest) {
      bySubject[s.id] = {
        name: s.short,
        accent: s.accent,
        weightage: s.weightage,
        total: 0,
        correct: 0,
      };
    }
    for (const q of examQuestions) {
      const bucket = bySubject[q.subjectId];
      if (!bucket) continue;
      bucket.total += 1;
      if (answers[q.id] === q.answer) bucket.correct += 1;
    }

    return {
      total,
      correct,
      pct,
      breakdown: Object.values(bySubject).filter((b) => b.total > 0),
    };
  }, [examQuestions, answers, manifest]);

  if (phase === "setup") {
    const ready = Boolean(pools);

    return (
      <div className="space-y-8">
        <section className="pin-card relative overflow-hidden p-6 sm:p-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-20 h-60 w-60 rounded-full bg-[#FCEEEB] opacity-80 blur-3xl"
          />
          <div className="relative max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E5B3AE] bg-[#FCEEEB] px-3.5 py-1 text-xs font-bold text-[#8F2420]">
              <ClipboardCheck className="h-3.5 w-3.5" />
              <span>Virtual University CBT Simulator</span>
            </div>
            <h1 className="font-display text-3xl font-bold text-[#1C120E] sm:text-4xl">
              Weighted{" "}
              <span className="italic text-[#A8564B]">HEC NSCT</span> Mock Exam
            </h1>
            <p className="text-sm leading-relaxed text-[#3D2D25]">
              Simulate real exam flow with timed questions sampled strictly
              according to the official HEC Annexure-A weightage (20% Analytical,
              10% Networks, 10% Programming, 10% DSA, 10% SE, 10% Web, 10%
              AI/ML, 10% Databases, 5% OS, 5% Cyber Security).
            </p>
            {poolsError && (
              <div className="rounded-xl border border-[#E5B3AE] bg-[#FDECEB] px-4 py-2 text-xs font-bold text-[#8F2420]">
                Could not load question bank ({poolsError}). Refresh to retry.
              </div>
            )}
          </div>
        </section>

        <div className="grid gap-5 lg:grid-cols-3">
          {/* Official 100-Q Mock */}
          <div
            onClick={() => setPreset("official100")}
            className={`pin-card cursor-pointer p-6 transition-all ${
              preset === "official100"
                ? "border-[#241610] ring-2 ring-[#241610]"
                : "hover:border-[#B59580]"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="rounded-full border border-[#E5B3AE] bg-[#FCEEEB] px-3 py-1 text-xs font-bold text-[#8F2420]">
                Recommended
              </span>
              <span className="font-mono text-xs font-bold text-[#3D2D25]">
                90 min
              </span>
            </div>
            <h2 className="mt-4 font-display text-2xl font-bold text-[#1C120E]">
              Official 100-Q Weighted Mock
            </h2>
            <p className="mt-2 text-sm text-[#3D2D25]">
              Full 100-question CBT exam proportionally sampled across all 10
              HEC competency areas.
            </p>
            <button
              type="button"
              disabled={!ready}
              onClick={(e) => {
                e.stopPropagation();
                startExam("official100");
              }}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#241610] py-3 text-xs font-bold text-white transition-colors hover:bg-[#3A241B] disabled:opacity-60"
            >
              {ready ? (
                <Play className="h-3.5 w-3.5" />
              ) : (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              )}
              <span>
                {ready ? "Start 100-Q Mock" : "Loading Question Bank..."}
              </span>
            </button>
          </div>

          {/* Sprint 40-Q Mock */}
          <div
            onClick={() => setPreset("sprint40")}
            className={`pin-card cursor-pointer p-6 transition-all ${
              preset === "sprint40"
                ? "border-[#6D3E29] ring-2 ring-[#6D3E29]"
                : "hover:border-[#B59580]"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="rounded-full border border-[#E8C882] bg-[#FEF3DC] px-3 py-1 text-xs font-bold text-[#7A4407]">
                Quick Sprint
              </span>
              <span className="font-mono text-xs font-bold text-[#3D2D25]">
                35 min
              </span>
            </div>
            <h2 className="mt-4 font-display text-2xl font-bold text-[#1C120E]">
              40-Q Weighted Sprint
            </h2>
            <p className="mt-2 text-sm text-[#3D2D25]">
              Half-length weighted diagnostic (8 Analytical, 4 per 10%-pillar, 2
              per 5%-pillar) ideal for daily practice.
            </p>
            <button
              type="button"
              disabled={!ready}
              onClick={(e) => {
                e.stopPropagation();
                startExam("sprint40");
              }}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#6D3E29] py-3 text-xs font-bold text-white transition-colors hover:bg-[#512C1B] disabled:opacity-60"
            >
              {ready ? (
                <Play className="h-3.5 w-3.5" />
              ) : (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              )}
              <span>
                {ready ? "Start 40-Q Sprint" : "Loading Question Bank..."}
              </span>
            </button>
          </div>

          {/* Custom Mix */}
          <div
            onClick={() => setPreset("custom")}
            className={`pin-card cursor-pointer p-6 transition-all ${
              preset === "custom"
                ? "border-[#1F5132] ring-2 ring-[#1F5132]"
                : "hover:border-[#B59580]"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="rounded-full border border-[#B5D2BC] bg-[#EEF6F0] px-3 py-1 text-xs font-bold text-[#1F5132]">
                Custom Builder
              </span>
              <span className="font-mono text-xs font-bold text-[#3D2D25]">
                {customCount} Qs
              </span>
            </div>
            <h2 className="mt-4 font-display text-2xl font-bold text-[#1C120E]">
              Custom Subject Mix
            </h2>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {manifest.map((s) => {
                const active = customSubjects.includes(s.id);
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setCustomSubjects((prev) =>
                        prev.includes(s.id)
                          ? prev.filter((x) => x !== s.id)
                          : [...prev, s.id]
                      );
                    }}
                    className={`rounded-full border px-2.5 py-1 text-[11px] font-bold transition-colors ${
                      active
                        ? "border-[#241610] bg-[#241610] text-white"
                        : "border-[#D4C0B2] bg-[#FAF4EE] text-[#3D2D25]"
                    }`}
                  >
                    {s.short}
                  </button>
                );
              })}
            </div>
            <div className="mt-3 flex items-center gap-2">
              <label
                htmlFor="custom-q-count"
                className="text-xs font-bold text-[#3D2D25]"
              >
                Questions:
              </label>
              <select
                id="custom-q-count"
                value={customCount}
                onClick={(e) => e.stopPropagation()}
                onChange={(e) => setCustomCount(Number(e.target.value))}
                className="rounded-full border border-[#D4C0B2] bg-[#FAF6F2] px-3 py-1 text-xs font-bold text-[#1C120E]"
              >
                {[15, 30, 50, 75].map((n) => (
                  <option key={n} value={n}>
                    {n} Questions
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              disabled={!ready || customSubjects.length === 0}
              onClick={(e) => {
                e.stopPropagation();
                startExam("custom");
              }}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1F5132] py-3 text-xs font-bold text-white transition-colors hover:bg-[#173D25] disabled:opacity-45"
            >
              {ready ? (
                <Play className="h-3.5 w-3.5" />
              ) : (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              )}
              <span>{ready ? "Start Custom Exam" : "Loading..."}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (phase === "running") {
    const q = examQuestions[currentIdx];
    const answeredCount = Object.keys(answers).length;
    const isLowTime = secondsLeft < 300;

    return (
      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <div className="pin-card min-w-0 space-y-6 p-4 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D4C0B2] pb-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-[#D4C0B2] bg-[#FAF4EE] px-3 py-1 font-mono text-xs font-bold text-[#1C120E]">
                Q {currentIdx + 1} / {examQuestions.length}
              </span>
              <span
                className="rounded-full px-3 py-1 text-xs font-bold text-white"
                style={{ backgroundColor: q.subjectAccent }}
              >
                {q.subjectShort}
              </span>
              <span className="text-xs font-semibold text-[#3D2D25]">
                {q.topic}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setFlagged((f) => ({ ...f, [q.id]: !f[q.id] }))
                }
                className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-bold ${
                  flagged[q.id]
                    ? "border-[#E8C882] bg-[#FEF3DC] text-[#7A4407]"
                    : "border-[#D4C0B2] bg-[#FAF4EE] text-[#3D2D25] hover:bg-[#EDE2D8]"
                }`}
              >
                <Flag className="h-3.5 w-3.5" />
                <span>{flagged[q.id] ? "Flagged" : "Flag"}</span>
              </button>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-xs font-bold ${
                  isLowTime
                    ? "border border-[#E5B3AE] bg-[#FDECEB] text-[#8F2420]"
                    : "bg-[#241610] text-white"
                }`}
              >
                <Clock className="h-3.5 w-3.5" />
                <span>{formatTime(secondsLeft)}</span>
              </span>
            </div>
          </div>

          <h2 className="whitespace-pre-line font-display text-2xl font-bold leading-snug text-[#1C120E]">
            <FormattedText text={q.q} />
          </h2>

          {q.code && <CodeSnippetBlock snippet={q.code} variant="prompt" />}

          <div className="space-y-2.5">
            {q.options.map((opt, idx) => {
              const selected = answers[q.id] === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setAnswers((a) => ({ ...a, [q.id]: idx }))}
                  className={`flex w-full items-start gap-3 rounded-2xl border p-4 text-left text-sm transition-all ${
                    selected
                      ? "border-[#6D3E29] bg-[#FDF1EA] font-bold text-[#1C120E] ring-1 ring-[#6D3E29]"
                      : "border-[#D4C0B2] bg-[#FAF6F2] text-[#1C120E] hover:border-[#B59580] hover:bg-[#FFFFFF]"
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-xs font-bold ${
                      selected
                        ? "bg-[#241610] text-white"
                        : "border border-[#D4C0B2] bg-[#FFFFFF] text-[#1C120E]"
                    }`}
                  >
                    {LETTERS[idx]}
                  </span>
                  <span className="flex-1 leading-relaxed">
                    <FormattedText text={opt} />
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#D4C0B2] pt-4">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D4C0B2] bg-[#FAF4EE] px-4 py-2 text-xs font-bold text-[#1C120E] disabled:opacity-40"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Previous</span>
            </button>

            <div className="flex items-center gap-2">
              {currentIdx + 1 < examQuestions.length ? (
                <button
                  type="button"
                  onClick={() =>
                    setCurrentIdx((i) =>
                      Math.min(examQuestions.length - 1, i + 1)
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#241610] px-5 py-2 text-xs font-bold text-white hover:bg-[#3A241B]"
                >
                  <span>Next</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setPhase("results")}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#1F5132] px-5 py-2 text-xs font-bold text-white hover:bg-[#173D25]"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Submit Exam</span>
                </button>
              )}
            </div>
          </div>
        </div>

        <aside className="pin-card h-fit space-y-4 p-4 sm:p-5 lg:sticky lg:top-[88px]">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-[#1C120E]">
              Question Palette
            </h3>
            <span className="font-mono text-xs font-bold text-[#3D2D25]">
              {answeredCount}/{examQuestions.length}
            </span>
          </div>

          <div className="grid max-h-[340px] grid-cols-5 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-10 lg:grid-cols-5">
            {examQuestions.map((item, idx) => {
              const isCur = idx === currentIdx;
              const isAns = answers[item.id] !== undefined;
              const isFlag = Boolean(flagged[item.id]);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  className={`relative h-9 rounded-xl border font-mono text-xs font-bold transition-all ${
                    isCur
                      ? "border-[#241610] bg-[#241610] text-white ring-2 ring-[#A8564B]"
                      : isAns
                      ? "border-[#B5D2BC] bg-[#EEF6F0] text-[#1F5132]"
                      : "border-[#D4C0B2] bg-[#FAF4EE] text-[#3D2D25] hover:bg-[#EDE2D8]"
                  }`}
                >
                  {idx + 1}
                  {isFlag && (
                    <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-[#B5630A]" />
                  )}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setPhase("results")}
            className="w-full rounded-full bg-[#6D3E29] py-2.5 text-xs font-bold text-white hover:bg-[#512C1B]"
          >
            Finish &amp; Score Exam
          </button>
        </aside>
      </div>
    );
  }

  const reviewItems = examQuestions.filter((q) => {
    if (reviewFilter === "wrong") return answers[q.id] !== q.answer;
    if (reviewFilter === "flagged") return Boolean(flagged[q.id]);
    return true;
  });

  return (
    <div className="space-y-8">
      <section className="pin-card p-6 sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-[#E8C882] bg-[#FEF3DC] text-[#7A4407]">
              <Trophy className="h-8 w-8" />
            </span>
            <div>
              <div className="font-mono text-xs font-bold uppercase tracking-wider text-[#A8564B]">
                Mock Exam Results
              </div>
              <h1 className="mt-1 font-display text-3xl font-bold text-[#1C120E]">
                {results.correct} / {results.total} ({results.pct}%)
              </h1>
              <p className="mt-1 text-sm text-[#3D2D25]">
                {results.pct >= 80
                  ? "Strong readiness! Focus on the remaining flagged or missed concepts below."
                  : results.pct >= 60
                  ? "Solid foundation. Drill your lowest-scoring competency boards next."
                  : "Great diagnostic baseline—review explanations below and focus on Phase 1 boards."}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => setPhase("setup")}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#241610] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#3A241B]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>New Mock Exam</span>
            </button>
            <Link
              href="/boards"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D4C0B2] bg-[#FAF4EE] px-5 py-2.5 text-xs font-bold text-[#1C120E] hover:bg-[#EDE2D8]"
            >
              <span>Back to Study Boards</span>
            </Link>
          </div>
        </div>

        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {results.breakdown.map((b) => {
            const bPct = Math.round((b.correct / b.total) * 100);
            return (
              <div
                key={b.name}
                className="rounded-2xl border border-[#D4C0B2] bg-[#FAF6F2] p-3.5"
              >
                <div className="flex items-center justify-between text-xs font-bold text-[#1C120E]">
                  <span className="truncate">{b.name}</span>
                  <span className="font-mono">{bPct}%</span>
                </div>
                <div className="mt-1 text-[11px] font-medium text-[#3D2D25]">
                  {b.correct}/{b.total} · {b.weightage}% weight
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#E6D9CE]">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${bPct}%`, backgroundColor: b.accent }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-2xl font-bold text-[#1C120E]">
            Detailed Answer Review
          </h2>
          <div className="flex gap-1.5">
            {(
              [
                ["all", `All (${examQuestions.length})`],
                [
                  "wrong",
                  `Incorrect (${examQuestions.filter((q) => answers[q.id] !== q.answer).length})`,
                ],
                [
                  "flagged",
                  `Flagged (${examQuestions.filter((q) => flagged[q.id]).length})`,
                ],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setReviewFilter(val)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-bold ${
                  reviewFilter === val
                    ? "border-[#241610] bg-[#241610] text-white"
                    : "border-[#D4C0B2] bg-[#FAF4EE] text-[#3D2D25]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {reviewItems.map((q, idx) => {
          const chosen = answers[q.id];
          const isRight = chosen === q.answer;
          return (
            <article key={q.id} className="pin-card p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded-full border border-[#D4C0B2] bg-[#FAF4EE] px-2.5 py-0.5 font-mono text-xs font-bold text-[#1C120E]">
                    #{idx + 1}
                  </span>
                  <span
                    className="rounded-full px-2.5 py-0.5 text-xs font-bold text-white"
                    style={{ backgroundColor: q.subjectAccent }}
                  >
                    {q.subjectShort}
                  </span>
                  <span className="text-xs font-medium text-[#3D2D25]">
                    {q.topic}
                  </span>
                </div>
                {isRight ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#B5D2BC] bg-[#EEF6F0] px-3 py-0.5 text-xs font-bold text-[#1F5132]">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Correct</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#E5B3AE] bg-[#FDECEB] px-3 py-0.5 text-xs font-bold text-[#8F2420]">
                    <XCircle className="h-3.5 w-3.5" />
                    <span>
                      {chosen === undefined
                        ? "Unanswered"
                        : `Picked ${LETTERS[chosen]}`}
                    </span>
                  </span>
                )}
              </div>

              <h3 className="mt-3 whitespace-pre-line text-base font-bold text-[#1C120E]">
                <FormattedText text={q.q} />
              </h3>

              {q.code && (
                <div className="mt-3">
                  <CodeSnippetBlock snippet={q.code} variant="prompt" />
                </div>
              )}

              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {q.options.map((opt, oIdx) => {
                  const isAns = oIdx === q.answer;
                  const isPicked = chosen === oIdx;
                  return (
                    <div
                      key={oIdx}
                      className={`flex items-start gap-2 rounded-2xl border p-3 text-xs ${
                        isAns
                          ? "border-[#1F5132] bg-[#EEF6F0] font-bold text-[#1C120E]"
                          : isPicked
                          ? "border-[#8F2420] bg-[#FDECEB] font-medium text-[#1C120E]"
                          : "border-[#D4C0B2] bg-[#FAF6F2] text-[#3D2D25]"
                      }`}
                    >
                      <span className="font-mono font-bold">
                        {LETTERS[oIdx]}.
                      </span>
                      <span>
                        <FormattedText text={opt} />
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="mt-3 rounded-2xl border border-[#D4C0B2] bg-[#FAF6F2] p-3.5 text-xs leading-relaxed text-[#3D2D25]">
                <span className="inline-flex items-center gap-1 font-bold text-[#1F5132]">
                  <Lightbulb className="h-3.5 w-3.5" />
                  Explanation:{" "}
                </span>
                <FormattedText text={q.explanation} />
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
