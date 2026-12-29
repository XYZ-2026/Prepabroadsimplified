import { Check, Lock } from 'lucide-react';
import type { Exam } from '@/content/examPrep/types';
import { KIT_ABOUT, kitFacts } from '@/content/examPrep/kitInfo';
import { formatHours } from './format';
import KitOffer from './KitOffer';

/** What a kit holds, who it is for, and what is free. */
export default function KitInside({ exam, owned }: { exam: Exam; owned: boolean }) {
  const { who, work } = KIT_ABOUT[exam.id];
  const facts = kitFacts(exam);
  const rows: [string, string | null, string][] = [
    ['Syllabus, format and timing', 'All of it', 'All of it'],
    ['Lessons', `${facts.openLessons}`, `${facts.lessons}`],
    ['Notes with a practice question', `${facts.openNotes}`, `${facts.notes}`],
    ['Short mock tests', `${facts.freeMocks.length}`, `${facts.freeMocks.length}`],
    ['Full mock tests', null, `${facts.paidMocks.length}`],
  ];
  return (
    <section id="inside" className="ep-wrap ep-section" style={{ paddingBottom: 0 }}>
      <h2>What is in the {exam.name} kit</h2>
      <p>{who}</p>
      <div className={owned ? 'ep-inside' : 'ep-inside ep-inside--offer'}>
        <div>
          <dl className="ep-counts">
            <div><dd>{facts.lessons}</dd><dt>lessons in {exam.sections.length} {exam.sections.length === 1 ? 'section' : 'sections'}</dt></div>
            <div><dd>{facts.hours} h</dd><dt>of video, by independent teachers on YouTube</dt></div>
            <div><dd>{facts.notes}</dd><dt>sets of notes, each with a question to try</dt></div>
            <div><dd>{facts.freeMocks.length + facts.paidMocks.length}</dd><dt>timed, full-screen mock tests</dt></div>
          </dl>
          <h3>What you will work on</h3>
          <ul className="ep-work">{work.map((w) => <li key={w}><Check size={20} aria-hidden="true" /> {w}</li>)}</ul>
          <h3>Full mock tests</h3>
          <ul className="ep-work">
            {facts.paidMocks.map((m) => (
              <li key={m.id}>{owned ? <Check size={20} aria-hidden="true" /> : <Lock size={20} aria-hidden="true" />} <span><strong>{m.name}</strong><br />{m.questions} questions, {formatHours(m.minutes)}, at the length of the real exam</span></li>
            ))}
          </ul>
          {!owned && (
            <table className="ep-plans">
              <caption>Free and full kit compared</caption>
              <thead><tr><td /><th scope="col">Free</th><th scope="col">Full kit</th></tr></thead>
              <tbody>
                {rows.map(([name, free, full]) => (
                  <tr key={name}><th scope="row">{name}</th><td>{free ?? <><Lock size={18} aria-hidden="true" /><span className="sr-only">Locked</span></>}</td><td>{full}</td></tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        {!owned && <KitOffer exam={exam} />}
      </div>
      {owned && <p className="ep-owned"><Check size={20} aria-hidden="true" /> The full {exam.name} kit is open in this browser.</p>}
    </section>
  );
}
