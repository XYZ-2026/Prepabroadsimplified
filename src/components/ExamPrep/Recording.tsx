'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Volume2 } from 'lucide-react';
import type { Recording as RecordingData } from '@/content/examPrep/types';

const LANGUAGE = { 'en-GB': 'English', 'en-US': 'English', 'de-DE': 'German', 'ja-JP': 'Japanese' };

const onVoices = (cb: () => void) => {
  window.speechSynthesis?.addEventListener?.('voiceschanged', cb);
  return () => window.speechSynthesis?.removeEventListener?.('voiceschanged', cb);
};
/** Android writes "de_DE". An exact match comes first, then any voice of the same language. */
const voicesFor = (lang: string) => {
  const all = (window.speechSynthesis?.getVoices() ?? []).map((v) => ({ v, lang: v.lang.replace('_', '-') }));
  const exact = all.filter((x) => x.lang === lang);
  return (exact.length ? exact : all.filter((x) => x.lang.startsWith(lang.slice(0, 2)))).map((x) => x.v);
};

export function Transcript({ audio }: { audio: RecordingData }) {
  return audio.lines.map((l) => (
    <p key={l.text} lang={audio.lang}><strong>{l.who}:</strong> {l.text}</p>
  ));
}

export type RecordingState = 'playing' | 'played' | 'text';

interface Props {
  audio: RecordingData;
  /** How often it has been started in this sitting. */
  heard: number;
  onHeard: () => void;
  onState?: (state: RecordingState) => void;
}

/** Reads the script aloud. Returns a function that stops it. */
export function say(audio: RecordingData, onEnd: () => void, onFail: () => void): () => void {
  const synth = window.speechSynthesis;
  const voices = voicesFor(audio.lang);
  const speakers = [...new Set(audio.lines.map((l) => l.who))];
  let stopped = false;
  synth.cancel();
  // Short pieces, because some voices stop after about 15 seconds.
  const parts = audio.lines.flatMap((l) => {
    const n = speakers.indexOf(l.who);
    return l.text.split(/(?<=[.!?。？！])\s*/).filter(Boolean).map((text) => {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = audio.lang;
      u.voice = voices[n % voices.length];
      u.pitch = voices.length > n ? 1 : 1 + (n % 2 ? -0.3 : 0.2);
      u.rate = audio.slow ? 0.8 : 0.95;
      u.onerror = (e) => {
        if (stopped || e.error === 'canceled' || e.error === 'interrupted') return;
        stop();
        onFail();
      };
      return u;
    });
  });
  const stop = () => {
    stopped = true;
    spoken.delete(parts);
    synth.cancel();
  };
  parts[parts.length - 1].onend = () => {
    if (stopped) return;
    spoken.delete(parts);
    onEnd();
  };
  spoken.add(parts);
  parts.forEach((u) => synth.speak(u));
  return stop;
}
/** Chrome drops the end event of an utterance that nothing refers to. */
const spoken = new Set<SpeechSynthesisUtterance[]>();

export const useHasVoice = (lang: string) => useSyncExternalStore(onVoices, () => voicesFor(lang).length > 0);

/** Reads the script aloud with the browser's own voices. Without a voice for the language, it shows the script. */
export default function Recording({ audio, heard, onHeard, onState }: Props) {
  const hasVoice = useHasVoice(audio.lang);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const stop = useRef<() => void>(undefined);
  const allowed = audio.plays ?? 1;
  const left = allowed - heard;
  const asText = !hasVoice || failed;

  useEffect(() => () => stop.current?.(), []);

  if (asText) {
    return (
      <div>
        <p className="mt-hint">This browser has no {LANGUAGE[audio.lang]} voice, so read the script once instead.</p>
        <Transcript audio={audio} />
        {audio.first && <button type="button" className="mt-btn" onClick={() => onState?.('text')}>Show the questions</button>}
      </div>
    );
  }

  const play = () => {
    const finish = () => {
      setPlaying(false);
      onState?.('played');
    };
    stop.current = say(audio, finish, () => {
      setFailed(true);
      finish();
    });
    setPlaying(true);
    onState?.('playing');
    onHeard();
  };

  return (
    <div className="mt-recording">
      <button type="button" className="mt-btn mt-btn--main" disabled={playing || left <= 0} onClick={play}>
        <Volume2 size={18} aria-hidden="true" /> {playing ? 'Playing' : heard ? 'Play again' : 'Play the recording'}
      </button>
      <p className="mt-hint" role="status">
        {playing
          ? 'Listen now. You cannot pause.'
          : left <= 0
            ? 'You have used every play.'
            : audio.first
              ? 'You can play this once. What you have to answer appears when it ends.'
              : `Read the question first. You can play this ${left === 1 ? 'once' : 'twice'}.`}
      </p>
    </div>
  );
}
