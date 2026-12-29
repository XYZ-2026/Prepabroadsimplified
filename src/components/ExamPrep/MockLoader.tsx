'use client';

import dynamic from 'next/dynamic';
import type { Exam, MockTest } from '@/content/examPrep/types';

// The runner reads the screen and saved progress as it starts, so it only runs in the browser.
const MockRunner = dynamic(() => import('./MockRunner'), {
  ssr: false,
  loading: () => <p className="mt-page mt-loading">Loading the mock test…</p>,
});

export default function MockLoader(props: { exam: Exam; mock: MockTest }) {
  return <MockRunner {...props} />;
}
