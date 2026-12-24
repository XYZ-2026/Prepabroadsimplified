'use client';

import Link from 'next/link';
import type { ExamId } from '@/content/examPrep/types';
import { mockUrl } from '@/content/examPrep/exams';
import { RESULTS_KEY, useStoredList, type SavedResult } from './store';

export interface MockSummary {
  id: string;
  examId: ExamId;
  name: string;
  summary: string;
  questions: number;
  minutes: number;
}

export default function MockList({ mocks }: { mocks: MockSummary[] }) {
  const results = useStoredList<SavedResult>(RESULTS_KEY);
  return (
    <ul className="ep-mocks">
      {mocks.map((m) => {
        const last = results.filter((r) => r.mock === `${m.examId}/${m.id}`).at(-1);
        return (
          <li key={m.id}>
            <div>
              <h3>{m.name}</h3>
              <p>{m.summary}</p>
              <p className="ep-mock-facts">
                {m.questions} questions, {Math.round(m.minutes)} minutes
                {last && `. Last attempt: ${last.correct} of ${last.total} correct`}
              </p>
            </div>
            <Link href={mockUrl(m.examId, m.id)} className="ep-btn">
              {last ? 'Take it again' : 'Open mock test'}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
