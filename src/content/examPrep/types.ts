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

export type FigureShape = 'circle' | 'square' | 'diamond' | 'hexagon' | 'triangle' | 'arrow' | 'flag';
export type FigureColour = 'blue' | 'black' | 'orange' | 'green' | 'yellow' | 'white';
export interface FigureToken {
  shape: FigureShape;
  /** Cell index 0 to 15 in a 4 x 4 grid. */
  cell: number;
  colour: FigureColour;
  /** Quarter turns to the right. Left out for shapes that look the same when turned. */
  turn?: number;
}
export type Frame = FigureToken[];

/** A listening script, read aloud by the browser. */
export interface Recording {
  lang: 'en-GB' | 'en-US' | 'de-DE' | 'ja-JP';
  lines: { who: string; text: string }[];
  /** Times it can be played. Once if left out. */
  plays?: number;
  slow?: boolean;
  /** The questions stay hidden until it has been played, as in TOEFL listening. */
  first?: boolean;
}

export interface DataTable {
  caption: string;
  head: string[];
  rows: string[][];
  /** Lets the student sort by any column, as in GMAT table analysis. */
  sortable?: boolean;
}

/** A line graph or a scatterplot. `labels` name whole-number x values 0, 1, 2 and so on. */
export interface Plot {
  caption: string;
  x: string;
  y: string;
  labels?: string[];
  xTicks?: number[];
  yTicks: number[];
  scatter?: boolean;
  series: { name: string; points: [number, number][] }[];
}

/** In `passage` and `stem`, ⟦double brackets⟧ underline a piece of text. */
interface QuestionBase {
  id: string;
  topic: string;
  stem: string;
  audio?: Recording;
  passage?: string[];
  table?: DataTable;
  plot?: Plot;
  /** Further tables, shown after the chart. */
  more?: DataTable[];
  /** Sources on separate tabs, as in GMAT multi-source reasoning. */
  tabs?: { name: string; passage?: string[]; table?: DataTable }[];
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
    /** The next two grids are chosen separately. The answer joins both choices with "|". */
    | { kind: 'figure'; frames: Frame[]; choices: [Frame[], Frame[]]; answer: string }
    /** Several choices that are marked together, joined with "|". `grid` shows them as columns that share one list of options. */
    | { kind: 'parts'; parts: { label: string; options: string[] }[]; grid?: boolean; answer: string }
    /** A set of questions on one screen, each with its own mark. `select` shows one shared list of options and a menu for each question. */
    | { kind: 'set'; parts: { label: string; options: string[] }[]; select?: boolean; answer: string }
    /** Typed answers inside a text, one mark each. A gap is written "[answer/other spelling]". `letters` means the start of each word is given. */
    | { kind: 'gaps'; lines: string[]; letters?: boolean; answer: string }
    /** Pieces to put in order. The answer lists piece numbers, and some pieces may be left over. */
    | { kind: 'order'; pieces: string[]; end: string; answer: string }
    /** A spoken answer, recorded in the browser and not marked. */
    | { kind: 'speak'; seconds: number; prepare?: number; answer: '' }
    | { kind: 'essay'; answer: '' }
  );

export interface MockSection {
  id: string;
  name: string;
  minutes: number;
  directions: string;
  /** `true` is the basic on-screen calculator. */
  calculator: boolean | 'graphing';
  /** Questions follow one another with no way back. */
  oneWay?: boolean;
  /** The student can leave it out before starting. */
  optional?: boolean;
  questions: Question[];
}

export interface MockTest {
  id: string;
  examId: ExamId;
  name: string;
  summary: string;
  /** Open to everyone. Every other mock comes with the full kit. */
  free?: boolean;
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
