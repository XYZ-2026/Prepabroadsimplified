'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import type { Exam } from '@/content/examPrep/types';
import { examUrl, sectionUrl } from '@/content/examPrep/exams';
import type { LessonKeys } from '@/content/examPrep/lessons';
import KitSearch from './KitSearch';
import Ring, { percent } from './Ring';
import { useDone } from './store';

/** Second bar under the site nav: the sections of one exam, each with its progress. */
export default function KitBar({ exam, sectionId, lessonKeys }: { exam: Exam; sectionId?: string; lessonKeys: LessonKeys }) {
  const { done } = useDone();
  const list = useRef<HTMLUListElement>(null);

  // On narrow screens the bar scrolls sideways, so bring the current section into view.
  useEffect(() => {
    const el = list.current;
    const current = el?.querySelector<HTMLElement>('[aria-current]');
    if (el && current) el.scrollLeft = current.offsetLeft - 16;
  }, [sectionId]);

  return (
    <div className="ep-bar">
      <nav className="ep-wrap" aria-label={`${exam.name} sections`}>
        <ul ref={list}>
          <li>
            <Link href={examUrl(exam.id)} aria-current={sectionId ? undefined : 'page'}>{exam.name} overview</Link>
          </li>
          {exam.sections.map((s) => {
            const keys = lessonKeys[s.id];
            const value = percent(keys.filter((k) => done.has(k)).length, keys.length);
            return (
              <li key={s.id}>
                <Link href={sectionUrl(exam.id, s.id)} aria-current={s.id === sectionId ? 'page' : undefined} aria-label={`${s.name}, ${value}% done`}>
                  {s.name} <Ring value={value} />
                </Link>
              </li>
            );
          })}
        </ul>
        <KitSearch />
      </nav>
    </div>
  );
}
