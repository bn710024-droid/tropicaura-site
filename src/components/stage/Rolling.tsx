import { useEffect, useRef, useState } from 'react';
import { animate } from 'framer-motion';
import { money } from '../../lib/format';
import { useT } from '../../i18n';

/** Total qui défile (29,48 → 32,43 → … → 45,97) au lieu de sauter : 600 ms, freinage doux. */
export function Rolling({ value, currency, start = value }: { value: number; currency: string; start?: number }) {
  const [shown, setShown] = useState(start);
  const prev = useRef(start);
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
  // Barre montée vide (premier ajout, produit encore en l'air) : le total partira de 0 à l'arrivée.
  const [fromZero] = useState(count === 0);
  const { t } = useT();
  if (count === 0) return <>{' '}</>;
  if (totals.length === 0) return <>{t.cart.offers(count)}</>;
  return (
    <>
      {totals.map((t, i) => (
        <span key={t.currency}>
          {i > 0 && ' + '}
          <Rolling value={t.amount} currency={t.currency} start={fromZero ? 0 : t.amount} />
        </span>
      ))}
    </>
  );
}
