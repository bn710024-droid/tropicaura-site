import { useEffect, useRef, useState } from 'react';
import { animate } from 'framer-motion';
import { money } from '../../lib/format';

/** Total qui défile (29,48 → 32,43 → … → 45,97) au lieu de sauter : 600 ms, freinage doux. */
export function Rolling({ value, currency }: { value: number; currency: string }) {
  const [shown, setShown] = useState(value);
  const prev = useRef(value);
  useEffect(() => {
    const from = prev.current;
    prev.current = value;
    if (from === value) return;
    const ctl = animate(from, value, { duration: 0.6, ease: [0.22, 1, 0.36, 1], onUpdate: setShown });
    return () => ctl.stop();
  }, [value]);
  return <span className="tabular-nums">{money(shown, currency)}</span>;
}

/** Totaux du panier ou de la demande, une devise après l'autre (jamais additionnées). */
export function Totals({ totals, count }: { totals: { currency: string; amount: number }[]; count: number }) {
  if (totals.length === 0) return <>{`${count} offre${count > 1 ? 's' : ''}`}</>;
  return (
    <>
      {totals.map((t, i) => (
        <span key={t.currency}>
          {i > 0 && ' + '}
          <Rolling value={t.amount} currency={t.currency} />
        </span>
      ))}
    </>
  );
}
