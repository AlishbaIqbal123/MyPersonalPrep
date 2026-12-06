import fs from "fs";
import path from "path";
import type {
  InterviewsData,
  MockPoolItem,
  SolutionsData,
  SubjectBundle,
  SubjectManifest,
  SyllabusData,
} from "@/types/nsct";

const DATA_ROOT = path.join(process.cwd(), "src", "data");

function readJson<T>(...segments: string[]): T {
  const filePath = path.join(DATA_ROOT, ...segments);
  const raw = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(raw) as T;
}

export function getManifest(): SubjectManifest[] {
  return readJson<SubjectManifest[]>("subjects", "manifest.json");
}

export function getSubjectById(id: string): SubjectBundle | null {
  const manifest = getManifest();
  if (!manifest.some((s) => s.id === id)) {
    return null;
  }
  return readJson<SubjectBundle>("subjects", `${id}.json`);
}

export function getSyllabus(): SyllabusData {
  return readJson<SyllabusData>("syllabus.json");
}

export function getInterviews(): InterviewsData {
  return readJson<InterviewsData>("interviews.json");
}

export function getSolutions(): SolutionsData {
  return readJson<SolutionsData>("solutions.json");
}

export function getAllMockPools(): {
  manifest: SubjectManifest[];
  pools: Record<string, MockPoolItem[]>;
} {
  const manifest = getManifest();
  const pools: Record<string, MockPoolItem[]> = {};
  for (const subj of manifest) {
    const bundle = readJson<SubjectBundle>("subjects", `${subj.id}.json`);
    pools[subj.id] = bundle.questions.map((q) => ({
      ...q,
      subjectId: subj.id,
      subjectShort: subj.short,
      subjectAccent: subj.accent,
    }));
  }
  return { manifest, pools };
}
