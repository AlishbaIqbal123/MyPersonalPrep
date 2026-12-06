"use client";

export interface McqAnswerRecord {
  chosen: number;
  correct: boolean;
}

export type McqSubjectProgress = Record<string, McqAnswerRecord>;
export type BoolMap = Record<string, boolean>;

export interface SavedPin {
  id: string;
  kind: "mcq" | "card" | "prompt" | "interview" | "solution";
  subjectOrRoleId: string;
  label: string;
  title: string;
  href: string;
  savedAt: number;
}

const KEYS = {
  mcq: (id: string) => `nsct.v2.mcq.${id}`,
  cards: (id: string) => `nsct.v2.cards.${id}`,
  prompts: (id: string) => `nsct.v2.prompts.${id}`,
  bookmarks: "nsct.v2.bookmarks",
  interviews: "nsct.v2.interviews",
  syllabus: "nsct.v2.syllabus",
};

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function readLS<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLS<T>(key: string, value: T): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function getMcqProgress(subjectId: string): McqSubjectProgress {
  return readLS<McqSubjectProgress>(KEYS.mcq(subjectId), {});
}

export function saveMcqAnswer(
  subjectId: string,
  qId: string,
  chosen: number,
  correct: boolean
): McqSubjectProgress {
  const prev = getMcqProgress(subjectId);
  const next = { ...prev, [qId]: { chosen, correct } };
  writeLS(KEYS.mcq(subjectId), next);
  return next;
}

export function resetMcqProgress(subjectId: string): McqSubjectProgress {
  writeLS(KEYS.mcq(subjectId), {});
  return {};
}

export function getCardMastery(subjectId: string): BoolMap {
  return readLS<BoolMap>(KEYS.cards(subjectId), {});
}

export function toggleCardMastery(subjectId: string, cardId: string): BoolMap {
  const prev = getCardMastery(subjectId);
  const next = { ...prev };
  if (next[cardId]) {
    delete next[cardId];
  } else {
    next[cardId] = true;
  }
  writeLS(KEYS.cards(subjectId), next);
  return next;
}

export function getPromptMastery(subjectId: string): BoolMap {
  return readLS<BoolMap>(KEYS.prompts(subjectId), {});
}

export function togglePromptMastery(subjectId: string, promptId: string): BoolMap {
  const prev = getPromptMastery(subjectId);
  const next = { ...prev };
  if (next[promptId]) {
    delete next[promptId];
  } else {
    next[promptId] = true;
  }
  writeLS(KEYS.prompts(subjectId), next);
  return next;
}

export function getSavedPins(): SavedPin[] {
  return readLS<SavedPin[]>(KEYS.bookmarks, []);
}

export function toggleSavedPin(pin: Omit<SavedPin, "savedAt">): SavedPin[] {
  const prev = getSavedPins();
  const exists = prev.some((p) => p.id === pin.id && p.kind === pin.kind);
  const next = exists
    ? prev.filter((p) => !(p.id === pin.id && p.kind === pin.kind))
    : [{ ...pin, savedAt: Date.now() }, ...prev];
  writeLS(KEYS.bookmarks, next);
  return next;
}

export function getInterviewPracticed(): BoolMap {
  return readLS<BoolMap>(KEYS.interviews, {});
}

export function toggleInterviewPracticed(qId: string): BoolMap {
  const prev = getInterviewPracticed();
  const next = { ...prev };
  if (next[qId]) {
    delete next[qId];
  } else {
    next[qId] = true;
  }
  writeLS(KEYS.interviews, next);
  return next;
}

export function getSyllabusChecklist(): BoolMap {
  return readLS<BoolMap>(KEYS.syllabus, {});
}

export function toggleSyllabusTopic(key: string): BoolMap {
  const prev = getSyllabusChecklist();
  const next = { ...prev };
  if (next[key]) {
    delete next[key];
  } else {
    next[key] = true;
  }
  writeLS(KEYS.syllabus, next);
  return next;
}

export function exportAllProgress(): string {
  if (!isBrowser()) return "{}";
  const dump: Record<string, unknown> = {};
  for (let i = 0; i < window.localStorage.length; i++) {
    const k = window.localStorage.key(i);
    if (k && k.startsWith("nsct.v2.")) {
      try {
        dump[k] = JSON.parse(window.localStorage.getItem(k) || "null");
      } catch {
        // skip
      }
    }
  }
  return JSON.stringify({ exportedAt: new Date().toISOString(), data: dump }, null, 2);
}

export function importAllProgress(jsonText: string): { ok: boolean; count: number } {
  if (!isBrowser()) return { ok: false, count: 0 };
  try {
    const parsed = JSON.parse(jsonText) as { data?: Record<string, unknown> };
    const entries = Object.entries(parsed.data || {});
    let count = 0;
    for (const [k, v] of entries) {
      if (k.startsWith("nsct.v2.")) {
        window.localStorage.setItem(k, JSON.stringify(v));
        count++;
      }
    }
    return { ok: true, count };
  } catch {
    return { ok: false, count: 0 };
  }
}
