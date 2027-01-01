import type { SalaryFormState } from '../data/salaryTables';

export type Formation = 'sg' | 'policja' | 'both';
export type SingleFormation = 'sg' | 'policja';
export type TargetPlan = '2027-03-08' | '2027-06-28';
export type Gender = 'M' | 'K';
export type AgeGroup = 'under30' | 'over31';
export type ThemeMode = 'light' | 'dark';
export type SgUnitId = 'nwosg' | 'mosg' | 'posg';

export type NavTab =
  | 'dashboard'
  | 'knowledge'
  | 'fitness'
  | 'guides'
  | 'studies'
  | 'salary'
  | 'sop'
  | 'timeline'
  | 'calendar'
  | 'settings';

export interface CandidateProfile {
  name: string;
  age: number;
  gender: Gender;
  ageGroup: AgeGroup;
  activeFormation: Formation;
  targetPlan: TargetPlan;
  primarySgUnit: SgUnitId;
  backupSgUnits: SgUnitId[];
  policeUnit: string;
  theme: ThemeMode;
  accent?: 'sg'|'pol'|'sop';
}

export type QuestionCategory =
  | 'sg_prawo'
  | 'sg_formacja'
  | 'sg_aktualia'
  | 'pol_ustawa'
  | 'pol_prawo'
  | 'pol_prd'
  | 'wspolne_ustroj';

export interface QuizQuestion {
  id: string;
  formation: 'sg' | 'policja' | 'both';
  category: QuestionCategory;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  source?: string;
  isCustom?: boolean;
}

export interface QuizAttempt {
  id: string;
  date: string; // ISO
  formation: SingleFormation;
  mode: 'exam' | 'practice' | 'review';
  score: number;
  total: number;
  durationSec: number;
  passed: boolean | null; // SG has threshold >=6/10, Policja has no pass threshold
  wrongQuestionIds: string[];
  categoryBreakdown: Record<string, { correct: number; total: number }>;
}

export interface FlashcardStatus {
  known: boolean;
  reviews: number;
  lastReviewed: string;
  needsReview: boolean;
  intervalDays?: number;
  nextReviewDate?: string;
  ease?: number;
}

export interface RankingProfile {
  sg: {
    knowledgeScore: number;
    education: 'srednie' | 'wyzsze_inne' | 'wyzsze_kierunkowe';
    foreignLang: 'none' | 'b1' | 'b2_plus';
    drivingLicense: 'none' | 'b' | 'c_d' | 'a_b';
    rescueOrFirstAid: boolean;
    instructorOrSport: boolean;
    militaryOrWot: boolean;
    interviewEstimate: number;
  };
  pol: {
    knowledgeScore: number;
    education: 'srednie' | 'wyzsze_inne' | 'wyzsze_kierunkowe' | 'wyzsze_rat_prawo';
    drivingLicense: 'none' | 'a' | 'c' | 'd';
    rescueOrFirstAid: boolean;
    instructorOrSport: boolean;
    martialArtsOrShoot: boolean;
  };
}

export type SgTrialId =
  | 'pompki'
  | 'koperta'
  | 'skok'
  | 'skretosklony'
  | 'sklon'
  | 'bieg';

export type PolicjaTrialId =
  | 'pilka'
  | 'brzuszki'
  | 'koperta_pol'
  | 'wahadlowy';

/** 0 = poniżej normy, 1 = poziom dst (3), 2 = poziom db (4), 3 = poziom bdb (5) */
export type FlexibilityLevel = 0 | 1 | 2 | 3;

export interface SgTrialInputs {
  pompki: number | '';
  koperta: number | ''; // sekundy
  skok: number | ''; // cm
  skretosklony: number | '';
  sklon: FlexibilityLevel;
  bieg: number | ''; // sekundy (np. 255 = 4:15)
}

export interface PolicjaTrialInputs {
  pilka: number | ''; // metry
  brzuszki: number | ''; // powtórzenia w 30s
  koperta_pol: number | ''; // sekundy
  wahadlowy: number | ''; // odcinki 10m w 90s
}

export interface SgScoreBreakdown {
  trials: Record<SgTrialId, { grade: 0 | 3 | 4 | 5; valueLabel: string }>;
  totalGrades: number;
  maxGrades: 30;
  passed: boolean;
  recruitmentPoints: 0 | 1 | 2 | 3 | 4 | 5 | 6;
}

export interface PolicjaScoreBreakdown {
  trials: Record<PolicjaTrialId, { points: number; passed: boolean; valueLabel: string }>;
  totalPoints: number;
  maxPoints: 60;
  passed: boolean;
  failedTrialIds: PolicjaTrialId[];
}

export interface FitnessLogEntry {
  id: string;
  date: string; // YYYY-MM-DD
  formation: SingleFormation;
  sgInputs?: SgTrialInputs;
  sgTotal?: number;
  sgRecruitmentPoints?: number;
  polInputs?: PolicjaTrialInputs;
  polTotal?: number;
  polPassed?: boolean;
  notes?: string;
}

export type DocStatus = 'todo' | 'in_progress' | 'done';

export interface DocumentItem {
  id: string;
  formation: 'sg' | 'policja' | 'both';
  title: string;
  detail: string;
  group: 'zlozenie' | 'wglad' | 'punktowane' | 'test_tsf';
  required: boolean;
  status: DocStatus;
  note: string;
  dueDate?: string;
  isCustom?: boolean;
}

export type EventCategory =
  | 'dokumenty'
  | 'wiedza'
  | 'sprawnosc'
  | 'formalnosci'
  | 'rekrutacja';

export interface MilestoneItem {
  id: string;
  plan: TargetPlan | 'policja' | 'both';
  formation: 'sg' | 'policja' | 'both';
  date: string; // YYYY-MM-DD
  title: string;
  description: string;
  category: EventCategory;
  priority: 'high' | 'medium' | 'low';
  done: boolean;
  phase: string;
}

export interface CalendarEvent {
  id: string;
  date: string; // YYYY-MM-DD
  time?: string; // HH:MM
  durationMin?: number;
  title: string;
  description?: string;
  category: EventCategory;
  formation: 'sg' | 'policja' | 'both';
  done: boolean;
  milestoneId?: string;
}

export interface AppState {
  schemaVersion: number;
  profile: CandidateProfile;
  sgInputs: SgTrialInputs;
  polInputs: PolicjaTrialInputs;
  fitnessLogs: FitnessLogEntry[];
  measurements?: {date:string;kg:number;cm:number}[];
  customQuestions: QuizQuestion[];
  quizAttempts: QuizAttempt[];
  flashcards: Record<string, FlashcardStatus>;
  documents: DocumentItem[];
  milestones: MilestoneItem[];
  calendarEvents: CalendarEvent[];
  interviewNotes: Record<string, string>;
  personalNotes: string;
  studyLog?: Record<string, number>;
  rankingProfile?: RankingProfile;
  medicalCertDate?: string;
  aboChecked?: Record<string, boolean>;
  examBagChecked?: Record<string, boolean>;
  interviewRatings?: Record<string, 'confident' | 'practice'>;
  studiesChecked?: Record<string, boolean>;
  salaryForm?: SalaryFormState;
  sop?: import('../lib/sop').SopState;
}
