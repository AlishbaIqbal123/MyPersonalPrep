export type SubjectType = "mcq" | "hybrid_cards" | "hybrid_open" | "hybrid_all";

export interface CodeSnippet {
  language: string;
  title?: string;
  code: string;
}

export interface McqQuestion {
  id: string;
  n: number;
  topic: string;
  q: string;
  code?: CodeSnippet;
  options: [string, string, string, string] | string[];
  answer: number;
  explanation: string;
  codeExample?: CodeSnippet;
}

export interface FlashcardItem {
  id: string;
  topic: string;
  prompt: string;
  answer: string;
  note?: string;
}

export interface OpenPromptItem {
  id: string;
  topic: string;
  q: string;
  answer: string;
  keyPoints: string[];
}

export interface SubjectManifest {
  id: string;
  name: string;
  short: string;
  phase: 1 | 2 | 3;
  weightage: number;
  accent: string;
  softBg: string;
  borderTint: string;
  icon: string;
  type: SubjectType;
  desc: string;
  mcqCount: number;
  cardCount: number;
  promptCount: number;
  totalCount: number;
}

export interface SubjectBundle extends SubjectManifest {
  questions: McqQuestion[];
  cards: FlashcardItem[];
  prompts: OpenPromptItem[];
}

export interface SyllabusCompetency {
  subjectId: string;
  name: string;
  weightage: number;
  accent: string;
  softBg: string;
  topics: string[];
}

export interface SyllabusData {
  circular: {
    title: string;
    reference: string;
    date: string;
    signatory: string;
    partners: string[];
    testingBody: string;
    cadence: string;
    eligibility: string;
    fee: string;
    benefits: string[];
    partB: {
      title: string;
      duration: string;
      wordTarget: string;
      tips: string[];
    };
  };
  competencies: SyllabusCompetency[];
}

export type InterviewCategory =
  | "Technical"
  | "System Design"
  | "Coding & Scenario"
  | "Behavioral";

export type InterviewDifficulty = "Basic" | "Junior" | "Mid-Level" | "Senior";

export interface CompanyStory {
  id: string;
  company: string;
  title: string;
  domain: string;
  accent: string;
  softBg: string;
  borderTint: string;
  problem: string;
  whyNaiveFailed: string;
  solutionSteps: string[];
  impact: string;
  interviewTakeaway: string;
  tags: string[];
}

export interface ResearchPaperCard {
  id: string;
  title: string;
  authorsYear: string;
  accent: string;
  softBg: string;
  borderTint: string;
  coreProblem: string;
  breakthroughIdea: string;
  realSystems: string[];
  interviewSoundbite: string;
  tags: string[];
}

export interface ProblemPlaybook {
  id: string;
  domain: string;
  level: "Basic" | "Intermediate" | "Interview Pro";
  problemPrompt: string;
  bottleneck: string;
  solutionPattern: string;
  howToBuild: string[];
  tradeoffs: string;
  codeExample?: CodeSnippet;
  tags: string[];
}

export interface SolutionsData {
  companyStories: CompanyStory[];
  researchPapers: ResearchPaperCard[];
  problemPlaybooks: ProblemPlaybook[];
}

export interface InterviewRole {
  id: string;
  title: string;
  shortTitle: string;
  tagline: string;
  accent: string;
  softBg: string;
  borderTint: string;
  icon: string;
  count: number;
}

export interface InterviewQuestion {
  id: string;
  roleId: string;
  category: InterviewCategory;
  difficulty: InterviewDifficulty;
  topic: string;
  question: string;
  promptCode?: CodeSnippet;
  answer: string;
  codeExample?: CodeSnippet;
  keyPoints: string[];
  followUp: string;
  tags: string[];
}

export interface InterviewsData {
  roles: InterviewRole[];
  questions: InterviewQuestion[];
}

export interface MockPoolItem extends McqQuestion {
  subjectId: string;
  subjectShort: string;
  subjectAccent: string;
}
