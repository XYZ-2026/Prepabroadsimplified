'use client';

import { useState } from 'react';
import { X } from 'lucide-react';

const KEYS = ['C', '±', '√', '÷', '7', '8', '9', '×', '4', '5', '6', '−', '1', '2', '3', '+', '0', '.', '='];
const OPS: Record<string, (a: number, b: number) => number> = {
  '+': (a, b) => a + b,
  '−': (a, b) => a - b,
  '×': (a, b) => a * b,
  '÷': (a, b) => a / b,
};
const show = (n: number) => (Number.isFinite(n) ? String(Number(n.toPrecision(10))) : 'Error');

/** Four-function calculator with a square root. It works left to right, one operation at a time. */
export default function Calculator({ onClose }: { onClose: () => void }) {
  const [display, setDisplay] = useState('0');
  const [held, setHeld] = useState<{ value: number; op: string } | null>(null);
  const [fresh, setFresh] = useState(true);

  const press = (key: string) => {
    if (key === 'C' || display === 'Error') {
      setDisplay(/\d/.test(key) ? key : '0');
      setHeld(null);
      setFresh(!/\d/.test(key));
    } else if (/[\d.]/.test(key)) {
      if (fresh) setDisplay(key === '.' ? '0.' : key);
      else if (display.length < 12 && !(key === '.' && display.includes('.'))) setDisplay(display === '0' && key !== '.' ? key : display + key);
      setFresh(false);
    } else if (key === '±') {
      setDisplay(show(-Number(display)));
    } else if (key === '√') {
      setDisplay(show(Math.sqrt(Number(display))));
      setFresh(true);
    } else {
      // Pressing a second operator straight away replaces the first one.
      const value = held && !(fresh && key !== '=') ? OPS[held.op](held.value, Number(display)) : Number(display);
      setDisplay(show(value));
      setHeld(key === '=' ? null : { value, op: key });
      setFresh(true);
    }
  };

  return (
    <section className="mt-calc" aria-label="Calculator">
      <header>
        <span>Calculator</span>
        <button type="button" onClick={onClose} aria-label="Close calculator">
          <X size={18} />
        </button>
      </header>
      <output aria-live="polite">{display}</output>
      <div>
        {KEYS.map((k) => (
          <button key={k} type="button" onClick={() => press(k)} data-op={k in OPS || k === '=' || undefined}>
            {k}
          </button>
        ))}
      </div>
    </section>
  );
}
