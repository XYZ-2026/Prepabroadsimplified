import type { Question } from '../types';
import { arrange, mc } from './build';

/** Shared builders for the JLPT mocks. The right option always comes first in the source. */
type Line = { who: string; text: string };
export const said = (...turns: string[]): Line[] => turns.map((t) => ({ who: t.slice(0, t.indexOf(':')), text: t.slice(t.indexOf(':') + 1).trim() }));
export const ja = (slow: boolean, lines: Line[], first?: boolean) => ({ audio: { lang: 'ja-JP' as const, slow, lines, ...(first && { first }) } });

/** The four pieces are given in the right order. The star is on the third. */
export const star = (id: string, before: string, pieces: [string, string, string, string], after: string, explain: string): Question =>
  mc(id, 'Star question', `★に入るものはどれですか。\n\n${before} ＿＿ ＿＿ ＿★＿ ＿＿ ${after}`, [pieces[2], pieces[3], pieces[0], pieces[1]], `${before}${pieces.join('')}${after} ${explain}`);

/** The choices are read out and not printed, as in the real test. */
export function heard(id: string, topic: string, stem: string, slow: boolean, lines: Line[], replies: string[], explain: string, first?: boolean): Question {
  const { options, answer } = arrange(id, replies);
  return {
    id, kind: 'single', topic, stem, options: options.map((_, i) => String(i + 1)), answer, explain,
    ...ja(slow, [...lines, ...options.map((o, i) => ({ who: String(i + 1), text: `${i + 1}、${o}` }))], first),
  };
}
