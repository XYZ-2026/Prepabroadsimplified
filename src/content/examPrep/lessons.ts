import type { Exam, ExamId, SyllabusSection } from './types';
import { slugify, type Lesson, type LessonType } from './lessonTypes';
import type { StudyUnits } from './study/types';
import { GMAT_UNITS } from './study/gmat';
import { GRE_UNITS } from './study/gre';
import { DMAT_UNITS } from './study/dmat';
import { SAT_UNITS } from './study/sat';
import { ACT_UNITS } from './study/act';
import { IELTS_UNITS } from './study/ielts';
import { TOEFL_UNITS } from './study/toefl';
import { GERMAN_UNITS } from './study/german';
import { JAPANESE_UNITS } from './study/japanese';
import { VIDEOS } from './study/videos';

/**
 * Turns the study material into lessons. Import this on the server and pass the result down, so that
 * a page only carries its own section.
 *
 * To add a video: list it in study/videos.ts, then put its id in the sub-topic in study/<exam>.ts.
 */
export const STUDY: Partial<Record<ExamId, StudyUnits>> = {
  gmat: GMAT_UNITS, gre: GRE_UNITS, dmat: DMAT_UNITS, sat: SAT_UNITS, act: ACT_UNITS,
  ielts: IELTS_UNITS, toefl: TOEFL_UNITS, german: GERMAN_UNITS, japanese: JAPANESE_UNITS,
};

const EMPTY_TITLE: Record<LessonType, string> = { concept: 'The idea explained', practice: 'Worked questions', revision: 'Quick recap' };

export function lessonsFor(examId: ExamId, section: SyllabusSection): Lesson[] {
  return section.topics.flatMap((topic) =>
    topic.subtopics.flatMap((subtopic) => {
      const make = (type: LessonType, n: number, rest: Partial<Lesson>): Lesson => {
        const slug = `${slugify(subtopic)}-${type}${n ? `-${n + 1}` : ''}`;
        return { slug, key: `${examId}/${section.id}/${slug}`, type, title: EMPTY_TITLE[type], topic: topic.name, subtopic, ...rest };
      };
      const unit = STUDY[examId]?.[`${section.id}/${subtopic}`];
      if (!unit) return [make('concept', 0, {}), make('practice', 0, {}), make('revision', 0, {})];
      const videos = (type: LessonType, ids: string[] = []) =>
        ids.map((id, n) => make(type, n, { title: VIDEOS[id].title, video: { youtubeId: id, ...VIDEOS[id] } }));
      const { notes, trap, question } = unit;
      return [
        ...videos('concept', unit.concept),
        ...videos('practice', unit.practice),
        make('revision', 0, { title: 'Key points and a practice question', notes: { notes, trap, question } }),
      ];
    }),
  );
}

export type LessonKeys = Record<string, string[]>;

/** Lesson keys by section id, for progress rings. */
export const lessonKeys = (exam: Exam): LessonKeys =>
  Object.fromEntries(exam.sections.map((s) => [s.id, lessonsFor(exam.id, s).map((l) => l.key)]));
