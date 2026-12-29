import { lessonsFor } from './lessons';
import { mockSummaries } from './mocks';
import { FREE_SHARE, LOCK_VIDEOS } from './pricing';
import type { Lesson } from './lessonTypes';
import type { Exam, ExamId } from './types';

/** Server only: this counts the real study material. Who each kit suits, and what a student works on. */
export const KIT_ABOUT: Record<ExamId, { who: string; work: string[] }> = {
  gmat: {
    who: 'For graduates applying to MBA and business master’s programmes, including people returning to maths after a gap.',
    work: ['Arithmetic, algebra and word problems without a calculator', 'Critical reasoning and reading comprehension', 'The five Data Insights question types, from data sufficiency to multi-source reasoning', 'Pacing three 45-minute sections, and using your three answer changes well'],
  },
  gre: {
    who: 'For applicants to master’s, PhD and MBA programmes that accept the GRE.',
    work: ['The “Analyze an Issue” essay, from plan to final check', 'Text completion, sentence equivalence and reading', 'Arithmetic, algebra, geometry and data analysis', 'Quantitative comparison, and how the second section depends on the first'],
  },
  dmat: {
    who: 'For graduates applying to master’s programmes in Germany who have been asked for the dMAT.',
    work: ['Figure sequences: finding the rule quickly', 'Mathematical equations with letters for numbers', 'Latin squares, step by step', 'Academic texts, tables and basic methods for the second module'],
  },
  sat: {
    who: 'For school students applying to undergraduate programmes in the US and other countries that accept the SAT.',
    work: ['Reading short texts for ideas, evidence and structure', 'The grammar and punctuation rules the test uses', 'Algebra, advanced math, data and geometry', 'The on-screen graphing calculator and the two-module format'],
  },
  act: {
    who: 'For school students applying to undergraduate programmes that accept the ACT.',
    work: ['English: punctuation, sentence structure and style', 'Math from fractions and algebra to trigonometry', 'Reading four passages against the clock', 'The optional science and writing tests'],
  },
  ielts: {
    who: 'For students who need an Academic IELTS band score for a university or a visa.',
    work: ['Listening for details, maps and academic talks', 'Reading question types, including True, False, Not Given', 'Task 1 reports and Task 2 essays', 'All three parts of the speaking test'],
  },
  toefl: {
    who: 'For students applying to universities that accept the TOEFL iBT, in the format used since January 2026.',
    work: ['Complete the Words, daily-life texts and academic passages', 'Short replies, conversations and talks', 'Building sentences, emails and academic discussion posts', 'Listen and repeat, and the interview'],
  },
  german: {
    who: 'For beginners and for learners who need a German certificate for study, work or a visa.',
    work: ['First words, and the grammar for A1, A2, B1 and B2', 'Reading, listening, writing and speaking tasks at each level', 'What each Goethe exam part asks you to do', 'The four TestDaF sections for university entry'],
  },
  japanese: {
    who: 'For beginners and for learners working towards the JLPT for study or a job in Japan.',
    work: ['Hiragana, katakana and the first kanji', 'Grammar from N5 to N2', 'Kanji, vocabulary and reading for the higher levels', 'Listening, and putting sentences in order'],
  },
};

/** The free part: whole sub-topics, taken from each topic in turn, until a quarter of the lessons are open. */
export function openLessons(lessons: Lesson[]): Set<string> {
  const groups = Map.groupBy(lessons, (l) => `${l.topic}/${l.subtopic}`);
  const seen = new Map<string, number>();
  const ranked = [...groups.values()].map((items) => {
    const rank = seen.get(items[0].topic) ?? 0;
    seen.set(items[0].topic, rank + 1);
    return { rank, items };
  });
  const order = ranked.sort((a, b) => a.rank - b.rank).flatMap((g) => g.items);
  const open = new Set(order.slice(0, Math.floor(lessons.length * FREE_SHARE)).map((l) => l.key));
  if (!LOCK_VIDEOS) for (const l of lessons) if (l.video) open.add(l.key);
  return open;
}

const HIDDEN_TITLE = { concept: 'The idea explained', practice: 'Worked questions', revision: 'Key points and a practice question' };

/** Takes the title, teacher, video and notes out of locked lessons, so they never reach the browser. */
export function lockLessons(lessons: Lesson[]): Lesson[] {
  const open = openLessons(lessons);
  return lessons.map((l) => {
    if (open.has(l.key)) return l;
    const { slug, key, type, topic, subtopic } = l;
    return { slug, key, type, topic, subtopic, title: HIDDEN_TITLE[type], locked: { length: l.video?.duration ?? 'Notes' } };
  });
}

const seconds = (duration: string) => duration.split(':').reduce((n, part) => n * 60 + Number(part), 0);

export function kitFacts(exam: Exam) {
  const bySection = exam.sections.map((s) => lessonsFor(exam.id, s));
  const lessons = bySection.flat();
  const mocks = mockSummaries(exam.id);
  const videos = lessons.filter((l) => l.video);
  const openKeys = new Set(bySection.flatMap((s) => [...openLessons(s)]));
  return {
    lessons: lessons.length,
    openLessons: openKeys.size,
    videos: videos.length,
    hours: Math.round(videos.reduce((n, l) => n + seconds(l.video!.duration), 0) / 3600),
    notes: lessons.filter((l) => l.notes).length,
    openNotes: lessons.filter((l) => l.notes && openKeys.has(l.key)).length,
    freeMocks: mocks.filter((m) => m.free),
    paidMocks: mocks.filter((m) => !m.free),
  };
}
