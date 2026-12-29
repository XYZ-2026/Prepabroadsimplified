import type { MockSection, MockTest, Question } from '@/content/examPrep/types';

/** Pure rules for a mock test sitting. Times are epoch milliseconds, so a reload cannot stop the clock. */

export const MAX_INCIDENTS = 3;
const DIRECTIONS_MS = 60_000;

export type IncidentType = 'left-fullscreen' | 'left-window' | 'reloaded';
export type Phase = 'directions' | 'section' | 'review' | 'break' | 'done';
export type EndReason = 'finished' | 'ended-early' | 'incidents';

export interface Run {
  order: string[];
  pos: number;
  phase: Phase;
  index: number;
  deadline: number;
  enteredAt: number;
  answers: Record<string, string>;
  marked: Record<string, boolean>;
  spent: Record<string, number>;
  /** Times each recording was played. */
  heard?: Record<string, number>;
  /** Forward navigation: every question is answered and the section is being checked. */
  reviewing: boolean;
  /** Changes made on the review screen of the current section (forward navigation only). */
  edits: number;
  breakTaken: boolean;
  incidents: { type: IncidentType; at: number; section: string }[];
  startedAt: number;
  endedAt?: number;
  endReason?: EndReason;
}

export const sectionOf = (mock: MockTest, run: Run): MockSection =>
  mock.sections.find((s) => s.id === run.order[run.pos]) ?? mock.sections[0];

/** The phases where leaving the window counts. */
export const isLocked = (run: Run) => run.phase === 'directions' || run.phase === 'section' || run.phase === 'review';

export function startRun(order: string[], now: number): Run {
  return {
    order, pos: 0, phase: 'directions', index: 0, deadline: now + DIRECTIONS_MS, enteredAt: now,
    answers: {}, marked: {}, spent: {}, reviewing: false, edits: 0, breakTaken: false, incidents: [], startedAt: now,
  };
}

export const beginSection = (mock: MockTest, run: Run, now: number): Run => ({
  ...run, phase: 'section', index: 0, reviewing: false, edits: 0, enteredAt: now, deadline: now + sectionOf(mock, run).minutes * 60_000,
});

/** Adds the time on the open question to its total. */
function settle(mock: MockTest, run: Run, now: number): Run {
  if (run.phase !== 'section') return run;
  const q = sectionOf(mock, run).questions[run.index];
  const end = Math.min(now, run.deadline);
  return { ...run, enteredAt: now, spent: { ...run.spent, [q.id]: (run.spent[q.id] ?? 0) + Math.max(0, end - run.enteredAt) } };
}

export const openQuestion = (mock: MockTest, run: Run, index: number, now: number): Run => ({
  ...settle(mock, run, now), phase: 'section', index, enteredAt: now,
});

export const openReview = (mock: MockTest, run: Run, now: number): Run => ({ ...settle(mock, run, now), phase: 'review', reviewing: true });

const directions = (run: Run, now: number): Run => ({ ...run, phase: 'directions', deadline: now + DIRECTIONS_MS });

export function endSection(mock: MockTest, run: Run, now: number): Run {
  const next = settle(mock, run, now);
  if (run.pos === run.order.length - 1) return endRun(mock, next, 'finished', now);
  const moved = { ...next, pos: run.pos + 1, index: 0 };
  const rest = mock.break;
  if (rest && !rest.optional && rest.after.includes(moved.pos)) return startBreak(mock, moved, now);
  return directions(moved, now);
}

export const canTakeBreak = (mock: MockTest, run: Run) =>
  run.phase === 'directions' && !!mock.break?.optional && !run.breakTaken && mock.break.after.includes(run.pos);

export const startBreak = (mock: MockTest, run: Run, now: number): Run => ({
  ...run, phase: 'break', breakTaken: true, deadline: now + (mock.break?.minutes ?? 0) * 60_000,
});

export const endBreak = (run: Run, now: number): Run => directions(run, now);

export function endRun(mock: MockTest, run: Run, endReason: EndReason, now: number): Run {
  return { ...settle(mock, run, now), phase: 'done', endedAt: now, endReason };
}

/** Moves on when the clock runs out. */
export function tick(mock: MockTest, run: Run, now: number): Run {
  if (run.phase === 'done' || now < run.deadline) return run;
  if (run.phase === 'directions') return beginSection(mock, run, now);
  if (run.phase === 'break') return endBreak(run, now);
  return endSection(mock, run, now);
}

export function addIncident(mock: MockTest, run: Run, type: IncidentType, now: number): Run {
  if (!isLocked(run)) return run;
  const next = { ...run, incidents: [...run.incidents, { type, at: now, section: sectionOf(mock, run).name }] };
  return next.incidents.length >= MAX_INCIDENTS ? endRun(mock, next, 'incidents', now) : next;
}

/** How many values a "|" answer needs. */
const slots = (q: Question) =>
  q.kind === 'letters' ? q.letters.length : q.kind === 'parts' || q.kind === 'set' ? q.parts.length : q.kind === 'figure' ? 2 : q.kind === 'gaps' ? gapAnswers(q.lines).length : 0;

/** The accepted spellings for each gap in a text. */
export const gapAnswers = (lines: string[]) => lines.flatMap((l) => [...l.matchAll(/\[([^\]]+)\]/g)].map((m) => m[1].split('/')));

/** Essays and spoken answers are not marked. */
export const isMarked = (q: Question) => q.kind !== 'essay' && q.kind !== 'speak';
const isSet = (q: Question) => q.kind === 'set' || q.kind === 'gaps';
/** How many exam questions a screen holds. */
export const sizeOf = (q: Question) => (isSet(q) ? slots(q) : 1);
export const sizeOfAll = (questions: Question[]) => questions.reduce((n, q) => n + sizeOf(q), 0);
/** The number of the first exam question on a screen. */
export const firstNumber = (s: MockSection, index: number) => sizeOfAll(s.questions.slice(0, index)) + 1;
export const answeredCount = (q: Question, value: string | undefined) =>
  isSet(q) ? (value ?? '').split('|').filter((v) => v.trim()).length : Number(isAnswered(q, value));

const plain = (s: string) => s.toLowerCase().replace(/[‘’]/g, "'").replace(/[£$,.]/g, '').replace(/[-\s]+/g, ' ').trim();
/** Which parts of a set are right. */
export function rightParts(q: Question, value: string | undefined): boolean[] {
  const given = (value ?? '').split('|');
  if (q.kind === 'gaps') return gapAnswers(q.lines).map((ok, i) => ok.some((a) => plain(a) === plain(given[i] ?? '')));
  return q.answer.split('|').map((a, i) => a === given[i]);
}
export const pointsFor = (q: Question, value: string | undefined) =>
  isSet(q) ? rightParts(q, value).filter(Boolean).length : Number(isCorrect(q, value));

/** Reads "2.5" or "5/2". */
const toNumber = (s: string) => {
  const [top, bottom] = s.split('/');
  return bottom === undefined ? Number(top) : bottom ? Number(top) / Number(bottom) : NaN;
};
/** An endless decimal may be cut off or rounded, with at least three places. */
const sameNumber = (value: string, answer: string) =>
  toNumber(value) === toNumber(answer) || (answer.includes('/') && /\.\d{3,}$/.test(value) && Math.abs(toNumber(value) - toNumber(answer)) < 10 ** -value.split('.')[1].length);

/** True once a question has a complete answer. */
export function isAnswered(q: Question, value: string | undefined): boolean {
  if (!value) return false;
  if (q.kind === 'multi') return q.pick ? value.split(',').length === q.pick : true;
  if (q.kind === 'order') return value.split(',').length === q.answer.split(',').length;
  if (slots(q)) return value.split('|').length === slots(q) && value.split('|').every((v) => v.trim());
  return value.trim() !== '';
}

export function isCorrect(q: Question, value: string | undefined): boolean {
  if (!isMarked(q) || !isAnswered(q, value)) return false;
  if (q.kind === 'numeric') return sameNumber(value!, q.answer);
  if (isSet(q)) return rightParts(q, value).every(Boolean);
  if (q.kind === 'order') {
    const words = (order: string) => order.split(',').map((i) => q.pieces[Number(i)]).join(' ');
    return words(value!) === words(q.answer);
  }
  if (q.kind === 'letters') return value!.split('|').map(Number).join('|') === q.answer;
  return value === q.answer;
}

export const markedQuestions = (s: MockSection) => s.questions.filter(isMarked);

export function scoreRun(mock: MockTest, run: Run) {
  const sections = run.order.map((id) => {
    const section = mock.sections.find((s) => s.id === id)!;
    const scored = markedQuestions(section);
    return {
      section,
      total: sizeOfAll(scored),
      correct: scored.reduce((n, q) => n + pointsFor(q, run.answers[q.id]), 0),
      spent: section.questions.reduce((n, q) => n + (run.spent[q.id] ?? 0), 0),
    };
  });
  return {
    sections,
    total: sections.reduce((n, s) => n + s.total, 0),
    correct: sections.reduce((n, s) => n + s.correct, 0),
  };
}
