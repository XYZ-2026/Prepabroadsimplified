'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { Exam } from '@/content/examPrep/types';
import { sectionUrl } from '@/content/examPrep/exams';
import type { LessonKeys } from '@/content/examPrep/lessons';
import Ring, { percent } from './Ring';
import { useDone } from './store';

export default function SectionCards({ exam, lessonKeys }: { exam: Exam; lessonKeys: LessonKeys }) {
  const { done } = useDone();
  return (
    <ul className="ep-sections">
      {exam.sections.map((s) => {
        const keys = lessonKeys[s.id];
        const value = percent(keys.filter((k) => done.has(k)).length, keys.length);
        return (
          <li key={s.id}>
            <Link href={sectionUrl(exam.id, s.id)}>
              <h3>{s.name}</h3>
              <p>{s.length}</p>
              <p className="ep-sections-topics">{s.topics.map((t) => t.name).join(', ')}</p>
              <span className="ep-sections-foot">
                <Ring value={value} size={24} /> {value}% done
                <ArrowRight size={20} aria-hidden="true" />
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
