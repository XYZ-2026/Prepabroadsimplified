import { X } from 'lucide-react';

/** The Desmos calculator set up for College Board tests, which has some features switched off. */
const DESMOS = 'https://www.desmos.com/testing/collegeboard/graphing';
export const GRAPH_ID = 'mt-graph-frame';

/** Stays mounted while hidden, so closing it does not clear the student's graphs. */
export default function GraphingCalculator({ hidden, onClose }: { hidden: boolean; onClose: () => void }) {
  return (
    <section className="mt-graph" aria-label="Graphing calculator" hidden={hidden}>
      <header>
        <span>Graphing calculator</span>
        <button type="button" onClick={onClose} aria-label="Close calculator">
          <X size={18} />
        </button>
      </header>
      <div>
        <p>Loading the calculator. It needs an internet connection.</p>
        {/* The sandbox stops links inside the calculator from opening new windows. */}
        <iframe id={GRAPH_ID} src={DESMOS} title="Desmos graphing calculator" sandbox="allow-scripts allow-same-origin" referrerPolicy="no-referrer" />
      </div>
    </section>
  );
}
