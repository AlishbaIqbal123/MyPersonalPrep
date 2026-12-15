"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  Bookmark,
  Briefcase,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Code2,
  Eye,
  EyeOff,
  HelpCircle,
  MessageSquare,
  Search,
} from "lucide-react";
import type {
  InterviewCategory,
  InterviewDifficulty,
  InterviewQuestion,
  InterviewRole,
  InterviewsData,
} from "@/types/nsct";
import { SubjectIcon } from "@/components/SubjectIcon";
import { CodeSnippetBlock } from "@/components/CodeSnippetBlock";
import { FormattedText } from "@/components/FormattedText";
import {
  getInterviewPracticed,
  getSavedPins,
  toggleInterviewPracticed,
  toggleSavedPin,
  type BoolMap,
} from "@/lib/storage";

const CATEGORIES: Array<"All" | InterviewCategory> = [
  "All",
  "Technical",
  "System Design",
  "Coding & Scenario",
  "Behavioral",
];

const DIFFICULTIES: Array<"All" | InterviewDifficulty> = [
  "All",
  "Basic",
  "Junior",
  "Mid-Level",
];

const PAGE_SIZE = 12;

function getDifficultyBadgeClass(diff: InterviewDifficulty): string {
  if (diff === "Basic") {
    return "border border-[#B2D8BF] bg-[#E7F5EC] text-[#1A5632]";
  }
  if (diff === "Junior") {
    return "border border-[#E8C882] bg-[#FEF3DC] text-[#7A4407]";
  }
  return "border border-[#E5B3AE] bg-[#FDE9E7] text-[#8F2420]";
}

export function InterviewHub({ data }: { data: InterviewsData }) {
  const searchParams = useSearchParams();
  const initialRole = searchParams.get("role");

  const [selectedRole, setSelectedRole] = useState<string>(
    initialRole && data.roles.some((r) => r.id === initialRole)
      ? initialRole
      : "all"
  );
  const [category, setCategory] = useState<"All" | InterviewCategory>("All");
  const [difficulty, setDifficulty] = useState<"All" | InterviewDifficulty>(
    "All"
  );
  const [search, setSearch] = useState("");
  const [savedOnly, setSavedOnly] = useState(false);
  const [withCodeOnly, setWithCodeOnly] = useState(false);
  const [flashMode, setFlashMode] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const [practiced, setPracticed] = useState<BoolMap>({});
  const [pinnedIds, setPinnedIds] = useState<Set<string>>(new Set());
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setPracticed(getInterviewPracticed());
    const pins = getSavedPins().filter((p) => p.kind === "interview");
    setPinnedIds(new Set(pins.map((p) => p.id)));
  }, []);

  // Reset pagination whenever filters change so users always land at page 1 cleanly
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [selectedRole, category, difficulty, savedOnly, withCodeOnly, search]);

  const roleMap = useMemo(() => {
    const m: Record<string, InterviewRole> = {};
    for (const r of data.roles) m[r.id] = r;
    return m;
  }, [data.roles]);

  const rolePracticedCounts = useMemo(() => {
    const m: Record<string, number> = {};
    for (const q of data.questions) {
      if (practiced[q.id]) m[q.roleId] = (m[q.roleId] || 0) + 1;
    }
    return m;
  }, [data.questions, practiced]);

  const filteredQuestions = useMemo(() => {
    const qLower = search.trim().toLowerCase();
    return data.questions.filter((q) => {
      if (selectedRole !== "all" && q.roleId !== selectedRole) return false;
      if (category !== "All" && q.category !== category) return false;
      if (difficulty !== "All" && q.difficulty !== difficulty) return false;
      if (savedOnly && !pinnedIds.has(q.id)) return false;
      if (withCodeOnly && !q.promptCode && !q.codeExample) return false;
      if (qLower) {
        const hay =
          `${q.question} ${q.topic} ${q.answer} ${q.tags.join(" ")} ${q.keyPoints.join(" ")}`.toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      return true;
    });
  }, [
    data.questions,
    selectedRole,
    category,
    difficulty,
    savedOnly,
    withCodeOnly,
    pinnedIds,
    search,
  ]);

  const visibleQuestions = useMemo(
    () => filteredQuestions.slice(0, visibleCount),
    [filteredQuestions, visibleCount]
  );

  const activeRole = selectedRole === "all" ? null : roleMap[selectedRole];
  const practicedTotal = Object.keys(practiced).length;

  const handleTogglePin = (q: InterviewQuestion) => {
    const role = roleMap[q.roleId];
    const next = toggleSavedPin({
      id: q.id,
      kind: "interview",
      subjectOrRoleId: q.roleId,
      label: role ? role.shortTitle : "Interview",
      title: q.question,
      href: `/interviews?role=${q.roleId}`,
    });
    setPinnedIds(
      new Set(next.filter((p) => p.kind === "interview").map((p) => p.id))
    );
  };

  return (
    <div className="space-y-7">
      {/* Hero */}
      <section className="pin-card relative overflow-hidden p-6 sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-20 h-60 w-60 rounded-full bg-[#FCEEEB] opacity-85 blur-3xl"
        />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E5B3AE] bg-[#FCEEEB] px-3.5 py-1 text-xs font-bold text-[#8F2420]">
              <Briefcase className="h-3.5 w-3.5" />
              <span>Career Prep Studio · 8 IT Graduate Tracks</span>
            </div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-[#1C120E] sm:text-4xl">
              Role-Based{" "}
              <span className="italic text-[#A8564B]">Interview Questions</span>
            </h1>
            <p className="text-sm leading-relaxed text-[#3D2D25]">
              Pick your target job track below to drill curated technical, system
              design, coding scenario, and behavioral questions—with inline code
              snippets, formatted model answers, interviewer checklists, and
              follow-up probes.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="rounded-2xl border border-[#B5D2BC] bg-[#EEF6F0] px-4 py-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#1F5132]">
                Practiced
              </div>
              <div className="font-display text-2xl font-bold text-[#1C120E]">
                {practicedTotal}{" "}
                <span className="text-sm font-semibold text-[#3D2D25]">
                  / {data.questions.length}
                </span>
              </div>
            </div>
            <div className="rounded-2xl border border-[#D4C0B2] bg-[#FAF4EE] px-4 py-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#664F43]">
                Saved Pins
              </div>
              <div className="font-display text-2xl font-bold text-[#1C120E]">
                {pinnedIds.size}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Role Selector Moodboard */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-xl font-bold text-[#1C120E]">
            Choose a Target Role
          </h2>
          <button
            type="button"
            onClick={() => setSelectedRole("all")}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              selectedRole === "all"
                ? "border-[#241610] bg-[#241610] text-white"
                : "border-[#D4C0B2] bg-[#FFFFFF] text-[#3D2D25] hover:bg-[#F7F1EC] hover:text-[#1C120E]"
            }`}
          >
            All Roles ({data.questions.length})
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {data.roles.map((role) => {
            const active = selectedRole === role.id;
            const done = rolePracticedCounts[role.id] || 0;
            return (
              <button
                key={role.id}
                type="button"
                onClick={() => setSelectedRole(active ? "all" : role.id)}
                className={`flex flex-col justify-between rounded-[22px] border p-4 text-left transition-all ${
                  active
                    ? "border-[#241610] bg-[#FFFFFF] shadow-pin-hover ring-2 ring-[#241610]"
                    : "border-[#D4C0B2] bg-[#FFFFFF] shadow-pin hover:-translate-y-0.5 hover:border-[#B59580] hover:shadow-pin-hover"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D4C0B2]"
                    style={{
                      backgroundColor: role.softBg,
                      color: role.accent,
                    }}
                  >
                    <SubjectIcon name={role.icon} className="h-5 w-5" />
                  </span>
                  <span
                    className="rounded-full border border-[#D4C0B2] bg-[#FAF4EE] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#1C120E]"
                  >
                    {done}/{role.count}
                  </span>
                </div>
                <div className="mt-3">
                  <div className="text-sm font-bold text-[#1C120E]">
                    {role.title}
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#3D2D25]">
                    {role.tagline}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Sticky Toolbar (solid bg on scroll so scrolling stays 60fps without backdrop blur repaints) */}
      <div className="pin-card space-y-3 bg-[#FFFFFF]/95 p-3.5 sm:p-4 md:sticky md:top-[84px] md:z-30">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 lg:max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#664F43]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search interview questions, topics, or keywords..."
              className="w-full rounded-full border border-[#D4C0B2] bg-[#FAF6F2] py-2 pl-10 pr-4 text-xs font-medium text-[#1C120E] placeholder:text-[#664F43] focus:border-[#6D3E29] focus:bg-[#FFFFFF] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setFlashMode((f) => !f)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-all ${
                flashMode
                  ? "border-[#6D3E29] bg-[#6D3E29] text-white shadow-sm"
                  : "border-[#D4C0B2] bg-[#FAF4EE] text-[#1C120E] hover:bg-[#EDE2D8]"
              }`}
            >
              {flashMode ? (
                <EyeOff className="h-3.5 w-3.5" />
              ) : (
                <Eye className="h-3.5 w-3.5" />
              )}
              <span>
                {flashMode ? "Mock Flash Mode: ON" : "Mock Flash Mode"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setWithCodeOnly((c) => !c)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors ${
                withCodeOnly
                  ? "border-[#241610] bg-[#241610] text-white"
                  : "border-[#D4C0B2] bg-[#FAF4EE] text-[#3D2D25] hover:bg-[#EDE2D8] hover:text-[#1C120E]"
              }`}
            >
              <Code2 className="h-3.5 w-3.5" />
              <span>With Code</span>
            </button>

            <button
              type="button"
              onClick={() => setSavedOnly((s) => !s)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors ${
                savedOnly
                  ? "border-[#241610] bg-[#241610] text-white"
                  : "border-[#D4C0B2] bg-[#FAF4EE] text-[#3D2D25] hover:bg-[#EDE2D8] hover:text-[#1C120E]"
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" />
              <span>Pinned ({pinnedIds.size})</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#EDE2D8] pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                  category === cat
                    ? "border-[#241610] bg-[#241610] text-white"
                    : "border-[#D4C0B2] bg-[#FAF4EE] text-[#3D2D25] hover:bg-[#EDE2D8] hover:text-[#1C120E]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {DIFFICULTIES.map((diff) => (
              <button
                key={diff}
                type="button"
                onClick={() => setDifficulty(diff)}
                className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                  difficulty === diff
                    ? "border-[#6D3E29] bg-[#6D3E29] text-white"
                    : "border-[#D4C0B2] bg-[#FAF4EE] text-[#3D2D25] hover:bg-[#EDE2D8] hover:text-[#1C120E]"
                }`}
              >
                {diff === "All" ? "All Levels" : diff}
              </button>
            ))}
            <span className="ml-2 text-xs font-bold text-[#3D2D25]">
              Showing {visibleQuestions.length} of {filteredQuestions.length}
            </span>
          </div>
        </div>
      </div>

      {activeRole && (
        <div
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-5 py-3.5 shadow-sm"
          style={{
            backgroundColor: activeRole.softBg,
            borderColor: "#B59580",
          }}
        >
          <div className="flex items-center gap-2.5">
            <SubjectIcon
              name={activeRole.icon}
              className="h-5 w-5"
              style={{ color: activeRole.accent }}
            />
            <span className="text-sm font-bold text-[#1C120E]">
              {activeRole.title} Track
            </span>
            <span className="hidden text-xs font-medium text-[#3D2D25] sm:inline">
              — {activeRole.tagline}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setSelectedRole("all")}
            className="rounded-full border border-[#D4C0B2] bg-[#FFFFFF] px-3 py-1 text-xs font-bold text-[#1C120E] shadow-sm hover:bg-[#FAF4EE]"
          >
            Show All Roles
          </button>
        </div>
      )}

      {/* CSS Grid (Replaces CSS Multi-Column Masonry so <pre> blocks never clip and layout paints instantaneously) */}
      {filteredQuestions.length === 0 ? (
        <div className="pin-card p-10 text-center">
          <p className="font-display text-xl font-bold text-[#1C120E]">
            No interview questions matched your filters
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedRole("all");
              setCategory("All");
              setDifficulty("All");
              setSavedOnly(false);
              setWithCodeOnly(false);
              setSearch("");
            }}
            className="mt-3 rounded-full border border-[#B59580] bg-[#FAF4EE] px-4 py-2 text-xs font-bold text-[#1C120E] hover:bg-[#EDE2D8]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <>
          <div
            className={
              flashMode
                ? "mx-auto max-w-3xl space-y-5"
                : "grid grid-cols-1 items-start gap-5 lg:grid-cols-2"
            }
          >
            {visibleQuestions.map((q) => {
              const role = roleMap[q.roleId];
              const isPinned = pinnedIds.has(q.id);
              const isDone = Boolean(practiced[q.id]);
              const showAnswer = !flashMode || Boolean(revealed[q.id]);

              return (
                <article
                  key={q.id}
                  className={`pin-card flex min-w-0 flex-col justify-between p-4 sm:p-6 ${
                    isDone ? "border-[#8AB896] ring-1 ring-[#B5D2BC]" : ""
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {role && (
                          <span
                            className="rounded-full border px-2.5 py-0.5 text-[11px] font-bold"
                            style={{
                              backgroundColor: role.softBg,
                              borderColor: role.borderTint,
                              color: "#1C120E",
                            }}
                          >
                            {role.shortTitle}
                          </span>
                        )}
                        <span className="rounded-full border border-[#D4C0B2] bg-[#FAF4EE] px-2.5 py-0.5 text-[11px] font-bold text-[#1C120E]">
                          {q.category}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${getDifficultyBadgeClass(
                            q.difficulty
                          )}`}
                        >
                          {q.difficulty}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleTogglePin(q)}
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold transition-colors ${
                            isPinned
                              ? "border-[#E5B3AE] bg-[#FCEEEB] text-[#8F2420]"
                              : "border-[#D4C0B2] bg-[#FAF4EE] text-[#3D2D25] hover:bg-[#EDE2D8]"
                          }`}
                        >
                          <Bookmark
                            className={`h-3 w-3 ${isPinned ? "fill-current" : ""}`}
                          />
                          <span>{isPinned ? "Pinned" : "Pin"}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setPracticed(toggleInterviewPracticed(q.id))
                          }
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold transition-colors ${
                            isDone
                              ? "border-[#1F5132] bg-[#1F5132] text-white"
                              : "border-[#D4C0B2] bg-[#FAF4EE] text-[#3D2D25] hover:bg-[#EDE2D8] hover:text-[#1C120E]"
                          }`}
                        >
                          <Check className="h-3 w-3" />
                          <span>{isDone ? "Practiced" : "Mark"}</span>
                        </button>
                      </div>
                    </div>

                    <div className="mt-3 text-[11px] font-bold uppercase tracking-wider text-[#664F43]">
                      {q.topic}
                    </div>
                    <h3 className="mt-1 font-display text-xl font-bold leading-snug text-[#1C120E]">
                      <FormattedText text={q.question} />
                    </h3>

                    {q.promptCode && (
                      <div className="mt-3.5">
                        <CodeSnippetBlock
                          snippet={q.promptCode}
                          variant="prompt"
                        />
                      </div>
                    )}

                    {flashMode && (
                      <button
                        type="button"
                        onClick={() =>
                          setRevealed((r) => ({ ...r, [q.id]: !r[q.id] }))
                        }
                        className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#6D3E29] px-4 py-2 text-xs font-bold text-white hover:bg-[#512C1B]"
                      >
                        {showAnswer ? (
                          <>
                            <ChevronUp className="h-3.5 w-3.5" />
                            <span>Hide Model Answer</span>
                          </>
                        ) : (
                          <>
                            <ChevronDown className="h-3.5 w-3.5" />
                            <span>Reveal Model Answer</span>
                          </>
                        )}
                      </button>
                    )}

                    {showAnswer && (
                      <div className="mt-4 space-y-3.5 border-t border-[#D4C0B2] pt-4">
                        <FormattedText
                          text={q.answer}
                          block
                          className="text-sm leading-relaxed text-[#3D2D25]"
                        />

                        {q.codeExample && (
                          <CodeSnippetBlock snippet={q.codeExample} />
                        )}

                        <div className="rounded-2xl border border-[#B5D2BC] bg-[#EEF6F0] p-4">
                          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#1F5132]">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>What Interviewers Listen For</span>
                          </div>
                          <ul className="mt-2.5 space-y-1.5 text-xs font-medium text-[#1C120E]">
                            {q.keyPoints.map((kp, i) => (
                              <li key={i} className="flex items-start gap-2.5">
                                <span
                                  className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1F5132]"
                                  aria-hidden="true"
                                />
                                <FormattedText text={kp} className="leading-relaxed" />
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="flex items-start gap-2.5 rounded-2xl border border-[#E2B59D] bg-[#FDF1EA] p-3.5 text-xs text-[#3D2D25]">
                          <MessageSquare className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9A3D20]" />
                          <div>
                            <span className="font-bold text-[#1C120E]">
                              Likely Follow-Up:{" "}
                            </span>
                            <FormattedText text={q.followUp} />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[#EDE2D8] pt-3">
                    {q.tags.map((t) => (
                      <span
                        key={t}
                        className="inline-flex items-center gap-1 rounded-full border border-[#D4C0B2] bg-[#FAF4EE] px-2.5 py-0.5 text-[10px] font-semibold text-[#3D2D25]"
                      >
                        <HelpCircle className="h-2.5 w-2.5 text-[#664F43]" />
                        {t}
                      </span>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>

          {visibleCount < filteredQuestions.length && (
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                className="rounded-full bg-[#241610] px-6 py-3 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#3A241B]"
              >
                Load{" "}
                {Math.min(PAGE_SIZE, filteredQuestions.length - visibleCount)}{" "}
                More ({filteredQuestions.length - visibleCount} remaining)
              </button>
              <button
                type="button"
                onClick={() => setVisibleCount(filteredQuestions.length)}
                className="rounded-full border border-[#B59580] bg-[#FFFFFF] px-5 py-3 text-xs font-bold text-[#1C120E] hover:bg-[#FAF4EE]"
              >
                Show All ({filteredQuestions.length})
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
