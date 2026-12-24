'use client';

import { useState } from 'react';
import { TriangleAlert } from 'lucide-react';
import type { LessonNotes } from '@/content/examPrep/lessonTypes';

/** Text between ** and ** is shown in bold. */
const rich = (text: string) => text.split('**').map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part));

/** Written key points for a sub-topic, with one question to try. */
export default function NotesCard({ notes, trap, question }: LessonNotes) {
  const [picked, setPicked] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const right = picked === question.answer;

  return (
    <div className="ep-notes">
      <ul className="ep-notes-points">
        {notes.map((n) => <li key={n}>{n}</li>)}
      </ul>
      <p className="ep-notes-trap">
        <TriangleAlert size={20} aria-hidden="true" />
        <span><strong>Common mistake</strong> {trap}</span>
      </p>
      <fieldset>
        <legend>Try one</legend>
        <p id="ep-notes-stem">{rich(question.stem)}</p>
        <div className="mt-options" role="radiogroup" aria-labelledby="ep-notes-stem">
          {question.options.map((o, i) => (
            <label key={o} className="mt-option" data-state={checked ? (i === question.answer ? 'right' : i === picked ? 'wrong' : undefined) : undefined}>
              <input type="radio" name="ep-try" checked={picked === i} disabled={checked} onChange={() => setPicked(i)} />
              <span>{o}</span>
              {checked && i === question.answer && <em>Correct answer</em>}
            </label>
          ))}
        </div>
        <button
          type="button"
          className="ep-btn"
          disabled={picked === null}
          onClick={() => {
            if (checked) setPicked(null);
            setChecked(!checked);
          }}
        >
          {checked ? 'Try again' : 'Check answer'}
        </button>
        <div role="status">
          {checked && <p className="ep-notes-why"><strong>{right ? 'Correct.' : 'Not quite.'}</strong> {question.explain}</p>}
        </div>
      </fieldset>
    </div>
  );
}
