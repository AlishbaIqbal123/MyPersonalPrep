"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Award,
  BookOpenCheck,
  Check,
  Download,
  FileText,
  Upload,
} from "lucide-react";
import type { SyllabusData } from "@/types/nsct";
import {
  exportAllProgress,
  getSyllabusChecklist,
  importAllProgress,
  toggleSyllabusTopic,
  type BoolMap,
} from "@/lib/storage";

export function SyllabusTracker({ syllabus }: { syllabus: SyllabusData }) {
  const [checked, setChecked] = useState<BoolMap>({});
  const [importMsg, setImportMsg] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setChecked(getSyllabusChecklist());
  }, []);

  const totalTopics = useMemo(
    () => syllabus.competencies.reduce((acc, c) => acc + c.topics.length, 0),
    [syllabus]
  );

  const completedCount = useMemo(
    () => Object.keys(checked).length,
    [checked]
  );

  const handleExport = () => {
    const json = exportAllProgress();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nsct-studio-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = importAllProgress(text);
    if (res.ok) {
      setChecked(getSyllabusChecklist());
      setImportMsg(`Imported ${res.count} progress collections cleanly.`);
    } else {
      setImportMsg("Invalid backup JSON file.");
    }
    e.target.value = "";
  };

  return (
    <div className="space-y-8">
      {/* Circular Overview */}
      <section className="pin-card p-6 sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E0D0C5] bg-[#F3EAE4] px-3.5 py-1 text-xs font-semibold text-[#7D6456]">
              <FileText className="h-3.5 w-3.5" />
              <span>
                {syllabus.circular.reference} · {syllabus.circular.date}
              </span>
            </div>
            <h1 className="font-display text-3xl font-semibold text-[#3B2820] sm:text-4xl">
              Official{" "}
              <span className="italic text-[#7A4E3A]">HEC NSCT</span> Syllabus
              &amp; Weightage
            </h1>
            <p className="text-sm leading-relaxed text-[#785E52]">
              {syllabus.circular.title}. Administered as a Computer-Based Test
              by <strong>{syllabus.circular.testingBody}</strong> (
              {syllabus.circular.cadence}) for {syllabus.circular.eligibility}.
              Participation is <strong>{syllabus.circular.fee}</strong>.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#7A4E3A] px-4 py-2.5 text-xs font-semibold text-[#FFFDFB] hover:bg-[#603B2A]"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export Progress JSON</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#F4EAE1] px-4 py-2.5 text-xs font-semibold text-[#3B2820] hover:bg-[#EADBC9]"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Restore Backup</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleImport}
              className="hidden"
            />
          </div>
        </div>

        {importMsg && (
          <p className="mt-3 text-xs font-semibold text-[#647D64]">
            {importMsg}
          </p>
        )}

        {/* Weightage Distribution Bar */}
        <div className="mt-6 space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-[#785E52]">
            <span>Official Annexure-A 100% Weightage Distribution</span>
            <span className="text-[#647D64]">
              {completedCount} / {totalTopics} subtopics checked off
            </span>
          </div>
          <div className="flex h-4 w-full overflow-hidden rounded-full bg-[#F4EAE1]">
            {syllabus.competencies.map((c) => (
              <div
                key={c.subjectId}
                title={`${c.name}: ${c.weightage}%`}
                style={{
                  width: `${c.weightage}%`,
                  backgroundColor: c.accent,
                }}
                className="h-full border-r border-white/50 last:border-r-0"
              />
            ))}
          </div>
        </div>

        {/* Benefits + Part B Prompt Guide */}
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-[#CEDBC8] bg-[#EEF3EB]/70 p-4">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#647D64]">
              <Award className="h-4 w-4" />
              <span>Official Qualifying Benefits</span>
            </div>
            <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-[#785E52]">
              {syllabus.circular.benefits.map((b, i) => (
                <li key={i} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#647D64]" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-[#E2B59D] bg-[#FDF1EA] p-4">
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#9A3D20]">
              <span className="inline-flex items-center gap-1.5">
                <BookOpenCheck className="h-4 w-4" />
                {syllabus.circular.partB.title}
              </span>
              <span className="font-mono">
                {syllabus.circular.partB.duration} ·{" "}
                {syllabus.circular.partB.wordTarget}
              </span>
            </div>
            <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-[#3D2D25]">
              {syllabus.circular.partB.tips.map((t, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span
                    className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#9A3D20]"
                    aria-hidden="true"
                  />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 10 Competency Areas Checklist */}
      <div className="grid gap-5 lg:grid-cols-2">
        {syllabus.competencies.map((comp) => {
          const areaDone = comp.topics.filter(
            (_, idx) => checked[`${comp.subjectId}:${idx}`]
          ).length;

          return (
            <section key={comp.subjectId} className="pin-card overflow-hidden">
              <div
                className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EADBD0] px-5 py-4"
                style={{ backgroundColor: comp.softBg }}
              >
                <div>
                  <span
                    className="font-mono text-xs font-bold"
                    style={{ color: comp.accent }}
                  >
                    {comp.weightage}% Exam Weight · {areaDone}/
                    {comp.topics.length} done
                  </span>
                  <h2 className="font-display text-xl font-semibold text-[#3B2820]">
                    {comp.name}
                  </h2>
                </div>
                <Link
                  href={`/subjects/${comp.subjectId}`}
                  className="inline-flex items-center gap-1 rounded-full bg-[#FFFDFB] px-3.5 py-1.5 text-xs font-semibold text-[#3B2820] shadow-sm hover:bg-[#7A4E3A] hover:text-[#FFFDFB]"
                >
                  <span>Practice</span>
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>

              <div className="grid gap-1.5 p-4 sm:grid-cols-2">
                {comp.topics.map((topic, idx) => {
                  const key = `${comp.subjectId}:${idx}`;
                  const isChecked = Boolean(checked[key]);
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setChecked(toggleSyllabusTopic(key))}
                      className={`flex items-start gap-2 rounded-xl px-2.5 py-2 text-left text-xs transition-colors ${
                        isChecked
                          ? "border border-[#B5D2BC] bg-[#EEF6F0] font-semibold text-[#1F5132]"
                          : "border border-transparent bg-[#FAF6F2] text-[#3D2D25] hover:bg-[#EDE2D8]"
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                          isChecked
                            ? "border-[#1F5132] bg-[#1F5132] text-white"
                            : "border-[#B59580] bg-[#FFFFFF]"
                        }`}
                      >
                        {isChecked && <Check className="h-2.5 w-2.5" />}
                      </span>
                      <span>{topic}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
