import type { Metadata } from 'next';
import Link from 'next/link';
import LandingNavbar from '@/components/landing/LandingNavbar';
import LandingFooter from '@/components/landing/LandingFooter';
import OutlineCard from '@/components/ExamPrep/OutlineCard';
import { EXAMS, examUrl } from '@/content/examPrep/exams';
import { KIT_ABOUT, kitFacts } from '@/content/examPrep/kitInfo';
import { KIT_FULL_PRICE, KIT_PRICE, rupees } from '@/content/examPrep/pricing';

const TITLE = 'Exam Prep Kit: GMAT, GRE, SAT, ACT, IELTS and More';
const DESCRIPTION = 'Video lessons, notes, practice questions and full-screen mock tests for the GMAT, GRE, dMAT, SAT, ACT, IELTS, TOEFL, German and Japanese exams.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/exam-prep' },
  openGraph: { title: TITLE, description: DESCRIPTION, url: '/exam-prep', type: 'website', images: ['/og-image.png'] },
};

export default function ExamPrepPage() {
  return (
    <div>
      <LandingNavbar />
      <main className="ep">
        <div className="ep-wrap ep-hero">
          <div>
            <h1>Know the exam before you sit it.</h1>
            <p className="ep-lead">Video lessons, notes and mock tests for nine international exams, from the GMAT and SAT to IELTS, TOEFL, German and Japanese. Each mock runs full screen, with the rules and pacing of the real exam.</p>
            <div className="ep-actions">
              <a href="#exams" className="ep-btn">Compare the exams</a>
              <a href="#mock-tests" className="ep-link">How the mock tests work</a>
            </div>
          </div>
          <OutlineCard />
        </div>

        <section id="exams" className="ep-wrap ep-section" style={{ paddingTop: 0 }}>
          <h2>Which exam do you need?</h2>
          <p>Start with your course. Many universities accept more than one, so check the entry page before you book.</p>
          <div className="ep-compare" tabIndex={0} role="region" aria-label="Exam comparison">
            <table role="table">
              <thead role="rowgroup">
                <tr role="row"><th scope="col">Exam</th><th scope="col">Used for</th><th scope="col">Length</th><th scope="col">Score</th><th scope="col">Calculator</th><th scope="col">Moving between questions</th><td /></tr>
              </thead>
              <tbody role="rowgroup">
                {EXAMS.map((e) => (
                  <tr key={e.id} role="row">
                    <th scope="row" role="rowheader">{e.name}</th>
                    <td role="cell" data-label="Used for">{e.usedFor}</td>
                    <td role="cell" data-label="Length">{e.totalTime}</td>
                    <td role="cell" data-label="Score">{e.score}</td>
                    <td role="cell" data-label="Calculator">{e.calculator}</td>
                    <td role="cell" data-label="Moving between questions">{e.moving}</td>
                    <td role="cell"><Link href={examUrl(e.id)} className="ep-link">{e.name} kit</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section id="kits" className="ep-wrap ep-section" style={{ paddingTop: 0 }}>
          <h2>What each kit gives you</h2>
          <p>In every kit, a quarter of the lessons and the short mock tests are free. The full kit is {rupees(KIT_PRICE)} for a limited time, down from {rupees(KIT_FULL_PRICE)}.</p>
          <ul className="ep-kits">
            {EXAMS.map((e) => {
              const f = kitFacts(e);
              return (
                <li key={e.id}>
                  <h3>{e.name}</h3>
                  <p>{KIT_ABOUT[e.id].who}</p>
                  <p className="ep-kits-facts">{f.lessons} lessons, {f.notes} sets of notes, {f.freeMocks.length + f.paidMocks.length} mock tests</p>
                  <div>
                    <span><strong>{rupees(KIT_PRICE)}</strong> <s><span className="sr-only">Usual price </span>{rupees(KIT_FULL_PRICE)}</s></span>
                    <Link href={examUrl(e.id)} className="ep-link">See the {e.name} kit</Link>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <section id="mock-tests" className="ep-dark">
          <div className="ep-wrap ep-section ep-sim">
            <div>
              <h2>A mock that behaves like test day</h2>
              <p>Take it in one sitting. A laptop or desktop is closest to the real exam.</p>
              <ul className="ep-sim-rules">
                <li>The test fills your screen. Leave it three times and the test ends.</li>
                <li>Each section has its own clock, and it keeps running if you step away.</li>
                <li>Skipping, changing answers and the calculator follow the rules of each exam.</li>
                <li>Afterwards you see every answer explained, and how long each question took.</li>
              </ul>
            </div>
            <div className="ep-sim-window" aria-hidden="true">
              <div><span>Quantitative Reasoning</span><span>12:41</span></div>
              <div className="ep-sim-q" style={{ display: 'block' }}>
                <p>If 3x − 2y = 12 and x + y = 9, what is the value of x?</p>
                <ul>{['3', '4', '5', '6', '7'].map((o) => <li key={o} className={o === '6' ? 'is-on' : undefined}>{o}</li>)}</ul>
              </div>
              <div><span>Question 2 of 7</span><b>Next</b></div>
            </div>
          </div>
        </section>
      </main>
      <LandingFooter />
    </div>
  );
}
