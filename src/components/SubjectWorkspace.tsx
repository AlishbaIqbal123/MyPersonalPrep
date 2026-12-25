"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  HelpCircle,
  Keyboard,
  Layers,
  Lightbulb,
  RotateCcw,
  Search,
  Shuffle,
  Trophy,
  XCircle,
} from "lucide-react";
import type {
  FlashcardItem,
  McqQuestion,
  OpenPromptItem,
  SubjectBundle,
} from "@/types/nsct";
import { SubjectIcon } from "@/components/SubjectIcon";
import { CodeSnippetBlock } from "@/components/CodeSnippetBlock";
import { FormattedText } from "@/components/FormattedText";
import { ProgressRing } from "@/components/ProgressRing";
import {
  getCardMastery,
  getMcqProgress,
  getPromptMastery,
  getSavedPins,
  resetMcqProgress,
  saveMcqAnswer,
  toggleCardMastery,
  togglePromptMastery,
  toggleSavedPin,
  type BoolMap,
  type McqSubjectProgress,
} from "@/lib/storage";

type StudyMode = "study" | "practice" | "quiz";
type StatusFilter = "all" | "unanswered" | "review" | "pinned";
type FormatTab = "mcq" | "cards" | "open";

const LETTERS = ["A", "B", "C", "D"];
const PAGE_SIZE = 25;

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function SubjectWorkspace({ subject }: { subject: SubjectBundle }) {
  const searchParams = useSearchParams();
  const initialModeParam = searchParams.get("mode");
  const initialTabParam = searchParams.get("tab");

  const defaultTab: FormatTab =
    initialTabParam === "cards" && subject.cards.length > 0
      ? "cards"
      : initialTabParam === "open" && subject.prompts.length > 0
      ? "open"
      : "mcq";

  const [formatTab, setFormatTab] = useState<FormatTab>(defaultTab);
  const [mode, setMode] = useState<StudyMode>(
    initialModeParam === "quiz"
      ? "quiz"
      : initialModeParam === "study"
      ? "study"
      : "practice"
  );

  const [mcqProgress, setMcqProgress] = useState<McqSubjectProgress>({});
  const [cardMastery, setCardMastery] = useState<BoolMap>({});
  const [promptMastery, setPromptMastery] = useState<BoolMap>({});
  const [pinnedIds, setPinnedIds] = useState<Set<string>>(new Set());

  const [search, setSearch] = useState("");
  const [topicFilter, setTopicFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [orderedQuestions, setOrderedQuestions] = useState<McqQuestion[]>(
    subject.questions
  );
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const [quizList, setQuizList] = useState<McqQuestion[]>([]);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizFinished, setQuizFinished] = useState(false);

  const [cardSearch, setCardSearch] = useState("");
  const [cardTopic, setCardTopic] = useState("all");
  const [cardStatusFilter, setCardStatusFilter] = useState<
    "all" | "unmastered" | "mastered" | "pinned"
  >("all");
  const [orderedCards, setOrderedCards] = useState<FlashcardItem[]>(
    subject.cards
  );
  const [revealedCards, setRevealedCards] = useState<Record<string, boolean>>(
    {}
  );
  const [cardLimit, setCardLimit] = useState(30);

  const [promptSearch, setPromptSearch] = useState("");
  const [promptTopic, setPromptTopic] = useState("all");
  const [expandedPrompts, setExpandedPrompts] = useState<
    Record<string, boolean>
  >({});

  useEffect(() => {
    setMcqProgress(getMcqProgress(subject.id));
    setCardMastery(getCardMastery(subject.id));
    setPromptMastery(getPromptMastery(subject.id));
    const pins = getSavedPins();
    setPinnedIds(new Set(pins.map((p) => `${p.kind}:${p.id}`)));
  }, [subject.id]);

  const startQuiz = useCallback(
    (source?: McqQuestion[]) => {
      const base = source && source.length > 0 ? source : subject.questions;
      setQuizList(shuffleArray(base));
      setQuizIndex(0);
      setQuizAnswers({});
      setQuizFinished(false);
      setMode("quiz");
    },
    [subject.questions]
  );

  useEffect(() => {
    if (initialModeParam === "quiz" && subject.questions.length > 0) {
      startQuiz(subject.questions);
    }
  }, [initialModeParam, startQuiz, subject.questions]);

  const mcqTopics = useMemo(
    () => Array.from(new Set(subject.questions.map((q) => q.topic))),
    [subject.questions]
  );

  const filteredMcqs = useMemo(() => {
    const qLower = search.trim().toLowerCase();
    return orderedQuestions.filter((item) => {
      if (topicFilter !== "all" && item.topic !== topicFilter) return false;
      const rec = mcqProgress[item.id];
      if (statusFilter === "unanswered" && rec) return false;
      if (statusFilter === "review" && (!rec || rec.correct)) return false;
      if (statusFilter === "pinned" && !pinnedIds.has(`mcq:${item.id}`))
        return false;
      if (qLower) {
        const hay =
          `${item.q} ${item.topic} ${item.options.join(" ")} ${item.explanation}`.toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      return true;
    });
  }, [orderedQuestions, topicFilter, statusFilter, search, mcqProgress, pinnedIds]);

  const masteredMcqCount = useMemo(
    () => Object.values(mcqProgress).filter((r) => r.correct).length,
    [mcqProgress]
  );
  const reviewMcqCount = useMemo(
    () => Object.values(mcqProgress).filter((r) => !r.correct).length,
    [mcqProgress]
  );

  const handlePracticeSelect = (q: McqQuestion, optIndex: number) => {
    if (mcqProgress[q.id]) return;
    const correct = optIndex === q.answer;
    setMcqProgress(saveMcqAnswer(subject.id, q.id, optIndex, correct));
  };

  const handleQuizSelect = useCallback(
    (optIndex: number) => {
      const current = quizList[quizIndex];
      if (!current || quizAnswers[current.id] !== undefined) return;
      const correct = optIndex === current.answer;
      setQuizAnswers((prev) => ({ ...prev, [current.id]: optIndex }));
      setMcqProgress(saveMcqAnswer(subject.id, current.id, optIndex, correct));
    },
    [quizList, quizIndex, quizAnswers, subject.id]
  );

  const handleQuizNext = useCallback(() => {
    if (quizIndex + 1 >= quizList.length) {
      setQuizFinished(true);
    } else {
      setQuizIndex((i) => i + 1);
    }
  }, [quizIndex, quizList.length]);

  useEffect(() => {
    if (formatTab !== "mcq") return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      const k = e.key.toLowerCase();
      if (k === "s") setMode("study");
      else if (k === "p") setMode("practice");
      else if (k === "q")
        startQuiz(filteredMcqs.length > 0 ? filteredMcqs : subject.questions);
      else if (mode === "quiz" && !quizFinished) {
        if (["1", "2", "3", "4"].includes(e.key)) {
          handleQuizSelect(Number(e.key) - 1);
        } else if (e.key === "ArrowRight" || e.key === " ") {
          const cur = quizList[quizIndex];
          if (cur && quizAnswers[cur.id] !== undefined) {
            e.preventDefault();
            handleQuizNext();
          }
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    formatTab,
    mode,
    quizFinished,
    quizList,
    quizIndex,
    quizAnswers,
    filteredMcqs,
    subject.questions,
    startQuiz,
    handleQuizSelect,
    handleQuizNext,
  ]);

  const handleTogglePin = (
    kind: "mcq" | "card" | "prompt",
    id: string,
    title: string
  ) => {
    const nextPins = toggleSavedPin({
      id,
      kind,
      subjectOrRoleId: subject.id,
      label: subject.short,
      title,
      href: `/subjects/${subject.id}${kind === "card" ? "?tab=cards" : kind === "prompt" ? "?tab=open" : ""}`,
    });
    setPinnedIds(new Set(nextPins.map((p) => `${p.kind}:${p.id}`)));
  };

  const cardTopics = useMemo(
    () => Array.from(new Set(subject.cards.map((c) => c.topic))),
    [subject.cards]
  );
  const filteredCards = useMemo(() => {
    const q = cardSearch.trim().toLowerCase();
    return orderedCards.filter((c) => {
      if (cardTopic !== "all" && c.topic !== cardTopic) return false;
      const mastered = Boolean(cardMastery[c.id]);
      if (cardStatusFilter === "unmastered" && mastered) return false;
      if (cardStatusFilter === "mastered" && !mastered) return false;
      if (cardStatusFilter === "pinned" && !pinnedIds.has(`card:${c.id}`))
        return false;
      if (q) {
        const hay =
          `${c.topic} ${c.prompt} ${c.answer} ${c.note ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [orderedCards, cardTopic, cardStatusFilter, cardSearch, cardMastery, pinnedIds]);

  const promptTopics = useMemo(
    () => Array.from(new Set(subject.prompts.map((p) => p.topic))),
    [subject.prompts]
  );
  const filteredPrompts = useMemo(() => {
    const q = promptSearch.trim().toLowerCase();
    return subject.prompts.filter((p) => {
      if (promptTopic !== "all" && p.topic !== promptTopic) return false;
      if (q) {
        const hay = `${p.topic} ${p.q} ${p.answer} ${p.keyPoints.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [subject.prompts, promptTopic, promptSearch]);

  const quizScore = useMemo(
    () =>
      quizList.reduce(
        (acc, q) => acc + (quizAnswers[q.id] === q.answer ? 1 : 0),
        0
      ),
    [quizList, quizAnswers]
  );

  const totalPct = useMemo(() => {
    const mastered =
      masteredMcqCount +
      Object.keys(cardMastery).length +
      Object.keys(promptMastery).length;
    return subject.totalCount > 0
      ? Math.round((mastered / subject.totalCount) * 100)
      : 0;
  }, [masteredMcqCount, cardMastery, promptMastery, subject.totalCount]);

  return (
    <div className="space-y-6">
      {/* Subject Header Banner */}
      <section className="pin-card overflow-hidden">
        <div className="border-b border-white/10 bg-[#111216] p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/boards"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#181A20] px-3 py-1.5 text-xs font-medium text-[#A1A1AA] transition-colors hover:border-[#22D3EE]/35 hover:text-[#F4F4F5]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>All Study Boards</span>
            </Link>
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-lg border border-amber-400/30 bg-amber-400/10 px-3 py-1 font-mono text-xs font-medium text-[#FBBF24]">
                HEC Weight: {subject.weightage}%
              </span>
              <ProgressRing
                value={totalPct}
                size={46}
                strokeWidth={4}
                color="#22D3EE"
                label={`${totalPct}% mastered`}
              />
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <span
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#181A20]"
                style={{ color: "#67E8F9" }}
              >
                <SubjectIcon name={subject.icon} className="h-6 w-6" />
              </span>
              <div>
                <h1 className="ts-title text-2xl text-[#F4F4F5] sm:text-4xl">
                  {subject.name}
                </h1>
                <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#A1A1AA]">
                  {subject.desc}
                </p>
              </div>
            </div>
          </div>

          {(subject.cards.length > 0 || subject.prompts.length > 0) && (
            <div className="mt-6 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setFormatTab("mcq")}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition-colors ${
                  formatTab === "mcq"
                    ? "bg-[#22D3EE] text-[#09090B]"
                    : "border border-white/10 bg-[#181A20] text-[#A1A1AA] hover:text-[#F4F4F5]"
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>MCQs ({subject.mcqCount})</span>
              </button>

              {subject.cards.length > 0 && (
                <button
                  type="button"
                  onClick={() => setFormatTab("cards")}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition-colors ${
                    formatTab === "cards"
                      ? "bg-[#22D3EE] text-[#09090B]"
                      : "border border-white/10 bg-[#181A20] text-[#A1A1AA] hover:text-[#F4F4F5]"
                  }`}
                >
                  <Layers className="h-3.5 w-3.5" />
                  <span>Concept Flashcards ({subject.cardCount})</span>
                </button>
              )}

              {subject.prompts.length > 0 && (
                <button
                  type="button"
                  onClick={() => setFormatTab("open")}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition-colors ${
                    formatTab === "open"
                      ? "bg-[#22D3EE] text-[#09090B]"
                      : "border border-white/10 bg-[#181A20] text-[#A1A1AA] hover:text-[#F4F4F5]"
                  }`}
                >
                  <HelpCircle className="h-3.5 w-3.5" />
                  <span>Open Scenario Prompts ({subject.promptCount})</span>
                </button>
              )}
            </div>
          )}
        </div>
      </section>

      {/* ==================== MCQ WORKSPACE ==================== */}
      {formatTab === "mcq" && (
        <div className="space-y-5">
          <div className="pin-card bg-[#111216]/95 p-3.5 sm:p-4 md:sticky md:top-[84px] md:z-30">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex rounded-full border border-white/10 bg-[#181A20] p-1">
                  {(["study", "practice", "quiz"] as StudyMode[]).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() =>
                        m === "quiz"
                          ? startQuiz(
                              filteredMcqs.length > 0
                                ? filteredMcqs
                                : subject.questions
                            )
                          : setMode(m)
                      }
                      className={`rounded-full px-3.5 py-1.5 text-xs font-bold capitalize transition-all sm:px-4 ${
                        mode === m
                          ? "bg-[#22D3EE] text-[#09090B] shadow-sm"
                          : "text-[#A1A1AA] hover:text-[#F4F4F5]"
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>

                <div className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-[#181A20] px-3 py-1.5 text-[11px] font-medium text-[#A1A1AA] xl:inline-flex">
                  <Keyboard className="h-3.5 w-3.5" />
                  <span>S/P/Q modes · 1-4 answer · Space next</span>
                </div>
              </div>

              {mode !== "quiz" && (
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative w-full sm:w-auto sm:min-w-[210px] sm:flex-initial">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9CA3AF]" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => {
                        setSearch(e.target.value);
                        setVisibleCount(PAGE_SIZE);
                      }}
                      aria-label="Search multiple choice questions"
                      placeholder="Search questions or options..."
                      className="w-full rounded-full border border-white/10 bg-[#181A20] py-1.5 pl-9 pr-3 text-xs font-medium text-[#F4F4F5] placeholder:text-[#9CA3AF] focus:border-[#22D3EE] focus:bg-[#111216] focus:outline-none"
                    />
                  </div>

                  <select
                    value={topicFilter}
                    onChange={(e) => {
                      setTopicFilter(e.target.value);
                      setVisibleCount(PAGE_SIZE);
                    }}
                    aria-label="Filter by topic"
                    className="w-full rounded-full border border-white/10 bg-[#181A20] px-3.5 py-1.5 text-xs font-bold text-[#F4F4F5] focus:border-[#22D3EE] focus:outline-none sm:w-auto sm:max-w-[220px]"
                  >
                    <option value="all">All Topics ({mcqTopics.length})</option>
                    {mcqTopics.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() =>
                      setOrderedQuestions((prev) => shuffleArray(prev))
                    }
                    className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-[#181A20] px-3 py-1.5 text-xs font-bold text-[#F4F4F5] hover:bg-[#262A34]"
                  >
                    <Shuffle className="h-3.5 w-3.5" />
                    <span>Shuffle</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMcqProgress(resetMcqProgress(subject.id))}
                    className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-[#181A20] px-3 py-1.5 text-xs font-bold text-[#A1A1AA] hover:bg-rose-500/10 hover:text-[#FB7185]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reset</span>
                  </button>
                </div>
              )}
            </div>

            {mode !== "quiz" && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      ["all", `All (${subject.mcqCount})`],
                      ["unanswered", "Unanswered"],
                      ["review", `To Review (${reviewMcqCount})`],
                      ["pinned", "Saved Pins"],
                    ] as [StatusFilter, string][]
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => {
                        setStatusFilter(val);
                        setVisibleCount(PAGE_SIZE);
                      }}
                      className={`rounded-full border px-3 py-1 text-xs font-bold transition-colors ${
                        statusFilter === val
                          ? "border-[#C2410C] bg-[#C2410C] text-white"
                          : "border-white/10 bg-[#181A20] text-[#A1A1AA] hover:text-[#F4F4F5]"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-3 text-xs font-bold text-[#A1A1AA]">
                  <span className="text-[#34D399]">
                    Mastered: {masteredMcqCount}/{subject.mcqCount}
                  </span>
                  <span>
                    Showing {Math.min(visibleCount, filteredMcqs.length)} of{" "}
                    {filteredMcqs.length}
                  </span>
                </div>
              </div>
            )}
          </div>

          {mode === "quiz" && (
            <div className="pin-card mx-auto max-w-3xl p-6 sm:p-8">
              {quizFinished ? (
                <QuizSummary
                  score={quizScore}
                  total={quizList.length}
                  questions={quizList}
                  answers={quizAnswers}
                  onRetry={() => startQuiz(quizList)}
                  onReviewWrong={() => {
                    const wrong = quizList.filter(
                      (q) => quizAnswers[q.id] !== q.answer
                    );
                    if (wrong.length > 0) startQuiz(wrong);
                  }}
                  onExit={() => setMode("practice")}
                />
              ) : quizList.length === 0 ? (
                <p className="text-center text-sm text-[#9CA3AF]">
                  No questions match the current filter to quiz.
                </p>
              ) : (
                (() => {
                  const q = quizList[quizIndex];
                  const chosen = quizAnswers[q.id];
                  const answered = chosen !== undefined;
                  const pct = Math.round(((quizIndex + 1) / quizList.length) * 100);
                  return (
                    <div className="space-y-6">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="rounded-full bg-[#1F222A] px-3 py-1 text-xs font-semibold text-[#F4F4F5]">
                          Question {quizIndex + 1} of {quizList.length}
                        </span>
                        <span
                          className="rounded-full px-3 py-1 text-xs font-semibold"
                          style={{
                            backgroundColor: "#16181F",
                            color: "#67E8F9",
                          }}
                        >
                          {q.topic}
                        </span>
                        <span className="font-mono text-xs font-semibold text-[#34D399]">
                          Score: {quizScore} / {Object.keys(quizAnswers).length}
                        </span>
                      </div>

                      <div className="h-2 w-full overflow-hidden rounded-full bg-[#1F222A]">
                        <div
                          className="h-full rounded-full bg-[#15171A] transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>

                      <h2 className="whitespace-pre-line font-display text-2xl font-bold leading-snug text-[#F4F4F5]">
                        <FormattedText text={q.q} />
                      </h2>

                      {q.code && <CodeSnippetBlock snippet={q.code} variant="prompt" />}

                      <div className="space-y-2.5">
                        {q.options.map((opt, i) => {
                          const isCorrect = i === q.answer;
                          const isChosen = chosen === i;
                          let cls =
                            "border-white/10 bg-[#181A20] text-[#F4F4F5] hover:border-white/20 hover:bg-[#111216]";
                          if (answered) {
                            if (isCorrect) {
                              cls =
                                "border-[#166534] bg-emerald-500/10 font-bold text-[#F4F4F5]";
                            } else if (isChosen) {
                              cls =
                                "border-[#8F2420] bg-rose-500/10 text-[#F4F4F5]";
                            } else {
                              cls =
                                "border-white/10 bg-[#181A20]/70 opacity-75";
                            }
                          }
                          return (
                            <button
                              key={i}
                              type="button"
                              disabled={answered}
                              onClick={() => handleQuizSelect(i)}
                              className={`flex w-full items-start gap-3 rounded-2xl border p-4 text-left text-sm transition-all ${cls}`}
                            >
                              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-white/10 bg-[#111216] font-mono text-xs font-bold text-[#F4F4F5]">
                                {LETTERS[i]}
                              </span>
                              <span className="flex-1 leading-relaxed">
                                <FormattedText text={opt} />
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {answered && (
                        <div className="rounded-2xl border border-white/10 bg-[#181A20] p-4 text-sm">
                          <div className="font-bold text-[#F4F4F5]">
                            {chosen === q.answer ? (
                              <span className="text-[#34D399]">
                                Correct! Reasoning:
                              </span>
                            ) : (
                              <span className="text-[#FB7185]">
                                Correct answer is {LETTERS[q.answer]}. Reasoning:
                              </span>
                            )}
                          </div>
                          <FormattedText
                            text={q.explanation}
                            block
                            className="mt-1.5 text-[#A1A1AA]"
                          />
                          {q.codeExample && (
                            <div className="mt-3">
                              <CodeSnippetBlock snippet={q.codeExample} />
                            </div>
                          )}
                          <div className="mt-4 flex justify-end">
                            <button
                              type="button"
                              onClick={handleQuizNext}
                              className="inline-flex items-center gap-1.5 rounded-full bg-[#15171A] px-5 py-2 text-xs font-semibold text-[#FFFFFF] hover:bg-[#67E8F9]"
                            >
                              <span>
                                {quizIndex + 1 >= quizList.length
                                  ? "Finish Quiz"
                                  : "Next Question"}
                              </span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })()
              )}
            </div>
          )}

          {mode !== "quiz" && (
            <div className="space-y-4">
              {filteredMcqs.length === 0 ? (
                <div className="pin-card p-10 text-center">
                  <p className="font-display text-xl font-semibold text-[#F4F4F5]">
                    No questions match your current filter
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearch("");
                      setTopicFilter("all");
                      setStatusFilter("all");
                    }}
                    className="mt-3 rounded-full bg-[#1F222A] px-4 py-2 text-xs font-semibold text-[#F4F4F5] hover:bg-[#DDD7CE]"
                  >
                    Clear filters
                  </button>
                </div>
              ) : (
                <>
                  {filteredMcqs.slice(0, visibleCount).map((q) => {
                    const rec = mcqProgress[q.id];
                    const showExpl = mode === "study" || Boolean(rec);
                    const isPinned = pinnedIds.has(`mcq:${q.id}`);

                    return (
                      <article key={q.id} className="pin-card min-w-0 p-4 sm:p-6">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-full bg-[#1F222A] px-2.5 py-0.5 font-mono text-xs font-semibold text-[#F4F4F5]">
                              #{q.n}
                            </span>
                            <span className="rounded-full border border-white/10 bg-[#181A20] px-3 py-0.5 text-xs font-medium text-[#F4F4F5]">
                              {q.topic}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleTogglePin("mcq", q.id, q.q)}
                            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                              isPinned
                                ? "bg-amber-400/15 text-[#FBBF24]"
                                : "bg-[#181A20] text-[#9CA3AF] hover:bg-[#1F222A]"
                            }`}
                          >
                            <Bookmark
                              className={`h-3.5 w-3.5 ${isPinned ? "fill-current" : ""}`}
                            />
                            <span>{isPinned ? "Pinned" : "Pin"}</span>
                          </button>
                        </div>

                        <h3 className="mt-3 whitespace-pre-line text-base font-bold leading-snug text-[#F4F4F5]">
                          <FormattedText text={q.q} />
                        </h3>

                        {q.code && (
                          <div className="mt-3">
                            <CodeSnippetBlock snippet={q.code} variant="prompt" />
                          </div>
                        )}

                        <div className="mt-4 grid gap-2 sm:grid-cols-2">
                          {q.options.map((opt, idx) => {
                            const isCorrect = idx === q.answer;
                            const isChosen = rec?.chosen === idx;

                            let optStyle =
                              "border-white/10 bg-[#181A20] text-[#F4F4F5] hover:border-white/20 hover:bg-[#111216]";
                            if (mode === "study") {
                              optStyle = isCorrect
                                ? "border-[#166534] bg-emerald-500/10 font-bold text-[#F4F4F5]"
                                : "border-white/10 bg-[#181A20]/75 text-[#A1A1AA]";
                            } else if (rec) {
                              if (isCorrect) {
                                optStyle =
                                  "border-[#166534] bg-emerald-500/10 font-bold text-[#F4F4F5]";
                              } else if (isChosen) {
                                optStyle =
                                  "border-[#8F2420] bg-rose-500/10 text-[#F4F4F5]";
                              } else {
                                optStyle =
                                  "border-white/10 bg-[#181A20]/60 text-[#9CA3AF]";
                              }
                            }

                            return (
                              <button
                                key={idx}
                                type="button"
                                disabled={mode === "study" || Boolean(rec)}
                                onClick={() => handlePracticeSelect(q, idx)}
                                className={`flex items-start gap-2.5 rounded-2xl border p-3.5 text-left text-sm transition-all ${optStyle}`}
                              >
                                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-white/10 bg-[#111216] font-mono text-[11px] font-bold text-[#F4F4F5]">
                                  {LETTERS[idx]}
                                </span>
                                <span className="flex-1 leading-relaxed">
                                  <FormattedText text={opt} />
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        {showExpl && (
                          <div className="mt-4 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-4 text-sm">
                            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#34D399]">
                              <Lightbulb className="h-3.5 w-3.5" />
                              <span>Answer ({LETTERS[q.answer]}) &amp; Explanation</span>
                            </div>
                            <FormattedText
                              text={q.explanation}
                              block
                              className="mt-1.5 text-[#F4F4F5]"
                            />
                            {q.codeExample && (
                              <div className="mt-3">
                                <CodeSnippetBlock snippet={q.codeExample} />
                              </div>
                            )}
                          </div>
                        )}
                      </article>
                    );
                  })}

                  {visibleCount < filteredMcqs.length && (
                    <div className="flex justify-center pt-2">
                      <button
                        type="button"
                        onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                        className="rounded-full bg-[#15171A] px-6 py-3 text-xs font-semibold text-[#FFFFFF] hover:bg-[#67E8F9]"
                      >
                        Load More ({filteredMcqs.length - visibleCount} remaining)
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      )}

      {/* ==================== FLASHCARDS WORKSPACE ==================== */}
      {formatTab === "cards" && (
        <div className="space-y-5">
          <div className="pin-card space-y-3 p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
                <div className="relative w-full sm:w-auto sm:min-w-[220px]">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9CA3AF]" />
                  <input
                    type="text"
                    value={cardSearch}
                    onChange={(e) => {
                      setCardSearch(e.target.value);
                      setCardLimit(30);
                    }}
                    aria-label="Search concept flashcards"
                    placeholder="Search concept flashcards, answers, or notes..."
                    className="w-full rounded-full border border-white/10 bg-[#181A20] py-2 pl-9 pr-3 text-xs font-medium text-[#F4F4F5] placeholder:text-[#9CA3AF] focus:border-[#22D3EE] focus:bg-[#111216] focus:outline-none"
                  />
                </div>
                <select
                  value={cardTopic}
                  onChange={(e) => {
                    setCardTopic(e.target.value);
                    setCardLimit(30);
                  }}
                  aria-label="Filter flashcards by topic"
                  className="w-full rounded-full border border-white/10 bg-[#181A20] px-3.5 py-1.5 text-xs font-bold text-[#F4F4F5] sm:w-auto sm:max-w-[260px]"
                >
                  <option value="all">All Topics ({cardTopics.length})</option>
                  {cardTopics.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
                <div className="inline-flex flex-wrap rounded-full border border-white/10 bg-[#181A20] p-0.5">
                  {(
                    [
                      ["all", "All"],
                      ["unmastered", "To Learn"],
                      ["mastered", "Got It"],
                      ["pinned", "Pinned"],
                    ] as const
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => {
                        setCardStatusFilter(val);
                        setCardLimit(30);
                      }}
                      className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                        cardStatusFilter === val
                          ? "bg-[#22D3EE] text-[#09090B]"
                          : "text-[#A1A1AA] hover:text-[#F4F4F5]"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setOrderedCards((prev) => shuffleArray(prev))}
                  className="inline-flex items-center gap-1 rounded-full bg-[#1F222A] px-3.5 py-1.5 text-xs font-semibold text-[#F4F4F5] hover:bg-[#DDD7CE]"
                >
                  <Shuffle className="h-3.5 w-3.5" />
                  <span>Shuffle</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const anyHidden = filteredCards
                      .slice(0, cardLimit)
                      .some((c) => !revealedCards[c.id]);
                    const next: Record<string, boolean> = { ...revealedCards };
                    for (const c of filteredCards.slice(0, cardLimit)) {
                      next[c.id] = anyHidden;
                    }
                    setRevealedCards(next);
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-[#15171A] px-3.5 py-1.5 text-xs font-semibold text-[#FFFFFF] hover:bg-[#67E8F9]"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>Toggle Reveal Visible</span>
                </button>
                <span className="text-xs font-semibold text-[#34D399]">
                  {Object.keys(cardMastery).length}/{subject.cardCount} Got It
                </span>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5 text-xs text-[#9CA3AF]">
              <span>
                Showing <strong className="text-[#F4F4F5]">{Math.min(cardLimit, filteredCards.length)}</strong> of{" "}
                <strong className="text-[#F4F4F5]">{filteredCards.length}</strong> matching flashcards across{" "}
                <strong className="text-[#F4F4F5]">{cardTopics.length}</strong> course topics
              </span>
              {(cardSearch || cardTopic !== "all" || cardStatusFilter !== "all") && (
                <button
                  type="button"
                  onClick={() => {
                    setCardSearch("");
                    setCardTopic("all");
                    setCardStatusFilter("all");
                    setCardLimit(30);
                  }}
                  className="font-semibold text-[#FB7185] hover:underline"
                >
                  Clear filters
                </button>
              )}
            </div>
          </div>

          {filteredCards.length === 0 ? (
            <div className="pin-card p-10 text-center text-sm text-[#9CA3AF]">
              No flashcards match your current filters.
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredCards.slice(0, cardLimit).map((c) => {
                const revealed = Boolean(revealedCards[c.id]);
                const mastered = Boolean(cardMastery[c.id]);
                const isPinned = pinnedIds.has(`card:${c.id}`);
                return (
                  <div key={c.id} className="flip-scene">
                    <div
                      className={`flip-card-inner ${
                        revealed ? "is-flipped" : ""
                      }`}
                    >
                      {/* Front Face */}
                      <article
                        onClick={() =>
                          setRevealedCards((p) => ({ ...p, [c.id]: true }))
                        }
                        className={`flip-face pin-card absolute inset-0 flex cursor-pointer flex-col justify-between p-5 ${
                          mastered
                            ? "border-emerald-400/45 bg-[#0E1915]"
                            : "hover:border-cyan-400/45"
                        }`}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <span className="rounded-full border border-cyan-400/25 bg-cyan-400/10 px-2.5 py-0.5 text-[11px] font-medium text-[#67E8F9]">
                              {c.topic}
                            </span>
                            <div
                              className="flex shrink-0 items-center gap-1"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  handleTogglePin("card", c.id, c.prompt)
                                }
                                aria-label={
                                  isPinned ? "Remove pin" : "Pin flashcard"
                                }
                                className={`rounded-full p-1 transition-colors ${
                                  isPinned
                                    ? "bg-amber-400/20 text-[#FBBF24]"
                                    : "bg-[#181A20]/5 text-[#9CA3AF] hover:bg-[#181A20]/10 hover:text-[#FFFFFF]"
                                }`}
                              >
                                <Bookmark
                                  className={`h-3.5 w-3.5 ${
                                    isPinned ? "fill-current" : ""
                                  }`}
                                />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setCardMastery(
                                    toggleCardMastery(subject.id, c.id)
                                  )
                                }
                                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                                  mastered
                                    ? "bg-emerald-500/25 text-[#34D399]"
                                    : "bg-[#181A20]/5 text-[#A1A1AA] hover:bg-[#181A20]/10 hover:text-[#FFFFFF]"
                                }`}
                              >
                                <Check className="h-3 w-3" />
                                <span>{mastered ? "Got it" : "Mark"}</span>
                              </button>
                            </div>
                          </div>

                          <FormattedText
                            text={c.prompt}
                            block
                            className="mt-3.5 text-sm font-medium leading-relaxed text-[#FFFFFF]"
                          />
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-xs text-[#67E8F9]">
                          <span className="inline-flex items-center gap-1.5 font-medium">
                            <Eye className="h-3.5 w-3.5" />
                            <span>Click to flip</span>
                          </span>
                          <span className="font-mono text-[10px] text-[#9CA3AF]">
                            Front
                          </span>
                        </div>
                      </article>

                      {/* Back Face */}
                      <article
                        onClick={() =>
                          setRevealedCards((p) => ({ ...p, [c.id]: false }))
                        }
                        className="flip-face flip-face-back absolute inset-0 flex cursor-pointer flex-col justify-between rounded-[14px] border border-cyan-400/40 bg-[#0F1722] p-5 shadow-[0_0_24px_rgba(34,211,238,0.1)]"
                      >
                        <div className="space-y-2.5 overflow-y-auto pr-1">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-medium text-[#67E8F9]">
                              {c.topic}
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setCardMastery(
                                  toggleCardMastery(subject.id, c.id)
                                );
                              }}
                              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-medium ${
                                mastered
                                  ? "bg-emerald-500/25 text-[#34D399]"
                                  : "bg-[#181A20]/10 text-[#E4E4E7] hover:bg-emerald-500/20 hover:text-[#34D399]"
                              }`}
                            >
                              <Check className="h-3 w-3" />
                              <span>{mastered ? "Got it" : "Mark Got It"}</span>
                            </button>
                          </div>

                          <FormattedText
                            text={c.answer}
                            block
                            className="text-xs leading-relaxed text-[#F4F4F5]"
                          />

                          {c.note && (
                            <div className="flex items-start gap-2 rounded-lg border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-[11px] leading-relaxed text-[#FDE68A]">
                              <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FBBF24]" />
                              <FormattedText text={c.note} />
                            </div>
                          )}
                        </div>

                        <div className="mt-3 flex items-center justify-between border-t border-cyan-400/20 pt-2.5 text-xs text-[#9CA3AF]">
                          <span className="inline-flex items-center gap-1 text-[#67E8F9]">
                            <EyeOff className="h-3.5 w-3.5" />
                            <span>Flip back</span>
                          </span>
                          <span className="font-mono text-[10px] text-[#9CA3AF]">
                            Back
                          </span>
                        </div>
                      </article>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {cardLimit < filteredCards.length && (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => setCardLimit((n) => n + 30)}
                className="rounded-full bg-[#15171A] px-6 py-3 text-xs font-semibold text-[#FFFFFF] hover:bg-[#67E8F9]"
              >
                Load More Cards ({filteredCards.length - cardLimit} remaining)
              </button>
            </div>
          )}
        </div>
      )}

      {/* ==================== OPEN PROMPTS WORKSPACE (CYBER) ==================== */}
      {formatTab === "open" && (
        <div className="space-y-5">
          <div className="pin-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
              <div className="relative w-full sm:w-auto sm:min-w-[220px]">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9CA3AF]" />
                <input
                  type="text"
                  value={promptSearch}
                  onChange={(e) => setPromptSearch(e.target.value)}
                  placeholder="Search 112 Cyber Security prompts..."
                  className="w-full rounded-full border border-white/10 bg-[#181A20] py-1.5 pl-9 pr-3 text-xs font-medium text-[#F4F4F5] placeholder:text-[#9CA3AF] focus:border-[#22D3EE] focus:bg-[#111216] focus:outline-none"
                />
              </div>
              <select
                value={promptTopic}
                onChange={(e) => setPromptTopic(e.target.value)}
                aria-label="Filter open prompts by topic"
                className="w-full rounded-full border border-white/10 bg-[#181A20] px-3.5 py-1.5 text-xs font-bold text-[#F4F4F5] sm:w-auto sm:max-w-[260px]"
              >
                <option value="all">All Topics ({promptTopics.length})</option>
                {promptTopics.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <span className="text-xs font-semibold text-[#34D399]">
              {Object.keys(promptMastery).length}/{subject.promptCount} Reviewed
            </span>
          </div>

          <div className="space-y-4">
            {filteredPrompts.map((p: OpenPromptItem, i: number) => {
              const expanded = Boolean(expandedPrompts[p.id]);
              const reviewed = Boolean(promptMastery[p.id]);
              const isPinned = pinnedIds.has(`prompt:${p.id}`);

              return (
                <article key={p.id} className="pin-card p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[#1F222A] px-2.5 py-0.5 font-mono text-xs font-semibold text-[#F4F4F5]">
                        #{i + 1}
                      </span>
                      <span
                        className="rounded-full px-3 py-0.5 text-xs font-semibold"
                        style={{
                          backgroundColor: "#16181F",
                          color: "#67E8F9",
                        }}
                      >
                        {p.topic}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleTogglePin("prompt", p.id, p.q)}
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                          isPinned
                            ? "bg-amber-400/15 text-[#FBBF24]"
                            : "bg-[#181A20] text-[#9CA3AF] hover:bg-[#1F222A]"
                        }`}
                      >
                        <Bookmark className={`h-3.5 w-3.5 ${isPinned ? "fill-current" : ""}`} />
                        <span>{isPinned ? "Pinned" : "Pin"}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setPromptMastery(togglePromptMastery(subject.id, p.id))
                        }
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                          reviewed
                            ? "bg-emerald-500/25 text-[#FFFFFF]"
                            : "bg-[#1F222A] text-[#9CA3AF] hover:text-[#F4F4F5]"
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>{reviewed ? "Reviewed" : "Mark Reviewed"}</span>
                      </button>
                    </div>
                  </div>

                  <h3 className="mt-3 text-base font-bold text-[#F4F4F5]">
                    <FormattedText text={p.q} />
                  </h3>

                  <button
                    type="button"
                    onClick={() =>
                      setExpandedPrompts((prev) => ({
                        ...prev,
                        [p.id]: !prev[p.id],
                      }))
                    }
                    className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#181A20] px-4 py-2 text-xs font-bold text-[#F4F4F5] hover:bg-[#262A34]"
                  >
                    {expanded ? (
                      <>
                        <ChevronUp className="h-3.5 w-3.5" />
                        <span>Hide Model Answer</span>
                      </>
                    ) : (
                      <>
                        <ChevronDown className="h-3.5 w-3.5" />
                        <span>Show Model Answer &amp; Key Points</span>
                      </>
                    )}
                  </button>

                  {expanded && (
                    <div className="mt-4 space-y-3 rounded-2xl border border-white/10 bg-[#181A20] p-4 text-sm">
                      <FormattedText
                        text={p.answer}
                        block
                        className="text-[#F4F4F5]"
                      />
                      {p.keyPoints.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {p.keyPoints.map((kp, idx) => (
                            <span
                              key={idx}
                              className="rounded-full border border-white/10 bg-[#111216] px-3 py-1 text-xs font-semibold text-[#A1A1AA]"
                            >
                              <FormattedText text={kp} />
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function QuizSummary({
  score,
  total,
  questions,
  answers,
  onRetry,
  onReviewWrong,
  onExit,
}: {
  score: number;
  total: number;
  questions: McqQuestion[];
  answers: Record<string, number>;
  onRetry: () => void;
  onReviewWrong: () => void;
  onExit: () => void;
}) {
  const pct = total > 0 ? Math.round((score / total) * 100) : 0;
  const grade =
    pct >= 90 ? "S" : pct >= 80 ? "A" : pct >= 70 ? "B" : pct >= 60 ? "C" : "D";
  const wrongCount = questions.filter((q) => answers[q.id] !== q.answer).length;

  return (
    <div className="space-y-6 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#F8ECE0] text-[#9E6B43]">
        <Trophy className="h-8 w-8" />
      </div>
      <div>
        <div className="font-mono text-xs font-bold uppercase tracking-wider text-[#FBBF24]">
          Quiz Complete · Grade {grade}
        </div>
        <h2 className="mt-1 font-display text-3xl font-bold text-[#F4F4F5]">
          {score} / {total} ({pct}%)
        </h2>
        <p className="mt-1 text-sm text-[#9CA3AF]">
          {wrongCount === 0
            ? "Flawless run! Every question mastered."
            : `${wrongCount} question${wrongCount === 1 ? "" : "s"} queued for review.`}
        </p>
      </div>

      <div className="flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={onRetry}
          className="rounded-full bg-[#15171A] px-5 py-2.5 text-xs font-semibold text-[#FFFFFF] hover:bg-[#67E8F9]"
        >
          Retry Full Quiz
        </button>
        {wrongCount > 0 && (
          <button
            type="button"
            onClick={onReviewWrong}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#F9E9E6] px-5 py-2.5 text-xs font-semibold text-[#B56357] hover:bg-[#f2dad5]"
          >
            <XCircle className="h-3.5 w-3.5" />
            <span>Quiz Wrong Answers ({wrongCount})</span>
          </button>
        )}
        <button
          type="button"
          onClick={onExit}
          className="rounded-full bg-[#1F222A] px-5 py-2.5 text-xs font-semibold text-[#F4F4F5] hover:bg-[#DDD7CE]"
        >
          Back to Practice Mode
        </button>
      </div>
    </div>
  );
}
