'use client';

import { useEffect, useRef, useState } from 'react';
import { Mic } from 'lucide-react';
import type { Question } from '@/content/examPrep/types';
import { formatClock } from './format';
import { microphoneOn, record, takeOf } from './microphone';
import { Transcript, say, useHasVoice } from './Recording';

type Stage = 'ready' | 'prompt' | 'prepare' | 'talk' | 'done';

const length = (s: number) => (s >= 120 && s % 60 === 0 ? `${s / 60} minutes` : `${s} seconds`);

interface Props {
  q: Extract<Question, { kind: 'speak' }>;
  value: string;
  onStart?: () => void;
  graded?: boolean;
}

/** One spoken answer: the prompt is played, there may be time to prepare, then the student speaks until the time is up. */
export default function Speaking({ q, value, onStart, graded }: Props) {
  const hasVoice = useHasVoice(q.audio?.lang ?? 'en-GB');
  const [stage, setStage] = useState<Stage>(value ? 'done' : 'ready');
  const [left, setLeft] = useState(0);
  const stopVoice = useRef<() => void>(undefined);
  const { id, seconds, prepare } = q;

  useEffect(() => () => stopVoice.current?.(), []);

  useEffect(() => {
    if (stage !== 'prepare' && stage !== 'talk') return;
    const end = Date.now() + (stage === 'talk' ? seconds : prepare!) * 1000;
    const stopRecording = stage === 'talk' ? record(id) : undefined;
    const clock = setInterval(() => {
      const ms = end - Date.now();
      setLeft(Math.max(0, ms));
      if (ms <= 0) setStage(stage === 'talk' ? 'done' : 'talk');
    }, 200);
    return () => {
      clearInterval(clock);
      stopRecording?.();
    };
  }, [stage, id, seconds, prepare]);

  if (graded) {
    const take = takeOf(id);
    return (
      <div className="mt-speak">
        {q.audio && <Transcript audio={q.audio} />}
        {take ? <audio controls src={take} aria-label="Your answer" /> : <p className="mt-hint">{value ? 'There is no recording of your answer.' : 'You did not answer this.'}</p>}
      </div>
    );
  }

  const go = (next: 'prepare' | 'talk') => {
    setLeft((next === 'talk' ? seconds : prepare!) * 1000);
    setStage(next);
  };
  const begin = () => {
    onStart?.();
    const next = () => go(prepare ? 'prepare' : 'talk');
    if (!q.audio || !hasVoice) return next();
    setStage('prompt');
    stopVoice.current = say(q.audio, next, next);
  };

  return (
    <div className="mt-speak">
      {q.audio && !hasVoice && stage === 'ready' && <Transcript audio={q.audio} />}
      {stage === 'ready' && (
        <button type="button" className="mt-btn mt-btn--main" onClick={begin}>
          <Mic size={18} aria-hidden="true" /> {q.audio && hasVoice ? 'Play the prompt' : 'Start'}
        </button>
      )}
      <p className="mt-hint" role="status">
        {stage === 'ready' && `You will have ${prepare ? `${length(prepare)} to prepare, then ` : ''}${length(seconds)} to speak.${q.audio && hasVoice ? ' The prompt plays once.' : ''}`}
        {stage === 'prompt' && 'Listen now.'}
        {stage === 'prepare' && 'Prepare your answer.'}
        {stage === 'talk' && (microphoneOn() ? 'Speak now. You are being recorded.' : 'Speak now.')}
        {stage === 'done' && 'Your answer is finished. Go on to the next one.'}
      </p>
      {(stage === 'prepare' || stage === 'talk') && (
        <>
          <p className="mt-big-clock" role="timer">{formatClock(left)}</p>
          <button type="button" className="mt-btn" onClick={() => (stage === 'talk' ? setStage('done') : go('talk'))}>{stage === 'talk' ? 'Finish my answer' : 'Start speaking now'}</button>
        </>
      )}
    </div>
  );
}
