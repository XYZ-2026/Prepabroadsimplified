'use client';

import { useRef, useState } from 'react';
import { Lock, X } from 'lucide-react';
import { KIT_FULL_PRICE, KIT_PRICE, rupees } from '@/content/examPrep/pricing';

/** Mock checkout. It takes no money and asks for no card details; a payment gateway replaces `pay` later. */
export default function BuyKit({ examId, examName }: { examId: string; examName: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  const pay = async () => {
    setBusy(true);
    setError(false);
    try {
      const res = await fetch('/api/exam-prep/mock-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ exam: examId }),
      });
      if (!res.ok) throw new Error(String(res.status));
      // The server decides what this page may hold, so ask it for the page again.
      window.location.reload();
    } catch {
      setBusy(false);
      setError(true);
    }
  };

  return (
    <>
      <button type="button" className="ep-btn ep-buy" onClick={() => dialog.current?.showModal()}>
        <Lock size={18} aria-hidden="true" /> Unlock for {rupees(KIT_PRICE)}
      </button>
      <dialog ref={dialog} className="ep-checkout" aria-labelledby="ep-checkout-title" onClick={(e) => e.target === e.currentTarget && !busy && e.currentTarget.close()}>
        <div>
          <header>
            <h2 id="ep-checkout-title">Checkout</h2>
            <button type="button" aria-label="Close checkout" disabled={busy} onClick={() => dialog.current?.close()}><X size={22} /></button>
          </header>
          <dl>
            <div><dt>Full {examName} kit</dt><dd>{rupees(KIT_FULL_PRICE)}</dd></div>
            <div><dt>Limited-time offer</dt><dd>−{rupees(KIT_FULL_PRICE - KIT_PRICE)}</dd></div>
            <div><dt>Total</dt><dd>{rupees(KIT_PRICE)}</dd></div>
          </dl>
          <p className="ep-checkout-demo">This is a demo payment. No money is taken, and the kit opens in this browser only.</p>
          <button type="button" className="ep-btn" disabled={busy} onClick={pay}>{busy ? 'Opening your kit…' : `Pay ${rupees(KIT_PRICE)} (demo)`}</button>
          <p role="alert">{error && 'The kit could not be opened. Check your connection and try again.'}</p>
        </div>
      </dialog>
    </>
  );
}
