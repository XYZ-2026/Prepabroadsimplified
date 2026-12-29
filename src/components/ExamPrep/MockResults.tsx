'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { Exam, MockTest } from '@/content/examPrep/types';
import { examUrl } from '@/content/examPrep/exams';
import { answeredCount, firstNumber, isCorrect, isMarked, pointsFor, scoreRun, sizeOf, type IncidentType, type Run } from '@/lib/mock-engine';
import QuestionView, { Source, hasSource } from './QuestionView';
import { formatClock } from './format';

const INCIDENT: Record<IncidentType, string> = {
  'left-fullscreen': 'Left full screen',
  'left-window': 'Switched tab or window',
  reloaded: 'Reloaded or left the page',
};
const REASON = {
  finished: 'You reached the end of the test.',
  'ended-early': 'You ended the test early. Unanswered questions count as wrong.',
  incidents: 'The test ended because you left the window three times. Unanswered questions count as wrong.',
};

export default function MockResults({ exam, mock, run, onRetake }: { exam: Exam; mock: MockTest; run: Run; onRetake: () => void }) {
  const score = scoreRun(mock, run);
  const [filter, setFilter] = useState<'all' | 'wrong'>('all');

  return (
    <div className="mt-results">
      <Link href={examUrl(exam.id)} className="mt-back">Back to the {exam.name} kit</Link>
      <h1>
        {score.correct} of {score.total} correct
      </h1>
      <p className="mt-lead">
        {REASON[run.endReason ?? 'finished']} This is a count of correct answers. It is not an official {exam.name} score or a prediction of one.
      </p>

      <div className="mt-table">
        <table>
          <caption>Results by section</caption>
          <thead>
            <tr><th scope="col">Section</th><th scope="col">Correct</th><th scope="col">Time used</th><th scope="col">Time allowed</th></tr>
          </thead>
          <tbody>
            {score.sections.map(({ section, correct, total, spent }) => (
              <tr key={section.id}>
                <th scope="row">{section.name}</th>
                <td>{total ? `${correct} of ${total}` : 'Not marked'}</td>
                <td>{formatClock(spent)}</td>
                <td>{formatClock(section.minutes * 60_000)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section>
        <h2>Test conditions</h2>
        {run.incidents.length === 0 ? (
          <p>You stayed in the test window throughout.</p>
        ) : (
          <ul className="mt-incidents">
            {run.incidents.map((i) => (
              <li key={i.at}>{INCIDENT[i.type]} during {i.section}, {formatClock(i.at - run.startedAt)} into the test</li>
            ))}
          </ul>
        )}
        <button type="button" className="mt-btn" onClick={onRetake}>Take this mock again</button>
      </section>

      <section>
        <div className="mt-review-head">
          <h2>Answers and explanations</h2>
          <div className="ep-seg" role="group" aria-label="Show">
            <button type="button" aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>All</button>
            <button type="button" aria-pressed={filter === 'wrong'} onClick={() => setFilter('wrong')}>Wrong or blank</button>
          </div>
        </div>
        {score.sections.map(({ section }) => {
          const shown = section.questions.filter((q) => filter === 'all' || !isCorrect(q, run.answers[q.id]));
          if (!shown.length) return null;
          return (
            <div key={section.id} className="mt-answer-group">
              <h3>{section.name}</h3>
              {shown.map((q) => {
                const value = run.answers[q.id];
                const [first, size] = [firstNumber(section, section.questions.indexOf(q)), sizeOf(q)];
                const points = pointsFor(q, value);
                const verdict = !isMarked(q) ? 'Not marked' : isCorrect(q, value) ? 'Correct' : !answeredCount(q, value) ? 'Blank' : points ? `${points} of ${size}` : 'Wrong';
                return (
                  <details key={q.id}>
                    <summary>
                      <span>{size > 1 ? `Questions ${first} to ${first + size - 1}` : `Question ${first}`}</span>
                      <span>{q.topic}</span>
                      <span>{formatClock(run.spent[q.id] ?? 0)}</span>
                      <strong data-verdict={verdict}>{verdict}</strong>
                    </summary>
                    <div className="mt-answer">
                      {hasSource(q) && <div className="mt-answer-source"><Source q={q} transcript /></div>}
                      <QuestionView q={q} value={value ?? ''} first={first} graded />
                      <p className="mt-explain"><strong>{q.kind === 'essay' ? 'Reading it back' : q.kind === 'speak' ? 'Listening back' : 'Why'}</strong> {q.explain}</p>
                    </div>
                  </details>
                );
              })}
            </div>
          );
        })}
      </section>
    </div>
  );
}
