/**
 * Original practice items for the three dMAT core subtests, built from a seed so a given
 * test always has the same questions. Every item is checked to have exactly one answer.
 */
import type { Frame, FigureToken, Question } from './types';

type Rng = () => number;

const mulberry32 = (seed: number): Rng => {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
const int = (r: Rng, lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));
const shuffle = <T,>(r: Rng, list: T[]): T[] => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = int(r, 0, i);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

// ── Figure sequences ────────────────────────────────────────
const SIZE = 4;
const SHOWN = 5;
const SHAPES: FigureToken['shape'][] = ['circle', 'square', 'triangle'];
type Step = [number, number];
const STEPS: Step[] = [[0, 1], [1, 0], [0, -1], [-1, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]];

const move = (cell: number, [dr, dc]: Step, times: number) => {
  const wrap = (n: number) => ((n % SIZE) + SIZE) % SIZE;
  return wrap(Math.floor(cell / SIZE) + dr * times) * SIZE + wrap((cell % SIZE) + dc * times);
};
const clashes = (f: Frame) => new Set(f.map((t) => t.cell)).size !== f.length;
const stepWords = ([dr, dc]: Step) =>
  [dr === 1 ? 'down' : dr === -1 ? 'up' : '', dc === 1 ? 'right' : dc === -1 ? 'left' : ''].filter(Boolean).join(' and ');

function figureItem(r: Rng, id: string, tokens: number): Question {
  for (;;) {
    const cells = shuffle(r, Array.from({ length: 16 }, (_, i) => i)).slice(0, tokens);
    const steps = shuffle(r, STEPS).slice(0, tokens);
    const frameAt = (n: number, use = steps): Frame =>
      cells.map((c, i) => ({
        shape: SHAPES[i],
        cell: n < SHOWN ? move(c, steps[i], n) : move(move(c, steps[i], SHOWN - 1), use[i], n - SHOWN + 1),
      }));
    const all = Array.from({ length: SHOWN + 2 }, (_, n) => frameAt(n));
    if (all.some(clashes)) continue;

    const right: [Frame, Frame] = [all[SHOWN], all[SHOWN + 1]];
    const seen = new Set([JSON.stringify(right)]);
    const wrong: [Frame, Frame][] = [];
    for (const [k, alt] of shuffle(r, cells.flatMap((_, k) => STEPS.map((s): [number, Step] => [k, s])))) {
      const use = steps.map((s, i) => (i === k ? alt : s));
      const pair: [Frame, Frame] = [frameAt(SHOWN, use), frameAt(SHOWN + 1, use)];
      const key = JSON.stringify(pair);
      if (seen.has(key) || pair.some(clashes)) continue;
      seen.add(key);
      wrong.push(pair);
      if (wrong.length === 3) break;
    }
    if (wrong.length < 3) continue;

    const optionFrames = shuffle(r, [right, ...wrong]);
    return {
      id,
      kind: 'figure',
      topic: 'Figure sequences',
      stem: 'Which pair of grids comes next in the sequence?',
      frames: all.slice(0, SHOWN),
      optionFrames,
      answer: String(optionFrames.indexOf(right)),
      explain: `${steps.map((s, i) => `The ${SHAPES[i]} moves one cell ${stepWords(s)}`).join('. ')}. A shape that leaves one edge comes back on the opposite edge.`,
    };
  }
}

// ── Mathematical equations ──────────────────────────────────
interface Equation {
  text: string;
  holds: (v: number[]) => boolean;
}

function makeEquation(r: Rng, letters: string[], v: number[]): Equation {
  const [i, j] = shuffle(r, letters.map((_, n) => n));
  const [x, y] = [letters[i], letters[j]];
  const p = int(r, 2, 4);
  switch (int(r, 0, 3)) {
    case 0:
      return { text: `${x} + ${y} = ${v[i] + v[j]}`, holds: (w) => w[i] + w[j] === v[i] + v[j] };
    case 1: {
      const [a, b] = v[i] >= v[j] ? [i, j] : [j, i];
      return { text: `${letters[a]} − ${letters[b]} = ${v[a] - v[b]}`, holds: (w) => w[a] - w[b] === v[a] - v[b] };
    }
    case 2:
      return { text: `${p} × ${x} + ${y} = ${p * v[i] + v[j]}`, holds: (w) => p * w[i] + w[j] === p * v[i] + v[j] };
    default:
      return { text: `${x} × ${y} = ${v[i] * v[j]}`, holds: (w) => w[i] * w[j] === v[i] * v[j] };
  }
}

/** Number of ways to fill the letters with whole numbers 1 to 20, counting no further than 2. */
export function countSolutions(equations: Equation[], letters: number): number {
  let found = 0;
  const w: number[] = [];
  const walk = (depth: number) => {
    if (found > 1) return;
    if (depth === letters) {
      if (equations.every((e) => e.holds(w))) found++;
      return;
    }
    for (let n = 1; n <= 20; n++) {
      w[depth] = n;
      walk(depth + 1);
    }
  };
  walk(0);
  return found;
}

function equationItem(r: Rng, id: string, count: number): Question {
  const letters = ['A', 'B', 'C'].slice(0, count);
  for (;;) {
    const v = letters.map(() => int(r, 1, 20));
    const equations = letters.map(() => makeEquation(r, letters, v));
    if (new Set(equations.map((e) => e.text)).size < count || countSolutions(equations, count) !== 1) continue;
    return {
      id,
      kind: 'letters',
      topic: 'Mathematical equations',
      stem: 'Each letter stands for a whole number from 1 to 20. Find the value of every letter.',
      equations: equations.map((e) => e.text),
      letters,
      answer: v.join('|'),
      explain: `${letters.map((l, i) => `${l} = ${v[i]}`).join(', ')}. These are the only whole numbers from 1 to 20 that satisfy every equation.`,
    };
  }
}

// ── Latin squares ───────────────────────────────────────────
const LETTERS = ['A', 'B', 'C', 'D', 'E'];

/** True when the grid can be completed with each letter once in every row and column. */
export function canComplete(grid: string[][]): boolean {
  for (let y = 0; y < 5; y++) {
    for (let x = 0; x < 5; x++) {
      if (grid[y][x]) continue;
      for (const l of LETTERS) {
        if (grid[y].includes(l) || grid.some((row) => row[x] === l)) continue;
        grid[y][x] = l;
        const ok = canComplete(grid);
        grid[y][x] = '';
        if (ok) return true;
      }
      return false;
    }
  }
  return true;
}

function latinItem(r: Rng, id: string, blanks: number): Question {
  const rows = shuffle(r, [0, 1, 2, 3, 4]);
  const cols = shuffle(r, [0, 1, 2, 3, 4]);
  const names = shuffle(r, LETTERS);
  const grid = rows.map((a) => cols.map((b) => names[(a + b) % 5]));
  const [ty, tx] = [int(r, 0, 4), int(r, 0, 4)];
  const answer = grid[ty][tx];
  grid[ty][tx] = '';

  const forced = () =>
    LETTERS.every((l) => {
      if (l === answer) return true;
      if (grid[ty].includes(l) || grid.some((row) => row[tx] === l)) return true;
      grid[ty][tx] = l;
      const possible = canComplete(grid);
      grid[ty][tx] = '';
      return !possible;
    });

  let removed = 0;
  for (const n of shuffle(r, Array.from({ length: 25 }, (_, i) => i))) {
    const [y, x] = [Math.floor(n / 5), n % 5];
    if (removed === blanks) break;
    if (!grid[y][x]) continue;
    const old = grid[y][x];
    grid[y][x] = '';
    if (forced()) removed++;
    else grid[y][x] = old;
  }
  grid[ty][tx] = '?';
  return {
    id,
    kind: 'single',
    topic: 'Latin squares',
    stem: 'Each letter from A to E appears once in every row and once in every column. Which letter replaces the question mark?',
    latin: grid,
    options: LETTERS,
    answer: String(LETTERS.indexOf(answer)),
    explain: `Only ${answer} fits. Every other letter either repeats in that row or column, or leaves another cell with no possible letter.`,
  };
}

const build = (count: number, make: (i: number) => Question) => Array.from({ length: count }, (_, i) => make(i));

export const figureSequences = (prefix: string, count: number, seed: number) => {
  const r = mulberry32(seed);
  return build(count, (i) => figureItem(r, `${prefix}-${i + 1}`, i < count / 2 ? 2 : 3));
};
export const mathEquations = (prefix: string, count: number, seed: number) => {
  const r = mulberry32(seed);
  return build(count, (i) => equationItem(r, `${prefix}-${i + 1}`, i < count / 2 ? 2 : 3));
};
export const latinSquares = (prefix: string, count: number, seed: number) => {
  const r = mulberry32(seed);
  return build(count, (i) => latinItem(r, `${prefix}-${i + 1}`, 10 + Math.round((i / count) * 6)));
};
