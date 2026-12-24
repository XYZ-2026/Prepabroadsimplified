'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { EXAMS, examUrl } from '@/content/examPrep/exams';

/** Hero card: pick an exam and see what its syllabus covers. */
export default function OutlineCard() {
  const [active, setActive] = useState(0);
  const exam = EXAMS[active];
  return (
    <div className="ep-outline">
      <div className="ep-seg" role="group" aria-label="Exam">
        {EXAMS.map((e, i) => (
          <button key={e.id} type="button" aria-pressed={i === active} onClick={() => setActive(i)}>
            {e.name}
          </button>
        ))}
      </div>
      <div className="ep-outline-body" key={exam.id}>
        <p className="ep-outline-facts">
          {exam.usedFor}. {exam.totalTime}.
        </p>
        <ul>
          {exam.sections.map((s) => (
            <li key={s.id}>
              <strong>{s.name}</strong>
              <span>{s.length}</span>
            </li>
          ))}
        </ul>
      </div>
      <Link href={examUrl(exam.id)} className="ep-outline-link">
        Open the {exam.name} kit <ArrowRight size={18} aria-hidden="true" />
      </Link>
    </div>
  );
}
