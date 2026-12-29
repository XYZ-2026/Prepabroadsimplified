'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, ChevronLeft, ChevronRight, Circle, ExternalLink, Lock, X } from 'lucide-react';
import { LESSON_TYPES, type Lesson } from '@/content/examPrep/lessonTypes';
import { KIT_PRICE, rupees, unlockUrl } from '@/content/examPrep/pricing';
import { LESSON_ICON } from './lessonIcon';
import NotesCard from './NotesCard';

interface Props {
  examId: string;
  lessons: Lesson[];
  lesson: Lesson;
  done: Set<string>;
  onToggle: (key: string) => void;
  onOpen: (lesson: Lesson) => void;
  onClose: () => void;
}

/** Lesson window: video or written notes, the other lessons in the sub-topic, and what comes next. */
export default function LessonPlayer({ examId, lessons, lesson, done, onToggle, onOpen, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const siblings = lessons.filter((l) => l.topic === lesson.topic && l.subtopic === lesson.subtopic);
  const index = siblings.indexOf(lesson);
  const next = lessons[lessons.indexOf(siblings[siblings.length - 1]) + 1];
  const isDone = done.has(lesson.key);
  const Icon = LESSON_ICON[lesson.type];

  useEffect(() => {
    const el = dialog.current;
    if (el && !el.open) el.showModal();
    return () => el?.close();
  }, []);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    // Arrow keys move between answers inside the practice question.
    const inQuestion = e.target instanceof HTMLInputElement && e.key.startsWith('Arrow');
    if (inQuestion) return;
    if (e.key === 'ArrowLeft' && index > 0) onOpen(siblings[index - 1]);
    else if (e.key === 'ArrowRight' && index < siblings.length - 1) onOpen(siblings[index + 1]);
    else if (e.key.toLowerCase() === 'm' && !lesson.locked) onToggle(lesson.key);
  };

  return (
    <dialog
      ref={dialog}
      className="ep-player"
      aria-labelledby="ep-player-title"
      onKeyDown={onKeyDown}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="ep-player-box">
        <header>
          <p>{lesson.topic} <ChevronRight size={16} aria-hidden="true" /> <strong>{lesson.subtopic}</strong></p>
          <button type="button" onClick={onClose} aria-label="Close lesson"><X size={22} /></button>
        </header>
        <div className="ep-player-main">
          {lesson.notes ? <NotesCard key={lesson.key} {...lesson.notes} /> : <div className="ep-video">
            {lesson.locked ? (
              <div>
                <Lock size={40} aria-hidden="true" />
                <p>This lesson is in the full kit.</p>
                <Link href={unlockUrl(examId)} className="ep-btn">Unlock the kit for {rupees(KIT_PRICE)}</Link>
              </div>
            ) : lesson.video ? (
              <iframe
                key={lesson.key}
                src={`https://www.youtube-nocookie.com/embed/${lesson.video.youtubeId}`}
                title={lesson.title}
                allow="encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
              />
            ) : (
              <div>
                <Icon size={40} aria-hidden="true" />
                <p>This video has not been added yet.</p>
              </div>
            )}
          </div>}
          <h2 id="ep-player-title">{lesson.title}</h2>
          <p className="ep-player-pos">{LESSON_TYPES.find((t) => t.id === lesson.type)!.label}, lesson {index + 1} of {siblings.length}{lesson.video && <>. By {lesson.video.teacher}, {lesson.video.duration}</>}</p>
          <div className="ep-player-actions">
            {!lesson.locked && <button type="button" className="ep-mark" aria-pressed={isDone} onClick={() => onToggle(lesson.key)}>
              {isDone ? <Check size={18} aria-hidden="true" /> : <Circle size={18} aria-hidden="true" />} {isDone ? 'Done' : 'Mark as done'}
            </button>}
            {lesson.video && (
              <a href={`https://www.youtube.com/watch?v=${lesson.video.youtubeId}`} target="_blank" rel="noopener noreferrer">
                YouTube <ExternalLink size={16} aria-hidden="true" />
              </a>
            )}
            <span>
              <button type="button" disabled={index === 0} onClick={() => onOpen(siblings[index - 1])} aria-label="Previous lesson"><ChevronLeft size={20} /></button>
              <button type="button" disabled={index === siblings.length - 1} onClick={() => onOpen(siblings[index + 1])} aria-label="Next lesson"><ChevronRight size={20} /></button>
            </span>
          </div>
          <p className="ep-player-keys">Arrow keys switch lesson, {!lesson.locked && 'M marks it done, '}Esc closes.</p>
        </div>
        <aside>
          <h3>In this sub-topic</h3>
          <ul>
            {siblings.map((l) => {
              const LIcon = l.locked ? Lock : LESSON_ICON[l.type];
              return (
                <li key={l.key}>
                  <button type="button" aria-current={l === lesson || undefined} onClick={() => onOpen(l)}>
                    <LIcon size={20} aria-hidden="true" />
                    <span>{l.title}{l.locked && <span className="sr-only"> (locked)</span>}</span>
                    {done.has(l.key) && <Check size={18} aria-label="Done" />}
                  </button>
                </li>
              );
            })}
          </ul>
          {next && (
            <button type="button" className="ep-player-next" onClick={() => onOpen(next)}>
              <span>Up next: {next.subtopic}</span> <ArrowRight size={18} aria-hidden="true" />
            </button>
          )}
        </aside>
      </div>
    </dialog>
  );
}
