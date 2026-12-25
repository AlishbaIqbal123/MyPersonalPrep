"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Bookmark,
  BookOpen,
  Building2,
  CheckCircle2,
  Compass,
  Lightbulb,
  Scale,
  Search,
  Wrench,
} from "lucide-react";
import type {
  CompanyStory,
  ProblemPlaybook,
  ResearchPaperCard,
  SolutionsData,
} from "@/types/nsct";
import { getSavedPins, toggleSavedPin } from "@/lib/storage";
import { CodeSnippetBlock } from "@/components/CodeSnippetBlock";
import { FormattedText } from "@/components/FormattedText";

type TabId = "blogs" | "papers" | "playbook";

export function SolutionsHub({ data }: { data: SolutionsData }) {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab");

  const [tab, setTab] = useState<TabId>(
    initialTab === "papers"
      ? "papers"
      : initialTab === "playbook"
      ? "playbook"
      : "blogs"
  );
  const [search, setSearch] = useState("");
  const [domainFilter, setDomainFilter] = useState("All");
  const [levelFilter, setLevelFilter] = useState("All");
  const [pinnedIds, setPinnedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    const pins = getSavedPins().filter((p) => p.kind === "solution");
    setPinnedIds(new Set(pins.map((p) => p.id)));
  }, []);

  const handleTogglePin = (
    id: string,
    label: string,
    title: string,
    t: TabId
  ) => {
    const next = toggleSavedPin({
      id,
      kind: "solution",
      subjectOrRoleId: t,
      label,
      title,
      href: `/solutions?tab=${t}`,
    });
    setPinnedIds(
      new Set(next.filter((p) => p.kind === "solution").map((p) => p.id))
    );
  };

  const playbookDomains = useMemo(
    () => [
      "All",
      ...Array.from(new Set(data.problemPlaybooks.map((p) => p.domain))),
    ],
    [data.problemPlaybooks]
  );

  const filteredBlogs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.companyStories.filter((c) => {
      if (!q) return true;
      const hay =
        `${c.company} ${c.title} ${c.domain} ${c.problem} ${c.solutionSteps.join(" ")} ${c.tags.join(" ")}`.toLowerCase();
      return hay.includes(q);
    });
  }, [data.companyStories, search]);

  const filteredPapers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.researchPapers.filter((p) => {
      if (!q) return true;
      const hay =
        `${p.title} ${p.authorsYear} ${p.coreProblem} ${p.breakthroughIdea} ${p.realSystems.join(" ")} ${p.tags.join(" ")}`.toLowerCase();
      return hay.includes(q);
    });
  }, [data.researchPapers, search]);

  const filteredPlaybooks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.problemPlaybooks.filter((p) => {
      if (domainFilter !== "All" && p.domain !== domainFilter) return false;
      if (levelFilter !== "All" && p.level !== levelFilter) return false;
      if (q) {
        const hay =
          `${p.domain} ${p.problemPrompt} ${p.bottleneck} ${p.solutionPattern} ${p.howToBuild.join(" ")} ${p.tags.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [data.problemPlaybooks, domainFilter, levelFilter, search]);

  return (
    <div className="space-y-7">
      {/* Header Banner */}
      <section className="pin-card p-6 sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-2.5">
            <h1 className="ts-title text-3xl text-[#F4F4F5] sm:text-4xl">
              Engineering Case Studies, CS Papers &amp; Playbooks
            </h1>
            <p className="text-sm leading-relaxed text-[#A1A1AA] sm:text-base">
              Examine why production teams chose each architecture — from
              Discord, Stripe, Uber, and Cloudflare incidents to landmark
              systems papers and 24 problem-solving playbooks with runnable
              code.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              [
                [
                  "blogs",
                  `Company Stories (${data.companyStories.length})`,
                  Building2,
                ],
                [
                  "papers",
                  `CS Papers (${data.researchPapers.length})`,
                  BookOpen,
                ],
                [
                  "playbook",
                  `Playbooks (${data.problemPlaybooks.length})`,
                  Wrench,
                ],
              ] as const
            ).map(([id, label, Icon]) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setTab(id);
                  setSearch("");
                }}
                className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-medium transition-colors ${
                  tab === id
                    ? "border-[#22D3EE] bg-[#22D3EE] text-[#09090B]"
                    : "border-white/10 bg-[#181A20] text-[#A1A1AA] hover:text-[#F4F4F5]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Search & Filter Toolbar */}
      <div className="pin-card space-y-3 bg-[#111216]/95 p-3.5 sm:p-4 md:sticky md:top-[84px] md:z-30">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search engineering case studies, papers, and playbooks"
              placeholder={
                tab === "blogs"
                  ? "Search companies, bottlenecks, or patterns (e.g., Stripe, Sharding)..."
                  : tab === "papers"
                  ? "Search papers (Dynamo, Spanner, Raft, Transformer)..."
                  : "Search problem prompts or solution patterns..."
              }
              className="w-full rounded-full border border-white/10 bg-[#181A20] py-2 pl-10 pr-4 text-xs font-medium text-[#F4F4F5] placeholder:text-[#9CA3AF] focus:border-[#22D3EE] focus:bg-[#111216] focus:outline-none"
            />
          </div>

          <span className="text-xs font-bold text-[#A1A1AA]">
            Showing{" "}
            {tab === "blogs"
              ? filteredBlogs.length
              : tab === "papers"
              ? filteredPapers.length
              : filteredPlaybooks.length}{" "}
            curated cards
          </span>
        </div>

        {tab === "playbook" && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
            <div className="flex flex-wrap gap-1.5">
              {playbookDomains.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDomainFilter(d)}
                  className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                    domainFilter === d
                      ? "border-[#22D3EE] bg-[#22D3EE] text-[#09090B]"
                      : "border-white/10 bg-[#181A20] text-[#A1A1AA] hover:bg-[#262A34]"
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {["All", "Basic", "Intermediate", "Interview Pro"].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLevelFilter(lvl)}
                  className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                    levelFilter === lvl
                      ? "border-[#C2410C] bg-[#C2410C] text-white"
                      : "border-white/10 bg-[#181A20] text-[#A1A1AA] hover:bg-[#262A34]"
                  }`}
                >
                  {lvl === "All" ? "All Levels" : lvl}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ==================== TAB 1: COMPANY BLOGS ==================== */}
      {tab === "blogs" && (
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
          {filteredBlogs.map((story: CompanyStory) => {
            const isPinned = pinnedIds.has(story.id);
            return (
              <article
                key={story.id}
                className="pin-card min-w-0 overflow-hidden"
                style={{ borderColor: "#DDD7CE" }}
              >
                <div
                  className="border-b border-white/10 p-5"
                  style={{ backgroundColor: "#16181F" }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-white/10 bg-[#111216] px-3 py-1 text-xs font-bold text-[#F4F4F5] shadow-sm">
                        {story.company}
                      </span>
                      <span className="rounded-full border border-white/10 bg-[#111216]/90 px-2.5 py-0.5 text-[11px] font-semibold text-[#A1A1AA]">
                        {story.domain}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        handleTogglePin(
                          story.id,
                          story.company,
                          story.title,
                          "blogs"
                        )
                      }
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold ${
                        isPinned
                          ? "border-[#22D3EE] bg-[#22D3EE] text-[#09090B]"
                          : "border-white/10 bg-[#111216] text-[#A1A1AA] hover:text-[#F4F4F5]"
                      }`}
                    >
                      <Bookmark
                        className={`h-3 w-3 ${isPinned ? "fill-current" : ""}`}
                      />
                      <span>{isPinned ? "Pinned" : "Pin"}</span>
                    </button>
                  </div>
                  <h2 className="mt-3 font-display text-2xl font-bold leading-snug text-[#F4F4F5]">
                    <FormattedText text={story.title} />
                  </h2>
                </div>

                <div className="space-y-4 p-5 sm:p-6">
                  <div className="rounded-2xl border border-rose-400/30 bg-rose-500/10 p-4 text-xs leading-relaxed text-[#F4F4F5]">
                    <div className="mb-1.5 flex items-center gap-1.5 font-bold uppercase tracking-wider text-[#FB7185]">
                      <AlertCircle className="h-3.5 w-3.5" />
                      <span>The Problem</span>
                    </div>
                    <p>
                      <FormattedText text={story.problem} />
                    </p>
                    <p className="mt-2 text-[#A1A1AA]">
                      <strong className="text-[#F4F4F5]">
                        Why naive failed:{" "}
                      </strong>
                      <FormattedText text={story.whyNaiveFailed} />
                    </p>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-[#181A20] p-4">
                    <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#22D3EE]">
                      <Wrench className="h-3.5 w-3.5" />
                      <span>How They Solved It</span>
                    </div>
                    <ol className="space-y-2 text-xs leading-relaxed text-[#F4F4F5]">
                      {story.solutionSteps.map((step, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-white/10 bg-[#111216] font-mono text-[10px] font-bold text-[#22D3EE]">
                            {idx + 1}
                          </span>
                          <FormattedText text={step} />
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-4 text-xs leading-relaxed text-[#F4F4F5]">
                    <div className="mb-1.5 flex items-center gap-1.5 font-bold uppercase tracking-wider text-[#34D399]">
                      <Lightbulb className="h-3.5 w-3.5" />
                      <span>Impact &amp; Interview Takeaway</span>
                    </div>
                    <p className="font-medium text-[#34D399]">
                      <FormattedText text={story.impact} />
                    </p>
                    <p className="mt-1.5 font-semibold text-[#F4F4F5]">
                      → <FormattedText text={story.interviewTakeaway} />
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {story.tags.map((t) => (
                      <span
                        key={t}
                        className="rounded-full border border-white/10 bg-[#181A20] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#A1A1AA]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* ==================== TAB 2: LANDMARK CS PAPERS ==================== */}
      {tab === "papers" && (
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
          {filteredPapers.map((paper: ResearchPaperCard) => {
            const isPinned = pinnedIds.has(paper.id);
            return (
              <article
                key={paper.id}
                className="pin-card min-w-0 overflow-hidden"
                style={{ borderColor: "#DDD7CE" }}
              >
                <div
                  className="border-b border-white/10 p-5"
                  style={{ backgroundColor: "#16181F" }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full border border-white/10 bg-[#111216] px-3 py-1 font-mono text-[11px] font-bold text-[#F4F4F5] shadow-sm">
                      {paper.authorsYear}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        handleTogglePin(
                          paper.id,
                          "CS Paper",
                          paper.title,
                          "papers"
                        )
                      }
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold ${
                        isPinned
                          ? "border-[#22D3EE] bg-[#22D3EE] text-[#09090B]"
                          : "border-white/10 bg-[#111216] text-[#A1A1AA] hover:text-[#F4F4F5]"
                      }`}
                    >
                      <Bookmark
                        className={`h-3 w-3 ${isPinned ? "fill-current" : ""}`}
                      />
                      <span>{isPinned ? "Pinned" : "Pin"}</span>
                    </button>
                  </div>
                  <h2 className="mt-3 font-display text-2xl font-bold leading-snug text-[#F4F4F5]">
                    <FormattedText text={paper.title} />
                  </h2>
                </div>

                <div className="space-y-3.5 p-5 sm:p-6">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#FB7185]">
                      Core Problem
                    </div>
                    <p className="mt-1 text-sm leading-relaxed text-[#F4F4F5]">
                      <FormattedText text={paper.coreProblem} />
                    </p>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-[#181A20] p-4">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#22D3EE]">
                      Key Breakthrough Idea
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">
                      <FormattedText text={paper.breakthroughIdea} />
                    </p>
                  </div>

                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#9CA3AF]">
                      Real Systems Built From This
                    </div>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {paper.realSystems.map((sys) => (
                        <span
                          key={sys}
                          className="rounded-full border border-white/10 bg-[#181A20] px-3 py-1 text-xs font-bold text-[#F4F4F5]"
                        >
                          {sys}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-3.5 text-xs text-[#F4F4F5]">
                    <span className="font-bold text-[#34D399]">
                      Interview Soundbite:{" "}
                    </span>
                    <span className="italic">
                      <FormattedText text={paper.interviewSoundbite} />
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* ==================== TAB 3: PROBLEM -> SOLUTION PLAYBOOK ==================== */}
      {tab === "playbook" && (
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
          {filteredPlaybooks.map((pb: ProblemPlaybook) => {
            const isPinned = pinnedIds.has(pb.id);
            return (
              <article key={pb.id} className="pin-card min-w-0 space-y-4 p-4 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full border border-rose-400/30 bg-rose-500/10 px-3 py-0.5 text-[11px] font-bold text-[#FB7185]">
                      {pb.domain}
                    </span>
                    <span className="rounded-full border border-white/10 bg-[#181A20] px-2.5 py-0.5 text-[11px] font-bold text-[#F4F4F5]">
                      {pb.level}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      handleTogglePin(
                        pb.id,
                        pb.domain,
                        pb.problemPrompt,
                        "playbook"
                      )
                    }
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold ${
                      isPinned
                        ? "border-[#22D3EE] bg-[#22D3EE] text-[#09090B]"
                        : "border-white/10 bg-[#181A20] text-[#A1A1AA] hover:bg-[#262A34]"
                    }`}
                  >
                    <Bookmark
                      className={`h-3 w-3 ${isPinned ? "fill-current" : ""}`}
                    />
                    <span>{isPinned ? "Pinned" : "Pin"}</span>
                  </button>
                </div>

                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#FB7185]">
                    When You Hear This Problem
                  </div>
                  <h2 className="mt-1 font-display text-xl font-bold leading-snug text-[#F4F4F5]">
                    <FormattedText text={pb.problemPrompt} />
                  </h2>
                  <p className="mt-1.5 text-xs text-[#A1A1AA]">
                    <strong className="text-[#F4F4F5]">Bottleneck: </strong>
                    <FormattedText text={pb.bottleneck} />
                  </p>
                </div>

                <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-4">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#34D399]">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Deploy: {pb.solutionPattern}</span>
                  </div>
                  <ol className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#F4F4F5]">
                    {pb.howToBuild.map((step, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-emerald-400/30 bg-[#181A20] font-mono text-[10px] font-bold text-[#34D399]">
                          {idx + 1}
                        </span>
                        <FormattedText text={step} />
                      </li>
                    ))}
                  </ol>
                </div>

                {pb.codeExample && <CodeSnippetBlock snippet={pb.codeExample} />}

                <div className="flex items-start gap-2.5 rounded-2xl border border-[#E2B59D] bg-amber-400/10 p-3.5 text-xs text-[#A1A1AA]">
                  <Scale className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FBBF24]" />
                  <div>
                    <strong className="text-[#F4F4F5]">Trade-offs: </strong>
                    <FormattedText text={pb.tradeoffs} />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
