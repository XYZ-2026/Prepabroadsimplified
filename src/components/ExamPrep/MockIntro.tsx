'use client';

import { useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { ArrowDown, ArrowUp, Check, TriangleAlert, X } from 'lucide-react';
import type { Exam, MockTest } from '@/content/examPrep/types';
import { examUrl } from '@/content/examPrep/exams';
import { MAX_INCIDENTS } from '@/lib/mock-engine';
import { formatMinutes, questionCount } from './format';
import { openMicrophone } from './microphone';

type Status = 'ok' | 'warn' | 'fail';
const ICON = { ok: Check, warn: TriangleAlert, fail: X };

const onResize = (cb: () => void) => {
  window.addEventListener('resize', cb);
  return () => window.removeEventListener('resize', cb);
};

function useChecks(): { label: string; status: Status; note: string }[] {
  const width = useSyncExternalStore(onResize, () => window.screen.width);
  const canFill = document.fullscreenEnabled;
  // Only Chromium browsers report a second display.
  const extended = (window.screen as Screen & { isExtended?: boolean }).isExtended;
  return [
    { label: 'Full screen', status: canFill ? 'ok' : 'fail', note: canFill ? 'Your browser supports it.' : 'This browser cannot go full screen, and iPhones do not allow it. Use a computer, a tablet or an Android phone.' },
    { label: 'Screen size', status: width >= 1000 ? 'ok' : 'warn', note: width >= 1000 ? 'Large enough for the test window.' : 'You can take the test here, but the real exam is on a larger screen. Practise on a laptop or desktop when you can.' },
    { label: 'Displays', status: extended ? 'warn' : 'ok', note: extended ? 'A second display is connected. Unplug it, since clicking on it counts as leaving the test.' : 'Keep to one display during the test.' },
  ];
}

interface Props {
  exam: Exam;
  mock: MockTest;
  error: string | null;
  onStart: (order: string[]) => void;
}

export default function MockIntro({ exam, mock, error, onStart }: Props) {
  const checks = useChecks();
  const [order, setOrder] = useState(mock.sections.map((s) => s.id));
  const [agreed, setAgreed] = useState(false);
  const [skipped, setSkipped] = useState<string[]>([]);
  const [mic, setMic] = useState<'ask' | 'on' | 'off'>('ask');
  const taking = order.filter((id) => !skipped.includes(id));
  const speaking = mock.sections.some((s) => taking.includes(s.id) && s.questions.some((q) => q.kind === 'speak'));
  const ready = checks.every((c) => c.status !== 'fail');

  const oneWay = new Intl.ListFormat('en-GB').format(mock.sections.filter((s) => s.oneWay && taking.includes(s.id)).map((s) => s.name));

  const swap = (i: number, by: number) => {
    const next = [...order];
    [next[i], next[i + by]] = [next[i + by], next[i]];
    setOrder(next);
  };

  return (
    <div className="mt-intro">
      <Link href={examUrl(exam.id)} className="mt-back">Back to the {exam.name} kit</Link>
      <h1>{mock.name}</h1>
      <p className="mt-lead">{mock.summary}</p>

      <div className="mt-intro-cols">
        <section>
          <h2>{mock.chooseOrder ? 'Choose your section order' : 'Sections'}</h2>
          <ol className="mt-order">
            {order.map((id, i) => {
              const s = mock.sections.find((x) => x.id === id)!;
              return (
                <li key={id}>
                  <span>
                    <strong>{s.name}</strong>
                    <span>{questionCount(s)}, {formatMinutes(s.minutes)}</span>
                  </span>
                  {s.optional && (
                    <label className="mt-include">
                      <input type="checkbox" checked={!skipped.includes(id)} onChange={(e) => setSkipped(e.target.checked ? skipped.filter((x) => x !== id) : [...skipped, id])} />
                      Include<span className="mt-sr"> {s.name}</span>
                    </label>
                  )}
                  {mock.chooseOrder && (
                    <span className="mt-order-moves">
                      <button type="button" disabled={i === 0} onClick={() => swap(i, -1)} aria-label={`Move ${s.name} up`}><ArrowUp size={18} /></button>
                      <button type="button" disabled={i === order.length - 1} onClick={() => swap(i, 1)} aria-label={`Move ${s.name} down`}><ArrowDown size={18} /></button>
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
          {mock.break && (
            <p className="mt-hint">
              {mock.break.optional
                ? `You can take one ${mock.break.minutes}-minute break after your first or second section.`
                : `There is a ${mock.break.minutes}-minute break after ${mock.sections[mock.break.after[0] - 1].name}. You can end it early.`}
            </p>
          )}

          <h2>Your device</h2>
          <ul className="mt-checks">
            {checks.map((c) => {
              const Icon = ICON[c.status];
              return (
                <li key={c.label} data-status={c.status}>
                  <Icon size={18} aria-hidden="true" />
                  <span><strong>{c.label}</strong><span>{c.note}</span></span>
                </li>
              );
            })}
          </ul>
          {speaking && (
            <div className="mt-mic">
              <p>
                {mic === 'on'
                  ? 'Your microphone is on. You can listen to your answers with your results.'
                  : mic === 'off'
                    ? 'The microphone is not available. You can still speak your answers, but you cannot play them back.'
                    : 'The speaking section can record you, so you can listen back at the end. Recordings stay in this browser tab and are lost when you close it.'}
              </p>
              {mic !== 'on' && <button type="button" className="mt-btn" onClick={async () => setMic((await openMicrophone()) ? 'on' : 'off')}>Turn on the microphone</button>}
            </div>
          )}
        </section>

        <section>
          <h2>Rules during the test</h2>
          <ul className="mt-rules">
            <li>The test fills your screen. Leaving full screen, switching tabs or windows, or reloading the page is recorded.</li>
            <li>The clock keeps running while you are away. The test ends when you leave for the {MAX_INCIDENTS === 3 ? 'third' : `${MAX_INCIDENTS}th`} time.</li>
            <li>Copy, paste, right-click and printing are switched off.</li>
            <li>
              {mock.navigation === 'forward'
                ? `You must answer each question to move on. At the end of a section you can review it and change up to ${mock.editLimit} answers.`
                : 'You can skip questions, mark them and return to them until the section ends.'}
              {oneWay && ` In ${oneWay}, you cannot go back.`}
            </li>
            <li>When time runs out, the section closes and your answers are kept.</li>
          </ul>
          <label className="mt-agree">
            <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
            <span>I have closed other apps and I am ready to follow these rules.</span>
          </label>
          <button type="button" className="mt-btn mt-btn--main" disabled={!agreed || !ready} onClick={() => onStart(taking)}>
            Start in full screen
          </button>
          {error && <p className="mt-error" role="alert">{error}</p>}
        </section>
      </div>
    </div>
  );
}
