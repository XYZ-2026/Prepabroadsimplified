'use client';

import { useCallback, useSyncExternalStore } from 'react';

/** Small JSON values kept in this browser. Replace with the student's account once there is an API. */
const EVENT = 'clarvo-exam-prep';

export const DONE_KEY = 'clarvo-exam-prep-done';
export const RESULTS_KEY = 'clarvo-exam-prep-results';

export interface SavedResult {
  mock: string;
  startedAt: number;
  correct: number;
  total: number;
}

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function parse<T>(raw: string | null): T[] {
  try {
    const value = JSON.parse(raw ?? '[]');
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

export const readList = <T,>(key: string) => parse<T>(read(key));

export function writeList<T>(key: string, list: T[]) {
  try {
    localStorage.setItem(key, JSON.stringify(list));
  } catch {
    // Storage can be full or blocked. The page still works, it just will not remember.
  }
  window.dispatchEvent(new Event(EVENT));
}

const subscribe = (onChange: () => void) => {
  window.addEventListener(EVENT, onChange);
  window.addEventListener('storage', onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener('storage', onChange);
  };
};

export function useStoredList<T>(key: string): T[] {
  const raw = useSyncExternalStore(subscribe, useCallback(() => read(key), [key]), () => null);
  return parse<T>(raw);
}

/** Lesson keys marked as done in this browser. */
export function useDone() {
  const list = useStoredList<string>(DONE_KEY);
  const toggle = (key: string) => {
    const now = readList<string>(DONE_KEY);
    writeList(DONE_KEY, now.includes(key) ? now.filter((k) => k !== key) : [...now, key]);
  };
  return { done: new Set(list), toggle };
}
