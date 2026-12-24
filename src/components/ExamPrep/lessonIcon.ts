import { Lightbulb, Repeat, Target, type LucideIcon } from 'lucide-react';
import type { LessonType } from '@/content/examPrep/lessonTypes';

export const LESSON_ICON: Record<LessonType, LucideIcon> = { concept: Lightbulb, practice: Target, revision: Repeat };
