import { Check } from 'lucide-react';
import type { Exam } from '@/content/examPrep/types';
import { kitFacts } from '@/content/examPrep/kitInfo';
import { formatHours } from './format';
import BuyKit from './BuyKit';
import KitPrice from './KitPrice';

/** Price card with what the full kit adds. */
export default function KitOffer({ exam }: { exam: Exam }) {
  const facts = kitFacts(exam);
  return (
    // The card is sticky, and a link cannot scroll to a sticky element, so the id is on the box around it.
    <div id="unlock" className="ep-offer-slot"><aside className="ep-offer" aria-labelledby="ep-offer-title">
      <h3 id="ep-offer-title">Full {exam.name} kit</h3>
      <KitPrice />
      <ul>
        <li><Check size={20} aria-hidden="true" /> All {facts.lessons} lessons, in every section</li>
        <li><Check size={20} aria-hidden="true" /> {facts.notes} sets of notes, each with a practice question</li>
        {facts.paidMocks.map((m) => (
          <li key={m.id}><Check size={20} aria-hidden="true" /> {m.name}: {m.questions} questions, {formatHours(m.minutes)}</li>
        ))}
        <li><Check size={20} aria-hidden="true" /> A worked explanation for every marked question</li>
      </ul>
      <BuyKit examId={exam.id} examName={exam.name} />
      <p className="ep-offer-note">One payment for this kit. It is not a subscription.</p>
    </aside></div>
  );
}
