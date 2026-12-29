'use client';

import { useState } from 'react';
import type { DataTable, FigureColour, FigureShape, Frame, Plot, Question } from '@/content/examPrep/types';
import { gapAnswers, rightParts } from '@/lib/mock-engine';
import { Transcript } from './Recording';
import Speaking from './Speaking';

const FILL: Record<FigureColour, string> = { blue: '#1258DE', black: '#171822', orange: '#E07A1F', green: '#1E8E4E', yellow: '#F5CF3D', white: '#FFFFFF' };
/** Outlines around the point 0, 0. */
const PATH: Record<Exclude<FigureShape, 'circle'>, string> = {
  square: 'M-6-6H6V6H-6Z',
  diamond: 'M0-7.5L7.5 0L0 7.5L-7.5 0Z',
  hexagon: 'M-3.8-6.5H3.8L7.5 0L3.8 6.5H-3.8L-7.5 0Z',
  triangle: 'M0-7L6.5 6H-6.5Z',
  arrow: 'M0-7.5L7 0H3V7H-3V0H-7Z',
  flag: 'M-4-7.5H-1.5L6.5-3L-1.5 1.5V7.5H-4Z',
};
const POINTS = ['up', 'right', 'down', 'left'];

function Grid({ frame, label }: { frame: Frame; label: string }) {
  const words = frame.map((t) => `${t.colour} ${t.shape}${t.turn === undefined ? '' : ` pointing ${POINTS[t.turn]}`} in row ${Math.floor(t.cell / 4) + 1}, column ${(t.cell % 4) + 1}`);
  return (
    <svg className="mt-grid" viewBox="0 0 84 84" role="img" aria-label={`${label}: ${words.join('; ')}`}>
      <rect x="2" y="2" width="80" height="80" fill="#fff" stroke="#5B6275" strokeWidth="1.5" />
      {[1, 2, 3].map((n) => (
        <path key={n} d={`M${2 + n * 20} 2V82M2 ${2 + n * 20}H82`} stroke="#B9C2D6" />
      ))}
      {frame.map((t) => {
        const look = { fill: FILL[t.colour], stroke: '#171822', strokeWidth: 1.2, transform: `translate(${12 + (t.cell % 4) * 20} ${12 + Math.floor(t.cell / 4) * 20}) rotate(${(t.turn ?? 0) * 90})` };
        return t.shape === 'circle' ? <circle key={t.shape} r="6.5" {...look} /> : <path key={t.shape} d={PATH[t.shape]} {...look} />;
      })}
    </svg>
  );
}

/** Text between ⟦ and ⟧ is underlined. */
const rich = (text: string) => text.split(/[⟦⟧]/).map((s, i) => (i % 2 ? <u key={i}>{s}</u> : s));

const number = (cell: string) => Number(cell.replace(/[^\d.−-]/g, '').replace('−', '-'));

function Table({ table }: { table: DataTable }) {
  const [by, setBy] = useState(0);
  const rows = by ? [...table.rows].sort((a, b) => number(a[by]) - number(b[by])) : table.rows;
  return (
    <div className="mt-table">
      {table.sortable && (
        <label className="mt-sort">
          Sort by
          <select value={by} onChange={(e) => setBy(Number(e.target.value))}>
            {table.head.map((h, i) => <option key={h} value={i}>{h}</option>)}
          </select>
        </label>
      )}
      <table>
        <caption>{table.caption}</caption>
        <thead>
          <tr>{table.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[0]}>{row.map((c, i) => (i ? <td key={i}>{c}</td> : <th key={i} scope="row">{c}</th>))}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const LINES = [{ stroke: '#1258DE' }, { stroke: '#C2570C', strokeDasharray: '7 5' }, { stroke: '#1E8E4E', strokeDasharray: '2 5' }];

function Chart({ plot }: { plot: Plot }) {
  const xs = plot.labels ? plot.labels.map((_, i) => i) : plot.xTicks ?? [];
  const [x0, x1] = plot.labels ? [-0.3, xs.length - 0.7] : [xs[0], xs[xs.length - 1]];
  const [y0, y1] = [plot.yTicks[0], plot.yTicks[plot.yTicks.length - 1]];
  const px = (n: number) => 52 + ((n - x0) / (x1 - x0)) * 414;
  const py = (n: number) => 250 - ((n - y0) / (y1 - y0)) * 236;
  const words = plot.series.map((s) => `${s.name}: ${s.points.map(([x, y]) => `${plot.labels?.[x] ?? x}, ${y}`).join('; ')}`).join('. ');
  return (
    <figure className="mt-plot">
      <figcaption>{plot.caption}</figcaption>
      {plot.series.length > 1 && (
        <ul>
          {plot.series.map((s, i) => (
            <li key={s.name}><svg width="34" height="10" aria-hidden="true"><path d="M0 5H34" strokeWidth="3" {...LINES[i]} /></svg>{s.name}</li>
          ))}
        </ul>
      )}
      <svg viewBox="0 0 480 304" role="img" aria-label={`${plot.x} against ${plot.y}. ${words}`}>
        {plot.yTicks.map((t) => (
          <g key={t}><path d={`M52 ${py(t)}H466`} stroke="#D5DBE8" /><text x="44" y={py(t) + 5} textAnchor="end">{t.toLocaleString('en-US')}</text></g>
        ))}
        {xs.map((t, i) => (
          <g key={t}>{!plot.labels && <path d={`M${px(t)} 14V250`} stroke="#D5DBE8" />}<text x={px(t)} y="270" textAnchor="middle">{plot.labels?.[i] ?? t}</text></g>
        ))}
        <path d="M52 14V250H466" fill="none" stroke="#5B6275" />
        <text x="259" y="296" textAnchor="middle">{plot.x}</text>
        {plot.series.map((s, i) => (
          <g key={s.name}>
            {!plot.scatter && <path d={`M${s.points.map(([x, y]) => `${px(x)} ${py(y)}`).join('L')}`} fill="none" strokeWidth="2.5" {...LINES[i]} />}
            {(plot.scatter || plot.labels) && s.points.map(([x, y]) => <circle key={`${x}-${y}`} cx={px(x)} cy={py(y)} r="4.5" fill={LINES[i].stroke} />)}
          </g>
        ))}
      </svg>
      <p>Vertical axis: {plot.y}</p>
    </figure>
  );
}

function Tabs({ tabs }: { tabs: NonNullable<Question['tabs']> }) {
  const [open, setOpen] = useState(0);
  return (
    <>
      <div className="mt-tabs" role="group" aria-label="Sources">
        {tabs.map((t, i) => <button key={t.name} type="button" aria-pressed={i === open} onClick={() => setOpen(i)}>{t.name}</button>)}
      </div>
      {tabs[open].passage?.map((p) => <p key={p.slice(0, 40)}>{p}</p>)}
      {tabs[open].table && <Table table={tabs[open].table} />}
    </>
  );
}

/** Text, table or chart that a question refers to. */
export function Source({ q, transcript }: { q: Question; transcript?: boolean }) {
  const max = q.bars ? Math.max(...q.bars.items.map((b) => b.value)) : 1;
  return (
    <>
      {transcript && q.audio && q.kind !== 'speak' && <Transcript audio={q.audio} />}
      {q.passage?.map((p, i) => <p key={i}>{rich(p)}</p>)}
      {q.tabs && <Tabs tabs={q.tabs} />}
      {q.table && <Table table={q.table} />}
      {q.plot && <Chart plot={q.plot} />}
      {q.more?.map((t) => <Table key={t.caption} table={t} />)}
      {q.bars && (
        <figure className="mt-bars">
          <figcaption>{q.bars.caption}</figcaption>
          <div>
            {q.bars.items.map((b) => (
              <div key={b.label}>
                <span>{b.value}</span>
                <i style={{ height: `${(b.value / max) * 200}px` }} />
                <span>{b.label}</span>
              </div>
            ))}
          </div>
        </figure>
      )}
    </>
  );
}

export const hasSource = (q: Question) => !!((q.audio && q.kind !== 'speak') || q.passage || q.table || q.bars || q.plot || q.tabs);

function Gaps({ lines, letters, slots, right, first, locked, onSlot }: { lines: string[]; letters?: boolean; slots: string[]; right?: boolean[]; first: number; locked: boolean; onSlot: (p: number, v: string) => void }) {
  const answers = gapAnswers(lines);
  // How many gaps come before each line.
  const before = lines.map((_, i) => gapAnswers(lines.slice(0, i)).length);
  return (
    <div className="mt-gaps" data-letters={letters || undefined}>
      {lines.map((line, y) => (
        <p key={y} data-head={line.startsWith('#') || undefined}>
          {line.replace(/^#/, '').split(/\[[^\]]+\]/).map((text, i, all) => {
            const p = before[y] + i;
            const state = right && (right[p] ? 'right' : 'wrong');
            return (
              <span key={i}>
                {letters && i < all.length - 1 ? text.replace(/\S*$/, '') : text}
                {i < all.length - 1 && (
                  <span className="mt-gap" data-state={state}>
                    {letters ? text.match(/\S*$/)![0] : <b>{first + p}</b>}
                    <input
                      aria-label={`Question ${first + p}`}
                      autoComplete="off"
                      autoCapitalize="off"
                      autoCorrect="off"
                      spellCheck={false}
                      maxLength={letters ? answers[p][0].length : 40}
                      style={letters ? { width: `${answers[p][0].length + 1.4}ch` } : undefined}
                      value={slots[p] ?? ''}
                      disabled={locked}
                      onChange={(e) => onSlot(p, e.target.value.replace(/[|]/g, ''))}
                    />
                    {state === 'wrong' && <em>{answers[p][0]}</em>}
                  </span>
                )}
              </span>
            );
          })}
        </p>
      ))}
    </div>
  );
}

function Order({ q, chosen, graded, onChange }: { q: Extract<Question, { kind: 'order' }>; chosen: string[]; graded?: boolean; onChange?: (value: string) => void }) {
  const line = (order: string[]) => order.map((i) => q.pieces[Number(i)]).join(' ');
  if (graded) {
    return (
      <>
        <p className="mt-hint">Your sentence: {chosen.length ? `${line(chosen)}${q.end}` : 'blank'}</p>
        <p className="mt-hint">Correct sentence: {line(q.answer.split(','))}{q.end}</p>
      </>
    );
  }
  const full = chosen.length === q.answer.split(',').length;
  return (
    <div className="mt-order-words">
      <p className="mt-hint">Choose the pieces in order. Choose one in your sentence to take it out.{q.pieces.length > q.answer.split(',').length && ' One piece is not needed.'}</p>
      <div role="group" aria-label="Your sentence">
        {chosen.map((i) => <button key={i} type="button" onClick={() => onChange?.(chosen.filter((c) => c !== i).join(','))}>{q.pieces[Number(i)]}</button>)}
        <span>{q.end}</span>
      </div>
      <div role="group" aria-label="Pieces">
        {q.pieces.map((piece, i) => <button key={i} type="button" disabled={full || chosen.includes(String(i))} onClick={() => onChange?.([...chosen, i].join(','))}>{piece}</button>)}
      </div>
    </div>
  );
}

interface Props {
  q: Question;
  value: string;
  onChange?: (value: string) => void;
  /** Results view: shows which options were right and which were chosen. */
  graded?: boolean;
  /** Number of the first question on this screen. */
  first?: number;
}

export default function QuestionView({ q, value, onChange, graded, first = 1 }: Props) {
  const locked = !onChange;
  const chosen = value ? value.split(',') : [];
  const right = q.kind === 'multi' ? q.answer.split(',') : [q.answer];
  const state = (i: string) => (graded ? (right.includes(i) ? 'right' : chosen.includes(i) ? 'wrong' : undefined) : undefined);
  const note = (i: string) => {
    const s = state(i);
    if (!s) return null;
    return <em>{s === 'wrong' ? 'Your answer' : chosen.includes(i) ? 'Correct, your answer' : 'Correct answer'}</em>;
  };

  const pick = (i: string) => {
    if (q.kind !== 'multi') return onChange?.(i);
    const next = chosen.includes(i) ? chosen.filter((c) => c !== i) : [...chosen, i];
    if (q.pick && next.length > q.pick) return;
    onChange?.(next.sort((a, b) => Number(a) - Number(b)).join(','));
  };

  const option = (i: number, body: React.ReactNode) => (
    <label key={i} className="mt-option" data-state={state(String(i))}>
      <input type={q.kind === 'multi' ? 'checkbox' : 'radio'} name={q.id} checked={chosen.includes(String(i))} disabled={locked} onChange={() => pick(String(i))} />
      <span>{body}</span>
      {note(String(i))}
    </label>
  );

  /** Answers made of several values, joined with "|". */
  const slots = value.split('|');
  const count = q.kind === 'letters' ? q.letters.length : q.kind === 'parts' || q.kind === 'set' ? q.parts.length : q.kind === 'gaps' ? gapAnswers(q.lines).length : 2;
  const setSlot = (p: number, v: string) => onChange?.(Array.from({ length: count }, (_, n) => (n === p ? v : slots[n] ?? '')).join('|'));
  const partState = (p: number, i: number) => (!graded ? undefined : q.answer.split('|')[p] === String(i) ? 'right' : slots[p] === String(i) ? 'wrong' : undefined);
  const partNote = (p: number, i: number) => {
    const s = partState(p, i);
    return s && <em>{s === 'wrong' ? 'Your answer' : slots[p] === String(i) ? 'Correct, your answer' : 'Correct answer'}</em>;
  };
  const partOption = (p: number, i: number, body: React.ReactNode) => (
    <label key={i} className="mt-option" data-state={partState(p, i)}>
      <input type="radio" name={`${q.id}-${p}`} checked={slots[p] === String(i)} disabled={locked} onChange={() => setSlot(p, String(i))} />
      <span>{body}</span>
      {partNote(p, i)}
    </label>
  );

  return (
    <div className="mt-question">
      <p className="mt-stem" id={`${q.id}-stem`}>{rich(q.stem)}</p>

      {q.kind === 'figure' && (
        <>
          <div className="mt-frames">{q.frames.map((f, i) => <Grid key={i} frame={f} label={`Grid ${i + 1}`} />)}</div>
          {q.choices.map((frames, p) => (
            <fieldset key={p} className="mt-part">
              <legend>Grid {q.frames.length + p + 1}</legend>
              <div className="mt-options mt-options--figures">
                {frames.map((f, i) => partOption(p, i, <Grid frame={f} label={`Choice ${i + 1}`} />))}
              </div>
            </fieldset>
          ))}
        </>
      )}

      {q.kind === 'parts' && !q.grid && q.parts.map((part, p) => (
        <fieldset key={part.label} className="mt-part">
          <legend>{part.label}</legend>
          <div className="mt-options mt-options--short">{part.options.map((o, i) => partOption(p, i, o))}</div>
        </fieldset>
      ))}

      {q.kind === 'set' && !q.select && q.parts.map((part, p) => (
        <fieldset key={part.label} className="mt-part">
          <legend>{q.parts.length > 1 && `${first + p}. `}{part.label}</legend>
          <div className={`mt-options${part.options.every((o) => o.length < 12) ? ' mt-options--short' : ''}`}>{part.options.map((o, i) => partOption(p, i, o))}</div>
        </fieldset>
      ))}

      {q.kind === 'set' && q.select && (
        <>
          {/* A list of bare letters says nothing that the menus do not. */}
          {q.parts[0].options.some((o) => o.length > 6) && <ul className="mt-choices">{q.parts[0].options.map((o) => <li key={o}>{o}</li>)}</ul>}
          {q.parts.map((part, p) => {
            const right = rightParts(q, value)[p];
            return (
              <label key={part.label} className="mt-match" data-state={graded ? (right ? 'right' : 'wrong') : undefined}>
                <span>{first + p}. {part.label}</span>
                <select value={slots[p] ?? ''} disabled={locked} onChange={(e) => setSlot(p, e.target.value)}>
                  <option value="">Choose</option>
                  {part.options.map((o, i) => <option key={o} value={i}>{o}</option>)}
                </select>
                {graded && !right && <em>Correct answer: {part.options[Number(q.answer.split('|')[p])]}</em>}
              </label>
            );
          })}
        </>
      )}

      {q.kind === 'gaps' && <Gaps lines={q.lines} letters={q.letters} slots={slots} right={graded ? rightParts(q, value) : undefined} first={first} locked={locked} onSlot={setSlot} />}
      {q.kind === 'order' && <Order q={q} chosen={chosen} graded={graded} onChange={onChange} />}
      {q.kind === 'speak' && <Speaking q={q} value={value} onStart={onChange && (() => onChange('spoken'))} graded={graded} />}

      {q.kind === 'parts' && q.grid && (
        <div className="mt-table mt-choose">
          <table>
            <thead><tr>{q.parts.map((part) => <th key={part.label} scope="col">{part.label}</th>)}<th scope="col">Option</th></tr></thead>
            <tbody>
              {q.parts[0].options.map((o, i) => (
                <tr key={o}>
                  {q.parts.map((part, p) => (
                    <td key={part.label} data-state={partState(p, i)}>
                      <label>
                        <input type="radio" name={`${q.id}-${p}`} aria-label={`${part.label}: ${o}`} checked={slots[p] === String(i)} disabled={locked} onChange={() => setSlot(p, String(i))} />
                        {partNote(p, i)}
                      </label>
                    </td>
                  ))}
                  <td>{o}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {q.kind === 'single' && q.latin && (
        <table className="mt-latin" aria-label="Latin square">
          <tbody>
            {q.latin.map((row, y) => (
              <tr key={y}>{row.map((c, x) => <td key={x} data-target={c === '?' || undefined}>{c}</td>)}</tr>
            ))}
          </tbody>
        </table>
      )}

      {(q.kind === 'single' || q.kind === 'multi') && (
        <>
          {q.kind === 'multi' && q.pick && !graded && <p className="mt-hint">Choose {q.pick} answers.</p>}
          <div className={`mt-options${q.kind === 'single' && q.latin ? ' mt-options--letters' : ''}`} role={q.kind === 'multi' ? 'group' : 'radiogroup'} aria-labelledby={`${q.id}-stem`}>
            {q.options.map((o, i) => option(i, o))}
          </div>
        </>
      )}

      {q.kind === 'numeric' && (
        <label className="mt-entry">
          <span>Your answer</span>
          <input inputMode="decimal" autoComplete="off" maxLength={10} value={value} disabled={locked} onChange={(e) => /^-?\d*\.?\d*(\/\d*)?$/.test(e.target.value) && onChange?.(e.target.value)} />
        </label>
      )}

      {q.kind === 'letters' && (
        <>
          <ul className="mt-equations">{q.equations.map((e) => <li key={e}>{e}</li>)}</ul>
          <div className="mt-letters">
            {q.letters.map((l, i) => (
              <label key={l} className="mt-entry">
                <span>{l} =</span>
                <input
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={2}
                  value={slots[i] ?? ''}
                  disabled={locked}
                  onChange={(e) => /^\d*$/.test(e.target.value) && setSlot(i, e.target.value)}
                />
              </label>
            ))}
          </div>
        </>
      )}

      {q.kind === 'essay' &&
        (graded ? (
          <p className="mt-essay-read">{value || 'You did not write anything.'}</p>
        ) : (
          <label className="mt-essay">
            <span>Your answer</span>
            <textarea value={value} spellCheck={false} autoCorrect="off" disabled={locked} onChange={(e) => onChange?.(e.target.value)} />
            <span aria-live="off">{value.trim() ? value.trim().split(/\s+/).length : 0} words</span>
          </label>
        ))}

      {graded && (q.kind === 'numeric' || q.kind === 'letters') && (
        <p className="mt-hint">
          Correct answer: {q.kind === 'letters' ? q.answer.split('|').map((v, i) => `${q.letters[i]} = ${v}`).join(', ') : q.answer}
        </p>
      )}
    </div>
  );
}
