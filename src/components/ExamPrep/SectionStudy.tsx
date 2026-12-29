'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Check, ChevronDown, EyeOff, Lock, Search } from 'lucide-react';
import type { Exam, SyllabusSection } from '@/content/examPrep/types';
import { mockUrl } from '@/content/examPrep/exams';
import { KIT_PRICE, rupees, unlockUrl } from '@/content/examPrep/pricing';
import { LESSON_TYPES, slugify, type Lesson } from '@/content/examPrep/lessonTypes';
import LessonPlayer from './LessonPlayer';
import type { MockSummary } from './MockList';
import Ring, { percent } from './Ring';
import { LESSON_ICON } from './lessonIcon';
import { useDone } from './store';

/** Changes the address without a page load. Next keeps useSearchParams in step with it. */
function setParam(name: string, value: string | null, push = false) {
  const url = new URL(window.location.href);
  if (value) url.searchParams.set(name, value);
  else url.searchParams.delete(name);
  if (push) window.history.pushState(null, '', url);
  else window.history.replaceState(null, '', url);
}

export default function SectionStudy({ exam, section, lessons, mocks, owned }: { exam: Exam; section: SyllabusSection; lessons: Lesson[]; mocks: MockSummary[]; owned: boolean }) {
  const params = useSearchParams();
  const { done, toggle } = useDone();
  const [hideDone, setHideDone] = useState(false);
  const [open, setOpen] = useState<Set<string>>(() => new Set([section.topics[0].subtopics[0]]));

  const query = params.get('q') ?? '';
  const type = LESSON_TYPES.find((t) => t.id === params.get('type'))?.id ?? null;
  const playing = lessons.find((l) => l.slug === params.get('lesson'));

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = (l: Lesson) => words.every((w) => `${l.topic} ${l.subtopic} ${l.title} ${l.video?.teacher ?? ''}`.toLowerCase().includes(w)) && !(hideDone && done.has(l.key));
  const found = lessons.filter(matches);
  const shown = found.filter((l) => !type || l.type === type);
  const filtering = words.length > 0 || !!type || hideDone;

  const doneCount = lessons.filter((l) => done.has(l.key)).length;
  const value = percent(doneCount, lessons.length);
  const subtopics = section.topics.reduce((n, t) => n + t.subtopics.length, 0);
  const missing = lessons.some((l) => !l.video && !l.notes && !l.locked);
  const openCount = lessons.filter((l) => !l.locked).length;

  const clear = () => {
    setHideDone(false);
    setParam('q', null);
    setParam('type', null);
  };
  const toggleOpen = (name: string) => {
    const next = new Set(open);
    if (!next.delete(name)) next.add(name);
    setOpen(next);
  };

  return (
    <div className="ep-wrap ep-study">
      <header className="ep-study-head">
        <div>
          <h1>{section.name}</h1>
          <p>
            <strong>{section.topics.length}</strong> {section.topics.length === 1 ? 'topic' : 'topics'}, <strong>{subtopics}</strong> sub-topics, <strong>{lessons.length}</strong> lessons
          </p>
          <p>In the exam: {section.length}</p>
        </div>
        <div className="ep-study-progress">
          <Ring value={value} size={88} />
          <p><strong>{value}%</strong> done<br /><span>{doneCount} of {lessons.length} lessons</span></p>
        </div>
      </header>

      {!owned && (
        <div className="ep-locked-bar">
          <Lock size={22} aria-hidden="true" />
          <p><strong>{openCount} of {lessons.length} lessons here are free.</strong> The rest come with the full {exam.name} kit.</p>
          <Link href={unlockUrl(exam.id)} className="ep-btn">Unlock for {rupees(KIT_PRICE)}</Link>
        </div>
      )}

      <div className="ep-filters" role="region" aria-label="Filter lessons">
        <div>
          {LESSON_TYPES.map((t) => {
            const Icon = LESSON_ICON[t.id];
            return (
              <button key={t.id} type="button" aria-pressed={type === t.id} onClick={() => setParam('type', type === t.id ? null : t.id)}>
                <Icon size={18} aria-hidden="true" /> {t.label} <span>{found.filter((l) => l.type === t.id).length}</span>
              </button>
            );
          })}
          <button type="button" aria-pressed={hideDone} onClick={() => setHideDone(!hideDone)}>
            <EyeOff size={18} aria-hidden="true" /> Hide done
          </button>
        </div>
        <label>
          <Search size={18} aria-hidden="true" />
          <input type="search" aria-label="Search lessons in this section" placeholder="Search this section" value={query} onChange={(e) => setParam('q', e.target.value)} />
        </label>
      </div>
      <p className="ep-filter-status" role="status">
        {filtering && <>{shown.length} of {lessons.length} lessons <button type="button" onClick={clear}>Clear filters</button></>}
      </p>

      <div className="ep-study-cols">
        <div className="ep-topics">
          {section.topics.map((topic) => {
            const rows = topic.subtopics
              .map((name) => ({ name, items: shown.filter((l) => l.topic === topic.name && l.subtopic === name) }))
              .filter((r) => r.items.length);
            if (!rows.length) return null;
            return (
              <section key={topic.name} id={slugify(topic.name)}>
                <h2>{topic.name}</h2>
                <ul>
                  {rows.map(({ name, items }) => {
                    const expanded = filtering || open.has(name);
                    const id = `lessons-${slugify(name)}`;
                    return (
                      <li key={name}>
                        <button type="button" className="ep-row" aria-expanded={expanded} aria-controls={id} disabled={filtering} onClick={() => toggleOpen(name)}>
                          <strong>{name}</strong>
                          <span className="ep-row-icons" aria-hidden="true">
                            {items.map((l) => <LessonDot key={l.key} lesson={l} done={done.has(l.key)} />)}
                          </span>
                          <span className="ep-row-count">{items.filter((l) => done.has(l.key)).length} of {items.length} done</span>
                          <ChevronDown size={20} aria-hidden="true" />
                        </button>
                        {expanded && (
                          <ul id={id} className="ep-lessons">
                            {items.map((l) => <LessonCard key={l.key} lesson={l} done={done.has(l.key)} onOpen={() => setParam('lesson', l.slug, true)} />)}
                          </ul>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
          {!shown.length && (
            <div className="ep-empty">
              <h2>No lessons match</h2>
              <p>Try a shorter search, or clear the filters to see the whole section.</p>
              <button type="button" className="ep-btn" onClick={clear}>Clear filters</button>
            </div>
          )}
        </div>

        <aside className="ep-side">
          <nav aria-label="Topics">
            <h2>Topics</h2>
            <ul>
              {section.topics.map((t) => {
                const mine = lessons.filter((l) => l.topic === t.name);
                const p = percent(mine.filter((l) => done.has(l.key)).length, mine.length);
                return (
                  <li key={t.name}>
                    <a href={`#${slugify(t.name)}`}><Ring value={p} /> <span>{t.name}</span> <span>{p}%</span></a>
                  </li>
                );
              })}
            </ul>
          </nav>
          <section>
            <h2>{exam.name} mock tests</h2>
            <p>Full screen and timed, best on a laptop or desktop.</p>
            <ul className="ep-side-mocks">
              {mocks.map((m) => (
                <li key={m.id}>
                  <Link href={mockUrl(m.examId, m.id)}>{m.name}</Link>
                  <span>{m.questions} questions, {Math.round(m.minutes)} min{!owned && (m.free ? ', free' : ', in the full kit')}</span>
                </li>
              ))}
            </ul>
          </section>
          {section.official && (
            <section>
              <h2>Official material</h2>
              <p>Free, from the people who set the exam.</p>
              <ul className="ep-side-mocks">
                {section.official.map((r) => (
                  <li key={r.url}><a href={r.url} target="_blank" rel="noopener noreferrer">{r.label}</a></li>
                ))}
              </ul>
            </section>
          )}
          <p className="ep-side-note">
            {missing ? 'Videos are still being added. You can already use the outline to plan and track your study. ' : 'Videos are by independent teachers and play from YouTube. '}
            Your progress is saved on this device.
          </p>
        </aside>
      </div>

      {playing && (
        <LessonPlayer
          examId={exam.id}
          lessons={lessons}
          lesson={playing}
          done={done}
          onToggle={toggle}
          onOpen={(l) => setParam('lesson', l.slug)}
          onClose={() => setParam('lesson', null)}
        />
      )}
    </div>
  );
}

function LessonDot({ lesson, done }: { lesson: Lesson; done: boolean }) {
  const Icon = lesson.locked ? Lock : done ? Check : LESSON_ICON[lesson.type];
  return <span data-done={done || undefined} data-locked={lesson.locked ? true : undefined}><Icon size={16} /></span>;
}

function LessonCard({ lesson, done, onOpen }: { lesson: Lesson; done: boolean; onOpen: () => void }) {
  const Icon = lesson.locked ? Lock : LESSON_ICON[lesson.type];
  return (
    <li data-locked={lesson.locked ? true : undefined}>
      <button type="button" onClick={onOpen}>
        <span className="ep-thumb" data-type={lesson.type}>
          {lesson.video ? (
            <img src={`https://i.ytimg.com/vi/${lesson.video.youtubeId}/mqdefault.jpg`} alt="" loading="lazy" />
          ) : (
            <Icon size={30} aria-hidden="true" />
          )}
          <span>{lesson.locked ? lesson.locked.length : lesson.video ? lesson.video.duration : lesson.notes ? 'Notes' : 'Coming soon'}</span>
        </span>
        <strong>{lesson.title}</strong>
        {lesson.video && <span className="ep-card-teacher">{lesson.video.teacher}</span>}
        <span className="ep-card-type">{LESSON_TYPES.find((t) => t.id === lesson.type)!.label}{lesson.locked && <b>Locked</b>}{done && !lesson.locked && <em><Check size={16} aria-hidden="true" /> Done</em>}</span>
      </button>
    </li>
  );
}
