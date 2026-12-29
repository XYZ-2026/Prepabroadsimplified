'use client';

import Link from 'next/link';
import { Lock } from 'lucide-react';
import type { ExamId } from '@/content/examPrep/types';
import { mockUrl } from '@/content/examPrep/exams';
import { RESULTS_KEY, useStoredList, type SavedResult } from './store';

export interface MockSummary {
  id: string;
  examId: ExamId;
  name: string;
  summary: string;
  free: boolean;
  questions: number;
  minutes: number;
}

export default function MockList({ mocks, owned }: { mocks: MockSummary[]; owned: boolean }) {
  const results = useStoredList<SavedResult>(RESULTS_KEY);
  return (
    <ul className="ep-mocks">
      {mocks.map((m) => {
        const last = results.filter((r) => r.mock === `${m.examId}/${m.id}`).at(-1);
        const open = m.free || owned;
        return (
          <li key={m.id}>
            <div>
              <h3>{m.name} {!owned && m.free && <span className="ep-free">Free</span>}</h3>
              <p>{m.summary}</p>
              <p className="ep-mock-facts">
                {m.questions} questions, {Math.round(m.minutes)} minutes
                {last && `. Last attempt: ${last.correct} of ${last.total} correct`}
              </p>
            </div>
            <Link href={mockUrl(m.examId, m.id)} className={open ? 'ep-btn' : 'ep-btn ep-btn--locked'}>
              {open ? (last ? 'Take it again' : 'Open mock test') : <><Lock size={18} aria-hidden="true" /> Unlock this mock</>}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
