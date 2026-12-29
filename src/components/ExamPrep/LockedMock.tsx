import Link from 'next/link';
import { Lock } from 'lucide-react';
import LandingNavbar from '@/components/landing/LandingNavbar';
import LandingFooter from '@/components/landing/LandingFooter';
import { examUrl, mockUrl } from '@/content/examPrep/exams';
import { mocksFor } from '@/content/examPrep/mocks';
import type { Exam, MockTest } from '@/content/examPrep/types';
import { formatMinutes, questionCount } from './format';
import KitOffer from './KitOffer';

/** Shown in place of a full mock until the kit is bought: its sections and timing, but no questions. */
export default function LockedMock({ exam, mock }: { exam: Exam; mock: MockTest }) {
  const free = mocksFor(exam.id).filter((m) => m.free);
  return (
    <div>
      <LandingNavbar />
      <main className="ep">
        <div className="ep-wrap ep-section">
          <Link href={examUrl(exam.id)} className="ep-link">Back to the {exam.name} kit</Link>
          <h1 className="ep-locked-title"><Lock size={34} aria-hidden="true" /> {mock.name}</h1>
          <p className="ep-lead">{mock.summary}</p>
          <div className="ep-inside ep-inside--offer">
            <div>
              <h2 className="ep-h3">Sections</h2>
              <ul className="ep-side-mocks ep-locked-sections">
                {mock.sections.map((s) => <li key={s.id}><strong>{s.name}</strong><span>{questionCount(s)}, {formatMinutes(s.minutes)}{s.optional && ', optional'}</span></li>)}
              </ul>
              <h2 className="ep-h3">Try one free first</h2>
              <ul className="ep-side-mocks ep-locked-sections">
                {free.map((m) => <li key={m.id}><Link href={mockUrl(exam.id, m.id)}>{m.name}</Link><span>{m.summary}</span></li>)}
              </ul>
            </div>
            <KitOffer exam={exam} />
          </div>
        </div>
      </main>
      <LandingFooter />
    </div>
  );
}
