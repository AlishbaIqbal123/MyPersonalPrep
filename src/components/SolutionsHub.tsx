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
      <section className="pin-card relative overflow-hidden p-6 sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-20 h-60 w-60 rounded-full bg-[#FEF3DC] opacity-85 blur-3xl"
        />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E8C882] bg-[#FEF3DC] px-3.5 py-1 text-xs font-bold text-[#7A4407]">
              <Compass className="h-3.5 w-3.5" />
              <span>Real-World Engineering &amp; Interview Intuition</span>
            </div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-[#1C120E] sm:text-4xl">
              Company Blogs, CS Papers &amp;{" "}
              <span className="italic text-[#A8564B]">
                Problem → Solution Playbooks
              </span>
            </h1>
            <p className="text-sm leading-relaxed text-[#3D2D25]">
              Learn <strong>why</strong> engineering teams picked each
              architecture—from Discord, Pinterest, Stripe, Figma, and Netflix
              incidents to landmark systems papers and 24 interview
              problem-solving recipes with concrete code.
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
                  `Problem → Solution (${data.problemPlaybooks.length})`,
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
                className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2.5 text-xs font-bold transition-all ${
                  tab === id
                    ? "border-[#241610] bg-[#241610] text-white shadow-sm"
                    : "border-[#D4C0B2] bg-[#FAF4EE] text-[#3D2D25] hover:bg-[#EDE2D8] hover:text-[#1C120E]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Search & Filter Toolbar (sticky on md+ so small phones keep full viewport) */}
      <div className="pin-card space-y-3 p-3.5 backdrop-blur-md sm:p-4 md:sticky md:top-[84px] md:z-30">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#664F43]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                tab === "blogs"
                  ? "Search companies, bottlenecks, or patterns (e.g., Stripe, Sharding)..."
                  : tab === "papers"
                  ? "Search papers (Dynamo, Spanner, Raft, Transformer)..."
                  : "Search problem prompts or solution patterns..."
              }
              className="w-full rounded-full border border-[#D4C0B2] bg-[#FAF6F2] py-2 pl-10 pr-4 text-xs font-medium text-[#1C120E] placeholder:text-[#664F43] focus:border-[#6D3E29] focus:bg-[#FFFFFF] focus:outline-none"
            />
          </div>

          <span className="text-xs font-bold text-[#3D2D25]">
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
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#EDE2D8] pt-3">
            <div className="flex flex-wrap gap-1.5">
              {playbookDomains.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDomainFilter(d)}
                  className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                    domainFilter === d
                      ? "border-[#241610] bg-[#241610] text-white"
                      : "border-[#D4C0B2] bg-[#FAF4EE] text-[#3D2D25] hover:bg-[#EDE2D8]"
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
                      ? "border-[#6D3E29] bg-[#6D3E29] text-white"
                      : "border-[#D4C0B2] bg-[#FAF4EE] text-[#3D2D25] hover:bg-[#EDE2D8]"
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
                style={{ borderColor: "#D4C0B2" }}
              >
                <div
                  className="border-b border-[#D4C0B2] p-5"
                  style={{ backgroundColor: story.softBg }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-[#D4C0B2] bg-[#FFFFFF] px-3 py-1 text-xs font-bold text-[#1C120E] shadow-sm">
                        {story.company}
                      </span>
                      <span className="rounded-full border border-[#D4C0B2] bg-[#FFFFFF]/90 px-2.5 py-0.5 text-[11px] font-semibold text-[#3D2D25]">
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
                          ? "border-[#241610] bg-[#241610] text-white"
                          : "border-[#D4C0B2] bg-[#FFFFFF] text-[#3D2D25] hover:text-[#1C120E]"
                      }`}
                    >
                      <Bookmark
                        className={`h-3 w-3 ${isPinned ? "fill-current" : ""}`}
                      />
                      <span>{isPinned ? "Pinned" : "Pin"}</span>
                    </button>
                  </div>
                  <h2 className="mt-3 font-display text-2xl font-bold leading-snug text-[#1C120E]">
                    <FormattedText text={story.title} />
                  </h2>
                </div>

                <div className="space-y-4 p-5 sm:p-6">
                  <div className="rounded-2xl border border-[#E5B3AE] bg-[#FDECEB] p-4 text-xs leading-relaxed text-[#1C120E]">
                    <div className="mb-1.5 flex items-center gap-1.5 font-bold uppercase tracking-wider text-[#8F2420]">
                      <AlertCircle className="h-3.5 w-3.5" />
                      <span>The Problem</span>
                    </div>
                    <p>
                      <FormattedText text={story.problem} />
                    </p>
                    <p className="mt-2 text-[#3D2D25]">
                      <strong className="text-[#1C120E]">
                        Why naive failed:{" "}
                      </strong>
                      <FormattedText text={story.whyNaiveFailed} />
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#D4C0B2] bg-[#FAF4EE] p-4">
                    <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#6D3E29]">
                      <Wrench className="h-3.5 w-3.5" />
                      <span>How They Solved It</span>
                    </div>
                    <ol className="space-y-2 text-xs leading-relaxed text-[#1C120E]">
                      {story.solutionSteps.map((step, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#D4C0B2] bg-[#FFFFFF] font-mono text-[10px] font-bold text-[#6D3E29]">
                            {idx + 1}
                          </span>
                          <FormattedText text={step} />
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className="rounded-2xl border border-[#B5D2BC] bg-[#EEF6F0] p-4 text-xs leading-relaxed text-[#1C120E]">
                    <div className="mb-1.5 flex items-center gap-1.5 font-bold uppercase tracking-wider text-[#1F5132]">
                      <Lightbulb className="h-3.5 w-3.5" />
                      <span>Impact &amp; Interview Takeaway</span>
                    </div>
                    <p className="font-medium text-[#1F5132]">
                      <FormattedText text={story.impact} />
                    </p>
                    <p className="mt-1.5 font-semibold text-[#1C120E]">
                      → <FormattedText text={story.interviewTakeaway} />
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {story.tags.map((t) => (
                      <span
                        key={t}
                        className="rounded-full border border-[#D4C0B2] bg-[#FAF4EE] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#3D2D25]"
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
                style={{ borderColor: "#D4C0B2" }}
              >
                <div
                  className="border-b border-[#D4C0B2] p-5"
                  style={{ backgroundColor: paper.softBg }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full border border-[#D4C0B2] bg-[#FFFFFF] px-3 py-1 font-mono text-[11px] font-bold text-[#1C120E] shadow-sm">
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
                          ? "border-[#241610] bg-[#241610] text-white"
                          : "border-[#D4C0B2] bg-[#FFFFFF] text-[#3D2D25] hover:text-[#1C120E]"
                      }`}
                    >
                      <Bookmark
                        className={`h-3 w-3 ${isPinned ? "fill-current" : ""}`}
                      />
                      <span>{isPinned ? "Pinned" : "Pin"}</span>
                    </button>
                  </div>
                  <h2 className="mt-3 font-display text-2xl font-bold leading-snug text-[#1C120E]">
                    <FormattedText text={paper.title} />
                  </h2>
                </div>

                <div className="space-y-3.5 p-5 sm:p-6">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#8F2420]">
                      Core Problem
                    </div>
                    <p className="mt-1 text-sm leading-relaxed text-[#1C120E]">
                      <FormattedText text={paper.coreProblem} />
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#D4C0B2] bg-[#FAF4EE] p-4">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#6D3E29]">
                      Key Breakthrough Idea
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#3D2D25]">
                      <FormattedText text={paper.breakthroughIdea} />
                    </p>
                  </div>

                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#664F43]">
                      Real Systems Built From This
                    </div>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {paper.realSystems.map((sys) => (
                        <span
                          key={sys}
                          className="rounded-full border border-[#D4C0B2] bg-[#FAF4EE] px-3 py-1 text-xs font-bold text-[#1C120E]"
                        >
                          {sys}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-2xl border border-[#B5D2BC] bg-[#EEF6F0] p-3.5 text-xs text-[#1C120E]">
                    <span className="font-bold text-[#1F5132]">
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
                    <span className="rounded-full border border-[#E5B3AE] bg-[#FCEEEB] px-3 py-0.5 text-[11px] font-bold text-[#8F2420]">
                      {pb.domain}
                    </span>
                    <span className="rounded-full border border-[#D4C0B2] bg-[#FAF4EE] px-2.5 py-0.5 text-[11px] font-bold text-[#1C120E]">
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
                        ? "border-[#241610] bg-[#241610] text-white"
                        : "border-[#D4C0B2] bg-[#FAF4EE] text-[#3D2D25] hover:bg-[#EDE2D8]"
                    }`}
                  >
                    <Bookmark
                      className={`h-3 w-3 ${isPinned ? "fill-current" : ""}`}
                    />
                    <span>{isPinned ? "Pinned" : "Pin"}</span>
                  </button>
                </div>

                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#8F2420]">
                    When You Hear This Problem
                  </div>
                  <h2 className="mt-1 font-display text-xl font-bold leading-snug text-[#1C120E]">
                    <FormattedText text={pb.problemPrompt} />
                  </h2>
                  <p className="mt-1.5 text-xs text-[#3D2D25]">
                    <strong className="text-[#1C120E]">Bottleneck: </strong>
                    <FormattedText text={pb.bottleneck} />
                  </p>
                </div>

                <div className="rounded-2xl border border-[#B5D2BC] bg-[#EEF6F0] p-4">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#1F5132]">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Deploy: {pb.solutionPattern}</span>
                  </div>
                  <ol className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#1C120E]">
                    {pb.howToBuild.map((step, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#B5D2BC] bg-white font-mono text-[10px] font-bold text-[#1F5132]">
                          {idx + 1}
                        </span>
                        <FormattedText text={step} />
                      </li>
                    ))}
                  </ol>
                </div>

                {pb.codeExample && <CodeSnippetBlock snippet={pb.codeExample} />}

                <div className="flex items-start gap-2.5 rounded-2xl border border-[#E2B59D] bg-[#FDF1EA] p-3.5 text-xs text-[#3D2D25]">
                  <Scale className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9A3D20]" />
                  <div>
                    <strong className="text-[#1C120E]">Trade-offs: </strong>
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
