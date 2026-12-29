import type { Question } from '../types';

type Source = Partial<Pick<Question, 'passage' | 'table' | 'plot' | 'bars' | 'more' | 'audio' | 'tabs'>>;

const value = (o: string) => {
  const [top, bottom] = o.replace(/[$,%]/g, '').replace('−', '-').split('/').map(Number);
  return bottom === undefined ? top : top / bottom;
};

/** The right option comes first in the source. Numbers are shown in order of size, and other options get a fixed place that depends on the question id. */
export function arrange(id: string, options: string[]): { options: string[]; answer: string } {
  const [right, ...rest] = options;
  let list: string[];
  const kanji = (o: string) => '一二三四五六七八九'.indexOf(o[0]);
  if (options.every((o) => /^[一二三四五六七八九]つ$/.test(o))) list = [...options].sort((a, b) => kanji(a) - kanji(b));
  else if (options.every((o) => Number.isFinite(value(o)))) list = [...options].sort((a, b) => value(a) - value(b));
  else {
    const seed = [...id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);
    list = [...rest];
    list.splice((seed ^ (seed >>> 5)) % options.length, 0, right);
    const rank = (o: string) => (/^No change/.test(o) ? 0 : /^(Yes|Richtig$)/.test(o) ? 1 : /^(No,|Falsch$)/.test(o) ? 3 : 2);
    list.sort((a, b) => rank(a) - rank(b));
  }
  return { options: list, answer: String(list.indexOf(right)) };
}

/** Multiple choice. `options` starts with the right answer. */
export const mc = (id: string, topic: string, stem: string, options: string[], explain: string, source: Source = {}): Question =>
  ({ id, kind: 'single', topic, stem, ...arrange(id, options), explain, ...source });

export const typed = (id: string, topic: string, stem: string, answer: string, explain: string, source: Source = {}): Question =>
  ({ id, kind: 'numeric', topic, stem, answer, explain, ...source });

/** Several multiple-choice questions on one screen. The right option comes first in each. */
export function set(id: string, topic: string, stem: string, parts: [label: string, options: string[]][], explain: string, source: Source = {}): Question {
  const placed = parts.map(([label, options], i) => ({ label, ...arrange(`${id}-${i}`, options) }));
  return { id, kind: 'set', topic, stem, parts: placed.map(({ label, options }) => ({ label, options })), answer: placed.map((p) => p.answer).join('|'), explain, ...source };
}

/** Each statement is matched to one option of a shared list, given by its number. */
export const match = (id: string, topic: string, stem: string, options: string[], pairs: [label: string, option: number][], explain: string, source: Source = {}, select = true): Question =>
  ({ id, kind: 'set', topic, stem, select, parts: pairs.map(([label]) => ({ label, options })), answer: pairs.map(([, o]) => o).join('|'), explain, ...source });

/** Gaps are written "[answer/other spelling]". */
export const gaps = (id: string, topic: string, stem: string, lines: string[], explain: string, source: Source = {}, letters = false): Question =>
  ({ id, kind: 'gaps', topic, stem, lines, letters, answer: lines.flatMap((l) => [...l.matchAll(/\[([^\]]+)\]/g)].map((m) => m[1].split('/')[0])).join('|'), explain, ...source });
