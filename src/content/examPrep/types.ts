/** Shared types for the exam prep kit and the mock test window. */

export type ExamId = 'gmat' | 'gre' | 'dmat' | 'sat' | 'act' | 'ielts' | 'toefl' | 'german' | 'japanese';

export interface SyllabusTopic {
  name: string;
  subtopics: string[];
}

export interface SyllabusSection {
  id: string;
  name: string;
  /** Official length, e.g. "21 questions, 45 minutes". */
  length: string;
  topics: SyllabusTopic[];
  /** Free material from the exam's own makers. */
  official?: { label: string; url: string }[];
}

/** One block of the real exam day, in order. Drives the to-scale timeline. */
export interface PatternBlock {
  name: string;
  minutes: number;
  questions?: number;
  isBreak?: boolean;
}

export interface Exam {
  id: ExamId;
  name: string;
  fullName: string;
  usedFor: string;
  intro: string;
  totalTime: string;
  score: string;
  calculator: string;
  moving: string;
  pattern: PatternBlock[];
  patternNote?: string;
  sections: SyllabusSection[];
  officialUrl: string;
}

export interface FigureToken {
  shape: 'circle' | 'square' | 'triangle';
  /** Cell index 0 to 15 in a 4 x 4 grid. */
  cell: number;
}
export type Frame = FigureToken[];

/** A listening script, read aloud by the browser. */
export interface Recording {
  lang: 'en-GB' | 'en-US' | 'de-DE' | 'ja-JP';
  lines: { who: string; text: string }[];
  /** Times it can be played. Once if left out. */
  plays?: number;
  slow?: boolean;
}

interface QuestionBase {
  id: string;
  topic: string;
  stem: string;
  audio?: Recording;
  passage?: string[];
  table?: { caption: string; head: string[]; rows: string[][] };
  bars?: { caption: string; items: { label: string; value: number }[] };
  explain: string;
}

export type Question = QuestionBase &
  (
    | { kind: 'single'; options: string[]; answer: string; latin?: string[][] }
    /** Every correct option must be chosen, and nothing else. `pick` is set when the count is fixed. */
    | { kind: 'multi'; options: string[]; answer: string; pick?: number }
    | { kind: 'numeric'; answer: string }
    /** A value for each letter, joined with "|". */
    | { kind: 'letters'; equations: string[]; letters: string[]; answer: string }
    | { kind: 'figure'; frames: Frame[]; optionFrames: [Frame, Frame][]; answer: string }
    | { kind: 'essay'; answer: '' }
  );

export interface MockSection {
  id: string;
  name: string;
  minutes: number;
  directions: string;
  calculator: boolean;
  /** Questions follow one another with no way back. */
  oneWay?: boolean;
  questions: Question[];
}

export interface MockTest {
  id: string;
  examId: ExamId;
  name: string;
  summary: string;
  /**
   * free: move anywhere in the section.
   * forward: answer before moving on, then review at the end with a limited number of changes.
   */
  navigation: 'free' | 'forward';
  editLimit?: number;
  chooseOrder?: boolean;
  /** `after` counts finished sections. An optional break can be taken once. */
  break?: { minutes: number; after: number[]; optional: boolean };
  sections: MockSection[];
}
