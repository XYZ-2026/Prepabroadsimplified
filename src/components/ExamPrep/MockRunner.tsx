'use client';

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Bookmark, Calculator as CalculatorIcon, Clock, Maximize } from 'lucide-react';
import type { Exam, MockTest } from '@/content/examPrep/types';
import {
  MAX_INCIDENTS, addIncident, answeredCount, beginSection, canTakeBreak, endBreak, endRun, endSection, firstNumber, isAnswered, isLocked, openQuestion,
  openReview, scoreRun, sectionOf, sizeOf, sizeOfAll, startBreak, startRun, tick, type IncidentType, type Run,
} from '@/lib/mock-engine';
import Calculator from './Calculator';
import GraphingCalculator, { GRAPH_ID } from './GraphingCalculator';
import MockIntro from './MockIntro';
import MockResults from './MockResults';
import Recording, { type RecordingState } from './Recording';
import { closeMicrophone, clearTakes } from './microphone';
import QuestionView, { Source, hasSource } from './QuestionView';
import { formatClock, formatMinutes, questionCount } from './format';
import { RESULTS_KEY, readList, writeList, type SavedResult } from './store';

type KeyboardLock = { lock?: (keys: string[]) => Promise<void>; unlock?: () => void };
const keyboard = () => (navigator as Navigator & { keyboard?: KeyboardLock }).keyboard;

async function enterFullscreen() {
  if (!document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
  // Chromium only: Escape must then be held down to leave, so one stray press does not count.
  await keyboard()?.lock?.(['Escape']).catch(() => {});
}
function leaveFullscreen() {
  keyboard()?.unlock?.();
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
}

const onFullscreen = (cb: () => void) => {
  document.addEventListener('fullscreenchange', cb);
  return () => document.removeEventListener('fullscreenchange', cb);
};

/** Reopening an unfinished test counts as leaving it. */
function restore(key: string, mock: MockTest): Run | null {
  try {
    const run = JSON.parse(sessionStorage.getItem(key) ?? 'null') as Run | null;
    if (!run || run.order.some((id) => !mock.sections.some((s) => s.id === id))) return null;
    return addIncident(mock, run, 'reloaded', Date.now());
  } catch {
    return null;
  }
}

const BLOCKED_COMBOS = new Set(['a', 'c', 'f', 'g', 'p', 's', 'u', 'v', 'x']);

export default function MockRunner({ exam, mock }: { exam: Exam; mock: MockTest }) {
  const mockKey = `${mock.examId}/${mock.id}`;
  const storageKey = `clarvo-mock:${mockKey}`;
  const [run, setRun] = useState<Run | null>(() => restore(storageKey, mock));
  const [now, setNow] = useState(() => Date.now());
  /** Set when the student left; cleared when they choose to return. */
  const [away, setAway] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showTime, setShowTime] = useState(true);
  const [calculator, setCalculator] = useState(false);
  /** The graphing calculator loads on first use and is then kept. */
  const [graphLoaded, setGraphLoaded] = useState(false);
  const [recording, setRecording] = useState<{ id: string; state: RecordingState } | null>(null);
  const calculatorButton = useRef<HTMLButtonElement>(null);
  const [confirmEnd, setConfirmEnd] = useState(false);
  /** Unsaved change while reviewing with a limited number of edits. */
  const [draft, setDraft] = useState<string | null>(null);
  const filled = useSyncExternalStore(onFullscreen, () => !!document.fullscreenElement);

  const live = useRef({ run, away });
  useEffect(() => {
    live.current = { run, away };
  });

  const locked = !!run && isLocked(run);
  const done = run?.phase === 'done';
  const running = !!run && !done;

  const update = useCallback((change: (run: Run, now: number) => Run) => {
    const t = Date.now();
    setNow(t);
    setRun((r) => (r ? change(r, t) : r));
  }, []);

  // Clock
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      update((r, t) => tick(mock, r, t));
    }, 250);
    return () => clearInterval(id);
  }, [running, mock, update]);

  // Keep the sitting through a reload
  useEffect(() => {
    try {
      if (run) sessionStorage.setItem(storageKey, JSON.stringify(run));
    } catch {
      // Without storage the test still runs, it just cannot survive a reload.
    }
  }, [run, storageKey]);

  // Save the result once
  useEffect(() => {
    const finished = live.current.run;
    if (!done || !finished) return;
    leaveFullscreen();
    closeMicrophone();
    const list = readList<SavedResult>(RESULTS_KEY);
    if (list.some((r) => r.mock === mockKey && r.startedAt === finished.startedAt)) return;
    const { correct, total } = scoreRun(mock, finished);
    writeList(RESULTS_KEY, [...list, { mock: mockKey, startedAt: finished.startedAt, correct, total }]);
  }, [done, mock, mockKey]);

  useEffect(() => () => {
    leaveFullscreen();
    closeMicrophone();
    clearTakes();
  }, []);

  // Watch for leaving, and switch off copying and similar shortcuts
  useEffect(() => {
    if (!locked) return;
    const left = (type: IncidentType) => {
      const { run: r, away: already } = live.current;
      if (!r || !isLocked(r) || already) return;
      // One departure can fire several events. Mark it at once so it counts once.
      live.current.away = true;
      setAway(true);
      setRun(addIncident(mock, r, type, Date.now()));
    };
    const onChange = () => !document.fullscreenElement && left('left-fullscreen');
    const leftWindow = () => document.fullscreenElement && left('left-window');
    // Clicking into the graphing calculator also blurs this page, but the student is still in the test.
    const inGraph = () => document.activeElement?.id === GRAPH_ID;
    const onBlur = () => !inGraph() && leftWindow();
    const onHide = () => document.hidden && leftWindow();
    // While the calculator has focus no blur event reaches this page, so look for the window losing focus.
    let misses = 0;
    const watch = setInterval(() => {
      misses = inGraph() && !document.hasFocus() ? misses + 1 : 0;
      if (misses === 2) leftWindow();
    }, 250);
    const stop = (e: Event) => e.preventDefault();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'F5' || e.key === 'F12' || ((e.ctrlKey || e.metaKey) && (BLOCKED_COMBOS.has(e.key.toLowerCase()) || e.key.toLowerCase() === 'r'))) e.preventDefault();
    };
    const clipboard = ['copy', 'cut', 'paste', 'contextmenu', 'dragstart', 'drop'];

    document.addEventListener('fullscreenchange', onChange);
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('blur', onBlur);
    window.addEventListener('beforeunload', stop);
    window.addEventListener('keydown', onKey, true);
    clipboard.forEach((t) => document.addEventListener(t, stop));
    return () => {
      clearInterval(watch);
      document.removeEventListener('fullscreenchange', onChange);
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('beforeunload', stop);
      window.removeEventListener('keydown', onKey, true);
      clipboard.forEach((t) => document.removeEventListener(t, stop));
    };
  }, [locked, mock]);

  const start = async (order: string[]) => {
    try {
      await enterFullscreen();
    } catch {
      setError('Your browser blocked full screen. Allow it for this site, then try again.');
      return;
    }
    clearTakes();
    setError(null);
    setAway(false);
    setNow(Date.now());
    setRun(startRun(order, Date.now()));
  };

  const resume = async () => {
    try {
      await enterFullscreen();
      setError(null);
      setAway(false);
    } catch {
      setError('Your browser blocked full screen. Allow it for this site, then try again.');
    }
  };

  const retake = () => {
    sessionStorage.removeItem(storageKey);
    setRun(null);
  };

  if (!run) return <div className="mt-page"><MockIntro exam={exam} mock={mock} error={error} onStart={start} /></div>;
  if (run.phase === 'done') return <div className="mt-page"><MockResults exam={exam} mock={mock} run={run} onRetake={retake} /></div>;

  const section = sectionOf(mock, run);
  const q = section.questions[run.index];
  const left = run.deadline - now;
  const forward = mock.navigation === 'forward';
  const editing = forward && run.reviewing;
  const editsLeft = (mock.editLimit ?? 0) - run.edits;
  const saved = run.answers[q.id] ?? '';
  const value = editing && draft !== null ? draft : saved;
  const last = run.index === section.questions.length - 1;
  const answered = section.questions.reduce((n, x) => n + answeredCount(x, run.answers[x.id]), 0);
  const total = sizeOfAll(section.questions);
  const label = (i: number) => {
    const [from, size] = [firstNumber(section, i), sizeOf(section.questions[i])];
    return size > 1 ? `Questions ${from} to ${from + size - 1}` : `Question ${from}`;
  };
  const state = recording?.id === q.id ? recording.state : undefined;
  /** TOEFL recordings are heard before the questions can be read. */
  const waiting = !!q.audio?.first && q.kind !== 'speak' && state !== 'text' && (!run.heard?.[q.id] || state === 'playing');

  const go = (index: number) => {
    setDraft(null);
    update((r, t) => openQuestion(mock, r, index, t));
  };
  const review = () => {
    setDraft(null);
    update((r, t) => openReview(mock, r, t));
  };
  const answer = (v: string) => {
    if (editing) setDraft(v);
    else update((r) => ({ ...r, answers: { ...r.answers, [q.id]: v } }));
  };
  const saveEdit = () => {
    if (draft !== null && draft !== saved) update((r) => ({ ...r, edits: r.edits + 1, answers: { ...r.answers, [q.id]: draft } }));
    review();
  };

  if (run.phase === 'break') {
    return (
      <div className="mt-page mt-center">
        <h1>Break</h1>
        <p className="mt-big-clock" role="timer">{formatClock(left)}</p>
        <p>You can leave the window now. {section.name} is next, and its directions open when the break ends.</p>
        <button
          type="button"
          className="mt-btn mt-btn--main"
          onClick={async () => {
            await enterFullscreen().catch(() => {});
            update((r, t) => endBreak(r, t));
          }}
        >
          End the break
        </button>
      </div>
    );
  }

  const blocked = away || !filled;
  const showCalculator = calculator && !!section.calculator && run.phase === 'section';
  const graphing = section.calculator === 'graphing';
  const closeCalculator = () => {
    setCalculator(false);
    calculatorButton.current?.focus();
  };

  return (
    <>
      <div className="mt-window" data-fixed-viewport="true" data-graph={(graphing && showCalculator) || undefined} inert={blocked || confirmEnd}>
        <header className="mt-top">
          <div>
            <strong>{section.name}</strong>
            <span>{mock.name}, section {run.pos + 1} of {run.order.length}</span>
          </div>
          {run.phase === 'section' && section.calculator && (
            <button
              ref={calculatorButton}
              type="button"
              aria-label="Calculator"
              aria-pressed={calculator}
              onClick={() => {
                setCalculator(!calculator);
                if (graphing) setGraphLoaded(true);
              }}
            >
              <CalculatorIcon size={18} aria-hidden="true" /> <span className="mt-top-label">Calculator</span>
            </button>
          )}
          <button type="button" className="mt-time" data-low={(run.phase !== 'directions' && left < 60_000) || undefined} aria-label={showTime ? `Time left ${formatClock(left)}. Hide time` : 'Show time'} onClick={() => setShowTime(!showTime)}>
            <Clock size={18} aria-hidden="true" /> {showTime ? formatClock(left) : 'Show time'}
          </button>
          <button type="button" onClick={() => setConfirmEnd(true)}>End test</button>
        </header>

        {run.phase === 'directions' && (
          <main className="mt-center">
            <h1>{section.name}</h1>
            <p>{questionCount(section)} in {formatMinutes(section.minutes)}</p>
            <p>{section.directions}</p>
            <p>The section starts by itself in {formatClock(left)}.</p>
            <div className="mt-row">
              {canTakeBreak(mock, run) && (
                <button type="button" className="mt-btn" onClick={() => update((r, t) => startBreak(mock, r, t))}>Take the {mock.break!.minutes}-minute break</button>
              )}
              <button type="button" className="mt-btn mt-btn--main" onClick={() => update((r, t) => beginSection(mock, r, t))}>Start section</button>
            </div>
          </main>
        )}

        {run.phase === 'review' && (
          <main className="mt-reviewing">
            <h1>Review {section.name}</h1>
            <p>
              {answered} of {total} answered.{' '}
              {forward ? `You can change ${editsLeft} more ${editsLeft === 1 ? 'answer' : 'answers'}.` : 'Open any question to go back to it.'}
            </p>
            <ol>
              {section.questions.map((x, i) => (
                <li key={x.id}>
                  <button type="button" onClick={() => go(i)}>
                    <strong>{label(i)}</strong>
                    <span>{isAnswered(x, run.answers[x.id]) ? 'Answered' : sizeOf(x) > 1 ? `${answeredCount(x, run.answers[x.id])} of ${sizeOf(x)} answered` : 'Not answered'}</span>
                    {run.marked[x.id] && <Bookmark size={18} fill="currentColor" aria-label="Marked" />}
                  </button>
                </li>
              ))}
            </ol>
          </main>
        )}

        {run.phase === 'section' && (
          <main className="mt-body" data-split={hasSource(q) || undefined} key={q.id}>
            {hasSource(q) && (
              <div className="mt-source">
                {q.audio && q.kind !== 'speak' && <Recording audio={q.audio} onState={(s) => setRecording({ id: q.id, state: s })} heard={run.heard?.[q.id] ?? 0} onHeard={() => update((r) => ({ ...r, heard: { ...r.heard, [q.id]: (r.heard?.[q.id] ?? 0) + 1 } }))} />}
                <Source q={q} />
              </div>
            )}
            <div className="mt-pane">
              {waiting ? <p className="mt-hint">Play the recording first.</p> : <QuestionView q={q} value={value} first={firstNumber(section, run.index)} onChange={editing && editsLeft <= 0 ? undefined : answer} />}
              {editing && editsLeft <= 0 && <p className="mt-hint">You have used all your changes for this section.</p>}
            </div>
          </main>
        )}

        {showCalculator && !graphing && <Calculator onClose={closeCalculator} />}
        {graphing && (graphLoaded || calculator) && run.phase !== 'directions' && <GraphingCalculator hidden={!showCalculator} onClose={closeCalculator} />}

        {run.phase !== 'directions' && (
          <footer className="mt-bottom">
            {run.phase === 'section' ? (
              <>
                {!section.oneWay && <button type="button" className="mt-btn" aria-pressed={!!run.marked[q.id]} onClick={() => update((r) => ({ ...r, marked: { ...r.marked, [q.id]: !r.marked[q.id] } }))}>
                  <Bookmark size={18} fill={run.marked[q.id] ? 'currentColor' : 'none'} aria-hidden="true" /> {run.marked[q.id] ? 'Marked' : 'Mark'}
                </button>}
                <span>{label(run.index)} of {total}</span>
                <div className="mt-row">
                  {editing ? (
                    <>
                      <button type="button" className="mt-btn" onClick={review}>Back to review</button>
                      {draft !== null && draft !== saved && isAnswered(q, draft) && <button type="button" className="mt-btn mt-btn--main" onClick={saveEdit}>Save change</button>}
                    </>
                  ) : (
                    <>
                      {!forward && !section.oneWay && section.questions.length > 1 && (
                        <>
                          <button type="button" className="mt-btn" onClick={review}>All questions</button>
                          <button type="button" className="mt-btn" disabled={run.index === 0} onClick={() => go(run.index - 1)}>Back</button>
                        </>
                      )}
                      <button type="button" className="mt-btn mt-btn--main" disabled={forward && !isAnswered(q, saved)} onClick={() => (!last ? go(run.index + 1) : section.oneWay ? update((r, t) => endSection(mock, r, t)) : review())}>
                        {!last ? 'Next' : section.oneWay ? 'End section' : 'Review section'}
                      </button>
                    </>
                  )}
                </div>
              </>
            ) : (
              <>
                <span>You cannot return to this section after you end it.</span>
                <button type="button" className="mt-btn mt-btn--main" onClick={() => update((r, t) => endSection(mock, r, t))}>
                  {run.pos === run.order.length - 1 ? 'Finish test' : 'End section'}
                </button>
              </>
            )}
          </footer>
        )}
      </div>

      {(blocked || confirmEnd) && (
        <div className="mt-overlay" role="alertdialog" aria-modal="true" aria-labelledby="mt-overlay-title" data-solid={blocked || undefined}>
          {blocked ? (
            <div>
              <Maximize size={28} aria-hidden="true" />
              <h1 id="mt-overlay-title">{away || run.incidents.length ? 'You left the test' : 'Return to full screen'}</h1>
              <p>
                {run.incidents.length > 0 && `Recorded ${run.incidents.length} of ${MAX_INCIDENTS}. The test ends at ${MAX_INCIDENTS}. `}
                The clock is still running: {formatClock(left)}.
              </p>
              <button type="button" className="mt-btn mt-btn--main" autoFocus onClick={resume}>Return to the test</button>
              {error && <p className="mt-error" role="alert">{error}</p>}
            </div>
          ) : (
            <div>
              <h1 id="mt-overlay-title">End the whole test?</h1>
              <p>Sections you have not reached will count as blank. You cannot come back to this attempt.</p>
              <div className="mt-row">
                <button type="button" className="mt-btn mt-btn--main" autoFocus onClick={() => setConfirmEnd(false)}>Keep going</button>
                <button
                  type="button"
                  className="mt-btn"
                  onClick={() => {
                    setConfirmEnd(false);
                    update((r, t) => endRun(mock, r, 'ended-early', t));
                  }}
                >
                  End test
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}
