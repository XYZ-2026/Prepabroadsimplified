import type { MockSection } from '@/content/examPrep/types';
import { isMarked, sizeOfAll } from '@/lib/mock-engine';

/** 13.5 -> "13 min 30 s" */
export function formatMinutes(minutes: number): string {
  const s = Math.round(minutes * 60);
  return s % 60 ? `${Math.floor(s / 60)} min ${s % 60} s` : `${s / 60} min`;
}

export function formatClock(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export const questionCount = (s: MockSection) => {
  const n = sizeOfAll(s.questions);
  const what = s.questions.every((q) => !isMarked(q)) ? 'task' : 'question';
  return `${n} ${what}${n === 1 ? '' : 's'}`;
};

/** 135 -> "2 h 15 min" */
export function formatHours(minutes: number): string {
  const m = Math.round(minutes);
  return [m >= 60 && `${Math.floor(m / 60)} h`, m % 60 && `${m % 60} min`].filter(Boolean).join(' ');
}
