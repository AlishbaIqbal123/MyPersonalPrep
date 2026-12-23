"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Bookmark,
  Briefcase,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  FileText,
  Heart,
  Search,
  Trash2,
  X,
} from "lucide-react";
import type { InterviewRole, SubjectManifest } from "@/types/nsct";
import { SubjectIcon } from "@/components/SubjectIcon";
import {
  getCardMastery,
  getInterviewPracticed,
  getMcqProgress,
  getPromptMastery,
  getSavedPins,
  toggleSavedPin,
  type SavedPin,
} from "@/lib/storage";

interface Props {
  manifest: SubjectManifest[];
  roles: InterviewRole[];
  totalInterviewQuestions: number;
}

interface SubjectStats {
  mastered: number;
  attempted: number;
  total: number;
}

export function HomeDashboard({
  manifest,
  roles,
  totalInterviewQuestions,
}: Props) {
  const [query, setQuery] = useState("");
  const [statsMap, setStatsMap] = useState<Record<string, SubjectStats>>({});
  const [pins, setPins] = useState<SavedPin[]>([]);
  const [showPinsDrawer, setShowPinsDrawer] = useState(false);
  const [interviewsDone, setInterviewsDone] = useState(0);

  useEffect(() => {
    const nextStats: Record<string, SubjectStats> = {};
    for (const s of manifest) {
      const mcqProg = getMcqProgress(s.id);
      const mcqMastered = Object.values(mcqProg).filter((r) => r.correct).length;
      const mcqAttempted = Object.keys(mcqProg).length;
      const cardMastered = Object.keys(getCardMastery(s.id)).length;
      const promptMastered = Object.keys(getPromptMastery(s.id)).length;

      nextStats[s.id] = {
        mastered: mcqMastered + cardMastered + promptMastered,
        attempted: mcqAttempted + cardMastered + promptMastered,
        total: s.totalCount,
      };
    }
    setStatsMap(nextStats);
    setPins(getSavedPins());
    setInterviewsDone(Object.keys(getInterviewPracticed()).length);
  }, [manifest]);

  const totals = useMemo(() => {
    const totalStudyItems = manifest.reduce((acc, s) => acc + s.totalCount, 0);
    const totalMcqs = manifest.reduce((acc, s) => acc + s.mcqCount, 0);
    const totalCards = manifest.reduce((acc, s) => acc + s.cardCount, 0);
    const totalMastered = Object.values(statsMap).reduce(
      (acc, st) => acc + st.mastered,
      0
    );
    const pct =
      totalStudyItems > 0
        ? Math.round((totalMastered / totalStudyItems) * 100)
        : 0;
    return {
      totalStudyItems,
      totalMcqs,
      totalCards,
      totalMastered,
      pct,
    };
  }, [manifest, statsMap]);

  const filteredSubjects = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return manifest;
    return manifest.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.short.toLowerCase().includes(q) ||
        s.desc.toLowerCase().includes(q)
    );
  }, [manifest, query]);

  const filteredRoles = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return roles;
    return roles.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.tagline.toLowerCase().includes(q)
    );
  }, [roles, query]);

  const heroBoard = filteredSubjects.filter((s) => s.weightage >= 20);
  const corePillars = filteredSubjects.filter((s) => s.weightage === 10);
  const specializedPillars = filteredSubjects.filter((s) => s.weightage === 5);

  const handleRemovePin = (pin: SavedPin) => {
    const updated = toggleSavedPin({
      id: pin.id,
      kind: pin.kind,
      subjectOrRoleId: pin.subjectOrRoleId,
      label: pin.label,
      title: pin.title,
      href: pin.href,
    });
    setPins(updated);
  };

  return (
    <div className="space-y-10">
      {/* Study Boards Header */}
      <section className="pin-card relative overflow-hidden p-6 sm:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#F6E6E0] opacity-80 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-[#F8ECE0] opacity-80 blur-3xl"
        />

        <div className="relative flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E5B3AE] bg-[#FCEEEB] px-3.5 py-1.5 text-xs font-bold text-[#8F2420]">
              <Heart className="h-3.5 w-3.5 fill-current" />
              <span>100% Official HEC Annexure-A Study Boards</span>
            </div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-[#1C120E] sm:text-5xl sm:leading-[1.08]">
              Your curated{" "}
              <span className="italic text-[#A8564B]">study boards</span> &amp;
              revision pins.
            </h1>
            <p className="text-sm leading-relaxed text-[#3D2D25] sm:text-base">
              Pick any competency board below to browse explained MCQs, flip
              through workbook flashcards, or launch a timed weighted mock exam.
            </p>

            {/* Quick Search + Action Pills */}
            <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#664F43]" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search boards, topics, or interview roles (e.g., SQL, React, SOC)..."
                  className="w-full rounded-full border border-[#D4C0B2] bg-[#FAF6F2] py-3 pl-11 pr-10 text-sm font-medium text-[#1C120E] placeholder:text-[#664F43] focus:border-[#6D3E29] focus:bg-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#FCEEEB]"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#664F43] hover:bg-[#EDE2D8] hover:text-[#1C120E]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <Link
                href="/mock-exam"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#241610] px-5 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#3A241B]"
              >
                <ClipboardCheck className="h-4 w-4" />
                <span>Start Weighted Mock</span>
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <Link
                href="/interviews"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D4C0B2] bg-[#FAF4EE] px-3.5 py-1.5 text-xs font-bold text-[#1C120E] transition-colors hover:bg-[#EDE2D8]"
              >
                <Briefcase className="h-3.5 w-3.5 text-[#A8564B]" />
                <span>Role Interviews ({totalInterviewQuestions} Qs)</span>
              </Link>
              <Link
                href="/syllabus"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D4C0B2] bg-[#FAF4EE] px-3.5 py-1.5 text-xs font-bold text-[#1C120E] transition-colors hover:bg-[#EDE2D8]"
              >
                <FileText className="h-3.5 w-3.5 text-[#6D3E29]" />
                <span>Official HEC Syllabus (149 Topics)</span>
              </Link>
              <button
                type="button"
                onClick={() => setShowPinsDrawer((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E5B3AE] bg-[#FCEEEB] px-3.5 py-1.5 text-xs font-bold text-[#8F2420] transition-colors hover:bg-[#F7DDD8]"
              >
                <Bookmark className="h-3.5 w-3.5" />
                <span>Saved Pins ({pins.length})</span>
              </button>
            </div>
          </div>

          {/* Bento Stats Grid */}
          <div className="grid w-full grid-cols-2 gap-3 sm:grid-cols-4 lg:w-[390px] lg:shrink-0 lg:grid-cols-2">
            <div className="rounded-2xl border border-[#D4C0B2] bg-[#FAF6F2] p-4">
              <div className="text-xs font-bold text-[#664F43]">
                Study Pins
              </div>
              <div className="mt-1 font-display text-2xl font-bold text-[#1C120E]">
                {totals.totalStudyItems.toLocaleString()}
              </div>
              <div className="mt-0.5 text-[11px] font-medium text-[#3D2D25]">
                {totals.totalMcqs.toLocaleString()} MCQs · {totals.totalCards} Cards
              </div>
            </div>
            <div className="rounded-2xl border border-[#B5D2BC] bg-[#EEF6F0] p-4">
              <div className="text-xs font-bold text-[#1F5132]">
                Mastered
              </div>
              <div className="mt-1 font-display text-2xl font-bold text-[#1C120E]">
                {totals.totalMastered}
              </div>
              <div className="mt-0.5 text-[11px] font-bold text-[#1F5132]">
                {totals.pct}% completed
              </div>
            </div>
            <div className="rounded-2xl border border-[#E8C882] bg-[#FEF3DC] p-4">
              <div className="text-xs font-bold text-[#7A4407]">
                Exam Weight
              </div>
              <div className="mt-1 font-display text-2xl font-bold text-[#1C120E]">
                100%
              </div>
              <div className="mt-0.5 text-[11px] font-bold text-[#7A4407]">
                All 10 HEC areas
              </div>
            </div>
            <div className="rounded-2xl border border-[#E5B3AE] bg-[#FDECEB] p-4">
              <div className="text-xs font-bold text-[#8F2420]">
                Interviews
              </div>
              <div className="mt-1 font-display text-2xl font-bold text-[#1C120E]">
                {totalInterviewQuestions}
              </div>
              <div className="mt-0.5 text-[11px] font-bold text-[#8F2420]">
                {interviewsDone} practiced · 8 roles
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Saved Pins Drawer */}
      {showPinsDrawer && (
        <section className="pin-card p-6">
          <div className="flex items-center justify-between gap-4 border-b border-[#EADBD0] pb-4">
            <div className="flex items-center gap-2">
              <Bookmark className="h-5 w-5 text-[#9E6B43]" />
              <h2 className="font-display text-2xl font-semibold text-[#3B2820]">
                Your Saved Pins ({pins.length})
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setShowPinsDrawer(false)}
              className="rounded-full bg-[#F4EAE1] p-2 text-[#785E52] hover:bg-[#EADBC9] hover:text-[#3B2820]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {pins.length === 0 ? (
            <p className="py-6 text-center text-sm text-[#785E52]">
              No pinned questions yet. Tap the{" "}
              <span className="font-semibold text-[#3B2820]">Pin</span> icon on
              any MCQ, flashcard, or interview card to save it here.
            </p>
          ) : (
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {pins.map((pin) => (
                <div
                  key={`${pin.kind}-${pin.id}`}
                  className="flex flex-col justify-between rounded-2xl border border-[#EADBD0] bg-[#FBF6F1] p-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-[#FFFDFB] px-2.5 py-0.5 text-[11px] font-semibold text-[#785E52]">
                        {pin.label}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemovePin(pin)}
                        aria-label="Remove pin"
                        className="rounded-full p-1 text-[#A68D7F] hover:bg-[#F9E9E6] hover:text-[#B56357]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="mt-2 line-clamp-2 text-sm font-medium text-[#3B2820]">
                      {pin.title}
                    </p>
                  </div>
                  <Link
                    href={pin.href}
                    className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#7A4E3A] hover:underline"
                  >
                    <span>Open board</span>
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Highest Weightage Priority (20%) */}
      {heroBoard.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#9E6B43]">
                Phase 1 · Highest Exam Weight (20%)
              </span>
              <h2 className="font-display text-2xl font-semibold text-[#3B2820] sm:text-3xl">
                Top Priority{" "}
                <span className="italic text-[#9E6B43]">Foundation</span>
              </h2>
            </div>
            <span className="text-xs text-[#785E52]">
              Single largest section on the HEC NSCT blueprint
            </span>
          </div>

          <div className="grid gap-5">
            {heroBoard.map((subj) => (
              <SubjectBoardCard
                key={subj.id}
                subject={subj}
                stats={statsMap[subj.id]}
                featured
              />
            ))}
          </div>
        </section>
      )}

      {/* Core Pillars (10% each) */}
      {corePillars.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#B37272]">
                Phase 2 · Core Competency Pillars (10% Each · 70% Combined)
              </span>
              <h2 className="font-display text-2xl font-semibold text-[#3B2820] sm:text-3xl">
                Core Computer Science &amp;{" "}
                <span className="italic text-[#9A5E42]">Engineering Boards</span>
              </h2>
            </div>
            <span className="text-xs text-[#785E52]">
              {corePillars.length} boards · Full explanations &amp; active recall
            </span>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {corePillars.map((subj) => (
              <SubjectBoardCard
                key={subj.id}
                subject={subj}
                stats={statsMap[subj.id]}
              />
            ))}
          </div>
        </section>
      )}

      {/* Specialized Core (5% each) */}
      {specializedPillars.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#8E5158]">
                Phase 3 · Specialized Systems &amp; Security (5% Each · 10% Combined)
              </span>
              <h2 className="font-display text-2xl font-semibold text-[#3B2820] sm:text-3xl">
                Systems &amp;{" "}
                <span className="italic text-[#8E5158]">Security Mastery</span>
              </h2>
            </div>
            <span className="text-xs text-[#785E52]">
              Includes all 112 open-ended Cyber Security prompts + 60 MCQs
            </span>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {specializedPillars.map((subj) => (
              <SubjectBoardCard
                key={subj.id}
                subject={subj}
                stats={statsMap[subj.id]}
              />
            ))}
          </div>
        </section>
      )}

      {filteredSubjects.length === 0 && filteredRoles.length === 0 && (
        <div className="pin-card p-10 text-center">
          <p className="font-display text-xl font-semibold text-[#3B2820]">
            No boards matched &ldquo;{query}&rdquo;
          </p>
          <p className="mt-1 text-sm text-[#785E52]">
            Try clearing the filter or searching inside an individual subject
            board.
          </p>
        </div>
      )}

      {/* Role-Based Interview Prep Showcase */}
      <section className="pin-card overflow-hidden p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#E5B3AE] bg-[#FCEEEB] px-3 py-1 text-xs font-bold text-[#8F2420]">
              <Compass className="h-3.5 w-3.5" />
              <span>Dedicated Career Prep Board</span>
            </div>
            <h2 className="font-display text-2xl font-bold text-[#1C120E] sm:text-3xl">
              Role-Based Technical &amp;{" "}
              <span className="italic text-[#A8564B]">Behavioral Interviews</span>
            </h2>
            <p className="text-sm text-[#3D2D25]">
              Preparing for tech placements after the NSCT? Practice{" "}
              <strong className="text-[#1C120E]">
                {totalInterviewQuestions} curated interview questions
              </strong>{" "}
              across 8 IT graduate roles with model answers, interviewer checklists,
              and follow-up probes.
            </p>
          </div>
          <Link
            href="/interviews"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#4A3329] px-6 py-3.5 text-sm font-semibold text-[#FFFDFB] transition-colors hover:bg-[#7A4E3A]"
          >
            <Briefcase className="h-4 w-4" />
            <span>Open Interview Hub</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {filteredRoles.map((role) => (
            <Link
              key={role.id}
              href={`/interviews?role=${role.id}`}
              className="group flex items-center gap-3 rounded-2xl border border-[#EADBD0] bg-[#FBF6F1] p-3.5 transition-all hover:-translate-y-0.5 hover:border-[#DFC9BA] hover:bg-[#FFFDFB] hover:shadow-sm"
            >
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                style={{ backgroundColor: role.softBg, color: role.accent }}
              >
                <SubjectIcon name={role.icon} className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <div className="truncate text-sm font-bold text-[#3B2820] group-hover:text-[#7A4E3A]">
                  {role.shortTitle}
                </div>
                <div className="text-xs text-[#785E52]">
                  {role.count} questions
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

function SubjectBoardCard({
  subject,
  stats,
  featured = false,
}: {
  subject: SubjectManifest;
  stats?: SubjectStats;
  featured?: boolean;
}) {
  const mastered = stats?.mastered ?? 0;
  const total = subject.totalCount;
  const pct = total > 0 ? Math.min(100, Math.round((mastered / total) * 100)) : 0;

  return (
    <article
      className={`pin-card-interactive flex flex-col justify-between overflow-hidden ${
        featured ? "lg:flex-row lg:items-stretch" : ""
      }`}
    >
      {/* Nude Pastel Moodboard Header */}
      <div
        className={`flex flex-col justify-between p-5 ${
          featured ? "lg:w-[340px] lg:shrink-0 lg:p-7" : ""
        }`}
        style={{
          backgroundColor: subject.softBg,
          borderBottom: featured ? undefined : `1px solid ${subject.borderTint}`,
          borderRight: featured ? `1px solid ${subject.borderTint}` : undefined,
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <span
            className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFFDFB] shadow-sm"
            style={{ color: subject.accent }}
          >
            <SubjectIcon name={subject.icon} className="h-5 w-5" />
          </span>
          <span
            className="rounded-full bg-[#FFFDFB]/90 px-3 py-1 font-mono text-xs font-semibold shadow-sm"
            style={{ color: subject.accent }}
          >
            {subject.weightage}% Exam Weight
          </span>
        </div>

        <div className="mt-4">
          <h3 className="font-display text-2xl font-bold leading-tight text-[#1C120E]">
            {subject.name}
          </h3>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {subject.mcqCount > 0 && (
              <span className="rounded-full border border-[#D4C0B2] bg-[#FFFFFF] px-2.5 py-0.5 text-[11px] font-bold text-[#1C120E]">
                {subject.mcqCount} MCQs
              </span>
            )}
            {subject.cardCount > 0 && (
              <span className="rounded-full border border-[#D4C0B2] bg-[#FFFFFF] px-2.5 py-0.5 text-[11px] font-bold text-[#1C120E]">
                {subject.cardCount} Flashcards
              </span>
            )}
            {subject.promptCount > 0 && (
              <span className="rounded-full border border-[#D4C0B2] bg-[#FFFFFF] px-2.5 py-0.5 text-[11px] font-bold text-[#1C120E]">
                {subject.promptCount} Open Prompts
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Body & Actions */}
      <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
        <p className="text-sm leading-relaxed text-[#3D2D25]">{subject.desc}</p>

        <div className="mt-5 space-y-4">
          {/* Progress */}
          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1 font-bold text-[#3D2D25]">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#1F5132]" />
                {mastered} / {total} mastered
              </span>
              <span className="font-mono font-bold text-[#1C120E]">
                {pct}%
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#E6D9CE]">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${pct}%`,
                  backgroundColor: subject.accent,
                }}
              />
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/subjects/${subject.id}`}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#241610] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#3A241B]"
            >
              <span>Open Board</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            {subject.cardCount > 0 && (
              <Link
                href={`/subjects/${subject.id}?tab=cards`}
                className="inline-flex items-center justify-center rounded-full border border-[#D4C0B2] bg-[#FFFFFF] px-3.5 py-2.5 text-xs font-bold text-[#1C120E] transition-colors hover:bg-[#FAF4EE]"
              >
                Flashcards
              </Link>
            )}
            <Link
              href={`/subjects/${subject.id}?mode=quiz`}
              className="inline-flex items-center justify-center rounded-full border border-[#D4C0B2] bg-[#FAF4EE] px-3.5 py-2.5 text-xs font-bold text-[#1C120E] transition-colors hover:bg-[#EDE2D8]"
            >
              Quiz
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
