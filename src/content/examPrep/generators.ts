/**
 * Original practice items for the three dMAT core subtests, built from a seed so a given
 * test always has the same questions. The rules and formats follow the official preparation booklet,
 * and every item is checked to have exactly one answer.
 */
import type { FigureColour, FigureShape, FigureToken, Frame, Question } from './types';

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

/** Items run from low to high difficulty, as in the booklet. */
type Level = 0 | 1 | 2;
const levelAt = (i: number, count: number): Level => (i < count * 0.3 ? 0 : i < count * 0.65 ? 1 : 2);
const pickOne = <T,>(r: Rng, list: T[]): T => list[int(r, 0, list.length - 1)];

// ── Figure sequences ────────────────────────────────────────
const SHOWN = 4;
const TOTAL = SHOWN + 2;
const ROUND: FigureShape[] = ['circle', 'square', 'diamond', 'hexagon'];
const TURNING: FigureShape[] = ['triangle', 'arrow', 'flag'];
const COLOURS: FigureColour[] = ['blue', 'black', 'orange', 'green', 'yellow', 'white'];
const BORDER = [0, 1, 2, 3, 7, 11, 15, 14, 13, 12, 8, 4];

interface Rule {
  cells: number[];
  words: string;
  hard?: boolean;
}

/** Every way a figure may move: bouncing on a line, around the border, or around a block of four. */
const RULES: Rule[] = (() => {
  const out: Rule[] = [];
  const add = (path: number[], words: string, hard = false) => out.push({ cells: path, words, hard });
  const bounce = (line: number[], words: string) => {
    const loop = [...line, ...line.slice(1, -1).reverse()];
    for (let s = 0; s < loop.length; s++) add(Array.from({ length: TOTAL }, (_, n) => loop[(s + n) % loop.length]), words);
  };
  for (let k = 0; k < 4; k++) {
    bounce([0, 1, 2, 3].map((c) => k * 4 + c), `moves one cell at a time along row ${k + 1} and bounces off the sides`);
    bounce([0, 1, 2, 3].map((c) => c * 4 + k), `moves one cell at a time along column ${k + 1} and bounces off the top and bottom`);
  }
  for (const line of [[1, 4], [2, 5, 8], [3, 6, 9, 12], [7, 10, 13], [11, 14], [2, 7], [1, 6, 11], [0, 5, 10, 15], [4, 9, 14], [8, 13]]) {
    if (line.length > 2) bounce(line, 'moves one cell at a time along a diagonal, bounces at the end and returns the same way');
  }
  for (const [dir, way] of [[1, 'clockwise'], [-1, 'anticlockwise']] as const) {
    for (let s = 0; s < 12; s++) {
      const at = (n: number) => BORDER[(((s + dir * n) % 12) + 12) % 12];
      for (const step of [1, 2, 3]) add(Array.from({ length: TOTAL }, (_, n) => at(n * step)), `moves ${way} along the border, ${step} ${step === 1 ? 'cell' : 'cells'} at a time`);
      add(Array.from({ length: TOTAL }, (_, n) => at((n * (n + 1)) / 2)), `moves ${way} along the border by 1 cell, then 2, then 3, and so on`, true);
    }
    for (const top of [0, 1, 2, 4, 5, 6, 8, 9, 10]) {
      const block = [top, top + 1, top + 5, top + 4];
      for (let s = 0; s < 4; s++) add(Array.from({ length: TOTAL }, (_, n) => block[(((s + dir * n) % 4) + 4) % 4]), `moves one cell at a time ${way} around a block of four cells`);
    }
  }
  return out;
})();

/** True when no other rule fits the four visible grids and then goes somewhere else. */
const settled = (rule: Rule) =>
  RULES.every((o) => o.cells.slice(0, SHOWN).some((c, n) => c !== rule.cells[n]) || (o.cells[4] === rule.cells[4] && o.cells[5] === rule.cells[5]));
const CLEAR_RULES = RULES.filter(settled);

function figureItem(r: Rng, id: string, level: Level): Question {
  const amount = [1, int(r, 2, 3), int(r, 3, 4)][level];
  for (;;) {
    const turning = level === 0 ? 0 : level === 1 ? 1 : 2;
    const shapes = [...shuffle(r, TURNING).slice(0, turning), ...shuffle(r, ROUND).slice(0, amount - turning)];
    const base = shuffle(r, COLOURS);
    const parts = shapes.map((shape, i) => {
      const rule = pickOne(r, CLEAR_RULES.filter((x) => (level === 2 ? true : !x.hard)));
      const turn = i < turning ? { start: int(r, 0, 3), by: pickOne(r, [1, -1]), grow: level === 2 && i === 0 && r() < 0.5 } : undefined;
      // One figure changes colour at medium level and up.
      const cycle = level > 0 && i === amount - 1 ? shuffle(r, COLOURS).slice(0, level === 2 ? 3 : 2) : [base[i]];
      return { shape, rule, turn, cycle };
    });
    if (level === 2 && !parts.some((p) => p.rule.hard || p.turn?.grow)) continue;
    const frames: Frame[] = Array.from({ length: TOTAL }, (_, n) =>
      parts.map(({ shape, rule, turn, cycle }): FigureToken => ({
        shape,
        cell: rule.cells[n],
        colour: cycle[n % cycle.length],
        ...(turn && { turn: (((turn.start + turn.by * (turn.grow ? (n * (n + 1)) / 2 : n)) % 4) + 4) % 4 }),
      })),
    );
    if (frames.some((f) => new Set(f.map((t) => t.cell)).size < f.length)) continue;

    /** Two wrong grids, each with one figure in the wrong place, turned wrongly or in the wrong colour. */
    const wrongs = (right: Frame): Frame[] => {
      const free = Array.from({ length: 16 }, (_, c) => c).filter((c) => !right.some((t) => t.cell === c));
      const near = (t: FigureToken) => free.filter((c) => Math.abs((c % 4) - (t.cell % 4)) <= 1 && Math.abs(Math.floor(c / 4) - Math.floor(t.cell / 4)) <= 1);
      const all = right.flatMap((t, i) => {
        const swap = (change: Partial<FigureToken>) => right.map((x, k) => (k === i ? { ...x, ...change } : x));
        return [
          ...shuffle(r, near(t)).slice(0, 2).map((cell) => swap({ cell })),
          ...(t.turn === undefined ? [] : [swap({ turn: (t.turn + 2) % 4 }), swap({ turn: (t.turn + 1) % 4 })]),
          ...parts[i].cycle.filter((c) => c !== t.colour).map((colour) => swap({ colour })),
        ];
      });
      return shuffle(r, all).slice(0, 2);
    };
    const choices = [frames[4], frames[5]].map((right) => shuffle(r, [right, ...wrongs(right)])) as [Frame[], Frame[]];
    if (choices.some((c) => c.length < 3)) continue;
    const answer = `${choices[0].indexOf(frames[4])}|${choices[1].indexOf(frames[5])}`;
    return {
      id,
      kind: 'figure',
      topic: 'Figure sequences',
      stem: 'Which grids come fifth and sixth in the sequence?',
      frames: frames.slice(0, SHOWN),
      choices,
      answer,
      explain: parts
        .map(({ shape, rule, turn, cycle }) => {
          const more = [
            turn && (turn.grow ? `It turns ${turn.by === 1 ? 'right' : 'left'} by one quarter turn, then two, then three, and so on` : `It makes a quarter turn to the ${turn.by === 1 ? 'right' : 'left'} each time`),
            cycle.length > 1 && `Its colour runs ${cycle.join(', ')}, then starts again`,
          ].filter(Boolean);
          return [`The ${shape} ${rule.words}`, ...more].join('. ') + '.';
        })
        .join('\n'),
    };
  }
}

// ── Mathematical equations ──────────────────────────────────
/** A letter written as k × base + m, with the equation that says so. */
interface Link {
  letter: string;
  k: number;
  m: number;
  text: string;
}

const inRange = (n: number) => Number.isInteger(n) && n >= 1 && n <= 20;
const linear = (k: number, x: string, m: number) => {
  const term = `${Math.abs(k) === 1 ? '' : Math.abs(k)}${x}`;
  if (k < 0) return m > 0 ? `${m} − ${term}` : `−${term}${m ? ` − ${-m}` : ''}`;
  return `${term}${m > 0 ? ` + ${m}` : m < 0 ? ` − ${-m}` : ''}`;
};

function link(r: Rng, letter: string, base: string, x: number): Link | null {
  const p = int(r, 2, 5);
  const q = int(r, 1, 15);
  const [k, m, text] = pickOne<[number, number, string]>(r, [
    [p, 0, pickOne(r, [`${p} × ${base} = ${letter}`, `${letter} ÷ ${p} = ${base}`])],
    [1, q, pickOne(r, [`${base} + ${q} = ${letter}`, `${letter} − ${q} = ${base}`])],
    [1, -q, pickOne(r, [`${base} − ${q} = ${letter}`, `${letter} + ${q} = ${base}`])],
    [-1, q + 5, pickOne(r, [`${q + 5} − ${base} = ${letter}`, `${letter} + ${base} = ${q + 5}`])],
    [p, -q, `${p} × ${base} − ${q} = ${letter}`],
  ]);
  return inRange(k * x + m) ? { letter, k, m, text } : null;
}

function equationItem(r: Rng, id: string, level: Level): Question {
  const letters = ['A', 'B', 'C', 'D'].slice(0, level + 2);
  for (;;) {
    const [base, ...rest] = shuffle(r, letters);
    const x = int(r, 1, 20);
    const links = rest.map((l) => link(r, l, base, x));
    if (links.some((l) => !l)) continue;
    const known = links as Link[];
    // The last equation ties the letters together. At medium level one letter can stay out of it.
    const used = level === 1 && r() < 0.5 ? known.slice(0, 1) : known;
    const terms = shuffle(r, [{ letter: base, k: 1, m: 0 }, ...used]).map((t) => ({ ...t, sign: 1, times: level && r() < 0.3 ? 2 : 1 }));
    terms.forEach((t, i) => { if (i && r() < 0.45) t.sign = -1; });
    const k = terms.reduce((n, t) => n + t.sign * t.times * t.k, 0);
    const m = terms.reduce((n, t) => n + t.sign * t.times * t.m, 0);
    const total = k * x + m;
    if (Math.abs(k) < 2 || total < 0 || total > 80) continue;
    const joint = `${terms.map((t, i) => `${i ? (t.sign === 1 ? ' + ' : ' − ') : ''}${t.times === 2 ? '2 × ' : ''}${t.letter}`).join('')} = ${total}`;
    const value: Record<string, number> = { [base]: x };
    known.forEach((l) => { value[l.letter] = l.k * x + l.m; });
    if (level > 0 && new Set(Object.values(value)).size < letters.length) continue;
    return {
      id,
      kind: 'letters',
      topic: 'Mathematical equations',
      stem: 'Each letter stands for a whole number from 1 to 20. Find the value of every letter.',
      equations: shuffle(r, [joint, ...known.map((l) => l.text)]),
      letters,
      answer: letters.map((l) => value[l]).join('|'),
      explain: [
        `Write the other letters through ${base}: ${known.map((l) => `${l.letter} = ${linear(l.k, base, l.m)}`).join(', ')}.`,
        `Put ${used.length === 1 ? 'that' : 'them'} into ${joint}. This gives ${linear(k, base, m)} = ${total}, so ${base} = ${x}.`,
        `Then ${known.map((l) => `${l.letter} = ${value[l.letter]}`).join(', ')}.`,
      ].join('\n'),
    };
  }
}

// ── Latin squares ───────────────────────────────────────────
const LETTERS = ['A', 'B', 'C', 'D', 'E'];
interface Move {
  y: number;
  x: number;
  letter: string;
  why: string;
}

const fits = (g: string[][], y: number, x: number, l: string) => !g[y][x] && !g[y].includes(l) && !g.some((row) => row[x] === l);

/** Every cell that one look at its row and column settles. */
function forcedMoves(g: string[][]): Move[] {
  const out = new Map<number, Move>();
  const put = (y: number, x: number, letter: string, why: string) => { if (!out.has(y * 5 + x)) out.set(y * 5 + x, { y, x, letter, why }); };
  for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) {
    const can = LETTERS.filter((l) => fits(g, y, x, l));
    if (can.length === 1) put(y, x, can[0], 'every other letter is already in its row or column');
  }
  for (const l of LETTERS) for (let n = 0; n < 5; n++) {
    const inRow = [0, 1, 2, 3, 4].filter((x) => fits(g, n, x, l));
    if (inRow.length === 1) put(n, inRow[0], l, `it is the only place left for ${l} in row ${n + 1}`);
    const inCol = [0, 1, 2, 3, 4].filter((y) => fits(g, y, n, l));
    if (inCol.length === 1) put(inCol[0], n, l, `it is the only place left for ${l} in column ${n + 1}`);
  }
  return [...out.values()];
}

/** The steps that lead to the target cell, or null when single looks are not enough. */
function solveFor(given: string[][], ty: number, tx: number): Move[] | null {
  const g = given.map((row) => [...row]);
  const steps: Move[] = [];
  for (;;) {
    const moves = forcedMoves(g);
    const hit = moves.find((m) => m.y === ty && m.x === tx);
    if (hit) return [...steps, hit];
    if (!moves.length) return null;
    for (const m of moves) { g[m.y][m.x] = m.letter; steps.push(m); }
  }
}

/** Drops every step the target does not need. */
function shortest(given: string[][], steps: Move[]): Move[] {
  const works = (list: Move[]) => {
    const g = given.map((row) => [...row]);
    return list.every((m) => {
      const ok = forcedMoves(g).some((f) => f.y === m.y && f.x === m.x && f.letter === m.letter);
      g[m.y][m.x] = m.letter;
      return ok;
    });
  };
  let kept = steps;
  for (let i = kept.length - 2; i >= 0; i--) {
    const less = kept.filter((_, n) => n !== i);
    if (works(less)) kept = less;
  }
  // Give the reason that holds at each point of the shorter path.
  const g = given.map((row) => [...row]);
  return kept.map((m) => {
    const now = forcedMoves(g).find((f) => f.y === m.y && f.x === m.x)!;
    g[m.y][m.x] = m.letter;
    return now;
  });
}

function latinItem(r: Rng, id: string, level: Level): Question {
  const [low, high] = [[1, 1], [2, 3], [4, 7]][level];
  for (;;) {
    const rows = shuffle(r, [0, 1, 2, 3, 4]);
    const cols = shuffle(r, [0, 1, 2, 3, 4]);
    const names = shuffle(r, LETTERS);
    const grid = rows.map((a) => cols.map((b) => names[(a + b) % 5]));
    const [ty, tx] = [int(r, 0, 4), int(r, 0, 4)];
    const answer = grid[ty][tx];
    grid[ty][tx] = '';
    let left = 24;
    let path: Move[] = [];
    for (const n of shuffle(r, Array.from({ length: 25 }, (_, i) => i))) {
      const [y, x] = [Math.floor(n / 5), n % 5];
      if (!grid[y][x] || left <= 9) continue;
      const old = grid[y][x];
      grid[y][x] = '';
      const steps = solveFor(grid, ty, tx);
      const found = steps && shortest(grid, steps);
      if (found && found.length <= high) { left--; path = found; } else grid[y][x] = old;
    }
    if (path.length < low || left > 14) continue;
    const shown = grid.map((row) => [...row]);
    shown[ty][tx] = '?';
    return {
      id,
      kind: 'single',
      topic: 'Latin squares',
      stem: 'Each letter from A to E appears once in every row and once in every column. Which letter replaces the question mark?',
      latin: shown,
      options: LETTERS,
      answer: String(LETTERS.indexOf(answer)),
      explain: path
        .map((m, i) => `${i === path.length - 1 ? 'The question mark' : `Row ${m.y + 1}, column ${m.x + 1}`} is ${m.letter}: ${m.why}.`)
        .join('\n'),
    };
  }
}

const series = (make: (r: Rng, id: string, level: Level) => Question) => (prefix: string, count: number, seed: number) => {
  const r = mulberry32(seed);
  return Array.from({ length: count }, (_, i) => make(r, `${prefix}-${i + 1}`, levelAt(i, count)));
};
export const figureSequences = series(figureItem);
export const mathEquations = series(equationItem);
export const latinSquares = series(latinItem);
