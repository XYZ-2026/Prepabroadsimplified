import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import LandingNavbar from '@/components/landing/LandingNavbar';
import LandingFooter from '@/components/landing/LandingFooter';
import MockList from '@/components/ExamPrep/MockList';
import KitInside from '@/components/ExamPrep/KitInside';
import KitBar from '@/components/ExamPrep/KitBar';
import { lessonKeys } from '@/content/examPrep/lessons';
import SectionCards from '@/components/ExamPrep/SectionCards';
import Timeline from '@/components/ExamPrep/Timeline';
import { EXAMS, examUrl, getExam } from '@/content/examPrep/exams';
import { mockSummaries } from '@/content/examPrep/mocks';
import { ownsKit } from '@/lib/prep-kit-access';

type Props = { params: Promise<{ exam: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const exam = getExam((await params).exam);
  if (!exam) return {};
  const title = `${exam.name} Prep Kit: Syllabus, Format and Mock Tests`;
  const description = `${exam.fullName} (${exam.name}) syllabus by section, exam timing and full-screen mock tests. ${exam.usedFor}, ${exam.totalTime}.`;
  return {
    title,
    description,
    alternates: { canonical: examUrl(exam.id) },
    openGraph: { title, description, url: examUrl(exam.id), type: 'website', images: ['/og-image.png'] },
  };
}

export default async function ExamKitPage({ params }: Props) {
  const exam = getExam((await params).exam);
  if (!exam) notFound();
  const mocks = mockSummaries(exam.id);
  const keys = lessonKeys(exam);
  const owned = await ownsKit(exam.id);

  return (
    <div>
      <LandingNavbar />
      <main className="ep">
        <KitBar exam={exam} lessonKeys={keys} />
        <div className="ep-wrap ep-head">
          <nav className="ep-tabs" aria-label="Exams">
            {EXAMS.map((e) => (
              <Link key={e.id} href={examUrl(e.id)} aria-current={e.id === exam.id ? 'page' : undefined}>{e.name}</Link>
            ))}
          </nav>
          <h1>{exam.name} prep kit</h1>
          <p className="ep-lead">{exam.intro}</p>
          <div className="ep-actions">
            {owned ? <a href="#syllabus" className="ep-btn">Start with the syllabus</a> : <a href="#unlock" className="ep-btn">Get the full kit</a>}
            <a href="#mock-tests" className="ep-link">{owned ? 'Take a mock test' : 'Try the free mock test'}</a>
          </div>
          <dl className="ep-facts">
            <div><dt>Used for</dt><dd>{exam.usedFor}</dd></div>
            <div><dt>Score</dt><dd>{exam.score}</dd></div>
            <div><dt>Calculator</dt><dd>{exam.calculator}</dd></div>
            <div><dt>Moving between questions</dt><dd>{exam.moving}</dd></div>
          </dl>
        </div>

        <KitInside exam={exam} owned={owned} />

        <section className="ep-wrap ep-section" style={{ paddingBottom: 0 }}>
          <h2>{exam.totalTime} on test day</h2>
          <Timeline exam={exam} />
          <p className="ep-note">
            {exam.patternNote} Formats change, so confirm on the <a href={exam.officialUrl} target="_blank" rel="noopener noreferrer" className="ep-link">official {exam.name} page</a>.
          </p>
        </section>

        <section id="syllabus" className="ep-wrap ep-section" style={{ paddingBottom: 0 }}>
          <h2>Syllabus</h2>
          <p>Open a section for its topics and lessons. Your progress is saved in this browser.</p>
          <SectionCards exam={exam} lessonKeys={keys} />
        </section>

        <section id="mock-tests" className="ep-wrap ep-section">
          <h2>Mock tests</h2>
          <p>These run full screen and record when you leave the window. A laptop or desktop is closest to the real exam.</p>
          <MockList mocks={mocks} owned={owned} />
        </section>
      </main>
      <LandingFooter />
    </div>
  );
}
