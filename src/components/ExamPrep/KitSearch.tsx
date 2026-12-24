'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';
import { EXAMS, examUrl, sectionUrl } from '@/content/examPrep/exams';
import { slugify } from '@/content/examPrep/lessonTypes';

interface Hit {
  group: 'Exams' | 'Sections' | 'Topics' | 'Sub-topics';
  label: string;
  where: string;
  href: string;
}

const HITS: Hit[] = EXAMS.flatMap((e) => [
  { group: 'Exams' as const, label: `${e.name} prep kit`, where: e.usedFor, href: examUrl(e.id) },
  ...e.sections.flatMap((s) => [
    { group: 'Sections' as const, label: s.name, where: e.name, href: sectionUrl(e.id, s.id) },
    ...s.topics.flatMap((t) => [
      { group: 'Topics' as const, label: t.name, where: `${e.name}, ${s.name}`, href: `${sectionUrl(e.id, s.id)}#${slugify(t.name)}` },
      ...t.subtopics.map((name) => ({ group: 'Sub-topics' as const, label: name, where: `${e.name}, ${s.name}`, href: `${sectionUrl(e.id, s.id)}?q=${encodeURIComponent(name)}` })),
    ]),
  ]),
]);
const GROUPS: Hit['group'][] = ['Exams', 'Sections', 'Topics', 'Sub-topics'];

/** Search across every exam, opened with the button or Ctrl/Cmd + K. */
export default function KitSearch() {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);

  const hits = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    const found = words.length ? HITS.filter((h) => words.every((w) => `${h.label} ${h.where}`.toLowerCase().includes(w))) : HITS.filter((h) => h.group === 'Exams' || h.group === 'Sections');
    return GROUPS.flatMap((g) => found.filter((h) => h.group === g).slice(0, words.length ? 6 : 20));
  }, [query]);

  const open = () => {
    setQuery('');
    setActive(0);
    if (!dialog.current?.open) dialog.current?.showModal();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        // The lesson player is also a modal: leave it alone while it is open.
        if (!document.querySelector('dialog[open]')) open();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const go = (hit?: Hit) => {
    if (!hit) return;
    dialog.current?.close();
    router.push(hit.href);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
    if (step && hits.length) {
      e.preventDefault();
      const next = (active + step + hits.length) % hits.length;
      setActive(next);
      document.getElementById(`ep-hit-${next}`)?.scrollIntoView({ block: 'nearest' });
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      go(hits[active]);
    }
  };

  return (
    <>
      <button type="button" className="ep-search-open" onClick={open} aria-label="Search the prep kit">
        <Search size={18} aria-hidden="true" /> <span>Search</span> <kbd>Ctrl K</kbd>
      </button>
      <dialog ref={dialog} className="ep-search" aria-label="Search the prep kit" onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
        <div>
          <label>
            <Search size={20} aria-hidden="true" />
            <input
              autoFocus
              type="text"
              role="combobox"
              aria-label="Search exams, sections and topics"
              aria-expanded="true"
              aria-controls="ep-hits"
              aria-activedescendant={hits.length ? `ep-hit-${active}` : undefined}
              placeholder="Search exams, sections and topics"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActive(0);
              }}
              onKeyDown={onKeyDown}
            />
          </label>
          <div id="ep-hits" role="listbox" aria-label="Results">
            {GROUPS.map((g) => {
              const group = hits.filter((h) => h.group === g);
              if (!group.length) return null;
              return (
                <div key={g} role="group" aria-label={g}>
                  <p>{g}</p>
                  {group.map((h) => {
                    const i = hits.indexOf(h);
                    return (
                      <div key={h.href} id={`ep-hit-${i}`} role="option" aria-selected={i === active} onMouseMove={() => setActive(i)} onClick={() => go(h)}>
                        <span>{h.label}</span>
                        <span>{h.where}</span>
                      </div>
                    );
                  })}
                </div>
              );
            })}
            {!hits.length && <p>Nothing matches “{query}”. Try a shorter word.</p>}
          </div>
        </div>
      </dialog>
    </>
  );
}
