/** Study material for one sub-topic. The videos are YouTube ids listed in videos.ts. */
export interface StudyUnit {
  concept: string[];
  practice?: string[];
  /** Key points, in the order a student needs them. */
  notes: string[];
  /** The mistake that costs the most marks here. */
  trap: string;
  question: { stem: string; options: string[]; answer: number; explain: string };
}

/** Keyed by "section/Sub-topic name", using the names in exams.ts. */
export type StudyUnits = Record<string, StudyUnit>;

export const unit = (concept: string[], practice: string[], notes: string[], trap: string, stem: string, options: string[], answer: number, explain: string): StudyUnit => ({
  concept, practice, notes, trap, question: { stem, options, answer, explain },
});
