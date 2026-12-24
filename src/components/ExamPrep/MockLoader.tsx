'use client';

import dynamic from 'next/dynamic';
import { getExam } from '@/content/examPrep/exams';
import { getMock } from '@/content/examPrep/mocks';

// The runner reads the screen and saved progress as it starts, so it only runs in the browser.
const MockRunner = dynamic(() => import('./MockRunner'), {
  ssr: false,
  loading: () => <p className="mt-page mt-loading">Loading the mock test…</p>,
});

export default function MockLoader({ examId, mockId }: { examId: string; mockId: string }) {
  const exam = getExam(examId);
  const mock = getMock(examId, mockId);
  return exam && mock ? <MockRunner exam={exam} mock={mock} /> : null;
}
