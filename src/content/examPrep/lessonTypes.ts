/** Safe to import in the browser: no study content here. */
import type { StudyUnit } from './study/types';

export type LessonType = 'concept' | 'practice' | 'revision';

export const LESSON_TYPES: { id: LessonType; label: string }[] = [
  { id: 'concept', label: 'Concept' },
  { id: 'practice', label: 'Practice' },
  { id: 'revision', label: 'Revision' },
];

export interface LessonVideo {
  youtubeId: string;
  title: string;
  teacher: string;
  /** Shown as written, e.g. "28:10". */
  duration: string;
}

export type LessonNotes = Pick<StudyUnit, 'notes' | 'trap' | 'question'>;

export interface Lesson {
  /** Unique within the section, used in the address bar. */
  slug: string;
  /** Unique across the kit, used to save progress. */
  key: string;
  type: LessonType;
  title: string;
  topic: string;
  subtopic: string;
  video?: LessonVideo;
  notes?: LessonNotes;
  /** Set when the kit has not been bought. The video and notes are then left out. */
  locked?: { length: string };
}

export const slugify = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
