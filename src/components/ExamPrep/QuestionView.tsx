'use client';

import type { Frame, Question } from '@/content/examPrep/types';
import { Transcript } from './Recording';

const FILL = { circle: '#1258DE', square: '#171822', triangle: '#C2570C' };

function Grid({ frame, label }: { frame: Frame; label: string }) {
  return (
    <svg className="mt-grid" viewBox="0 0 84 84" role="img" aria-label={`${label}: ${frame.map((t) => `${t.shape} in row ${Math.floor(t.cell / 4) + 1}, column ${(t.cell % 4) + 1}`).join('; ')}`}>
      <rect x="2" y="2" width="80" height="80" fill="#fff" stroke="#5B6275" strokeWidth="1.5" />
      {[1, 2, 3].map((n) => (
        <path key={n} d={`M${2 + n * 20} 2V82M2 ${2 + n * 20}H82`} stroke="#B9C2D6" />
      ))}
      {frame.map((t) => {
        const x = 12 + (t.cell % 4) * 20;
        const y = 12 + Math.floor(t.cell / 4) * 20;
        if (t.shape === 'circle') return <circle key={t.shape} cx={x} cy={y} r="6.5" fill={FILL.circle} />;
        if (t.shape === 'square') return <rect key={t.shape} x={x - 6} y={y - 6} width="12" height="12" fill={FILL.square} />;
        return <path key={t.shape} d={`M${x} ${y - 7}L${x + 7} ${y + 6}H${x - 7}Z`} fill={FILL.triangle} />;
      })}
    </svg>
  );
}

/** Text, table or chart that a question refers to. */
export function Source({ q, transcript }: { q: Question; transcript?: boolean }) {
  const max = q.bars ? Math.max(...q.bars.items.map((b) => b.value)) : 1;
  return (
    <>
      {transcript && q.audio && <Transcript audio={q.audio} />}
      {q.passage?.map((p) => <p key={p.slice(0, 40)}>{p}</p>)}
      {q.table && (
        <div className="mt-table">
          <table>
            <caption>{q.table.caption}</caption>
            <thead>
              <tr>{q.table.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr>
            </thead>
            <tbody>
              {q.table.rows.map((row) => (
                <tr key={row[0]}>{row.map((c, i) => (i ? <td key={i}>{c}</td> : <th key={i} scope="row">{c}</th>))}</tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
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

export const hasSource = (q: Question) => !!(q.audio || q.passage || q.table || q.bars);

interface Props {
  q: Question;
  value: string;
  onChange?: (value: string) => void;
  /** Results view: shows which options were right and which were chosen. */
  graded?: boolean;
}

export default function QuestionView({ q, value, onChange, graded }: Props) {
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

  return (
    <div className="mt-question">
      <p className="mt-stem" id={`${q.id}-stem`}>{q.stem}</p>

      {q.kind === 'figure' && (
        <>
          <div className="mt-frames">{q.frames.map((f, i) => <Grid key={i} frame={f} label={`Grid ${i + 1}`} />)}</div>
          <div className="mt-options mt-options--figures" role="radiogroup" aria-labelledby={`${q.id}-stem`}>
            {q.optionFrames.map((pair, i) => option(i, <span className="mt-pair">{pair.map((f, n) => <Grid key={n} frame={f} label={`Option ${i + 1}, grid ${n + 6}`} />)}</span>))}
          </div>
        </>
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
          <input inputMode="decimal" autoComplete="off" maxLength={10} value={value} disabled={locked} onChange={(e) => /^-?\d*\.?\d*$/.test(e.target.value) && onChange?.(e.target.value)} />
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
                  value={value.split('|')[i] ?? ''}
                  disabled={locked}
                  onChange={(e) => {
                    if (!/^\d*$/.test(e.target.value)) return;
                    const parts = q.letters.map((_, n) => value.split('|')[n] ?? '');
                    parts[i] = e.target.value;
                    onChange?.(parts.join('|'));
                  }}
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
