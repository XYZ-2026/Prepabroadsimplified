import type { Exam } from '@/content/examPrep/types';

/** The real exam day drawn to scale: each block is as wide as it is long. */
export default function Timeline({ exam }: { exam: Exam }) {
  const longest = Math.max(...exam.pattern.map((b) => b.minutes));
  return (
    <ol className="ep-timeline" aria-label={`${exam.name} sections in order`}>
      {exam.pattern.map((b) => (
        <li key={b.name} className={b.isBreak ? 'is-break' : undefined} style={{ flexGrow: b.minutes, '--share': `${(b.minutes / longest) * 100}%` } as React.CSSProperties}>
          <strong>{b.name}</strong>
          <span>{b.minutes} min</span>
          <span>{b.questions ? (b.questions === 1 ? '1 task' : `${b.questions} questions`) : ''}</span>
        </li>
      ))}
    </ol>
  );
}
