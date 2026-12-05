import { useEffect, useRef, useState } from 'react';
import { useAnimate } from 'framer-motion';
import { useStore } from '../../store/StoreContext';
import { round2 } from '../../lib/rules';
import { flightsPending, onLand } from '../../lib/flight';

export type CartTotal = { currency: string; amount: number };

/**
 * Ce que montre le panier (barre du bas ou panier du haut de la fiche) : le compte et les totaux,
 * mis à jour quand le produit qui vole tombe dedans, pas avant ; le sac rebondit à l'arrivée.
 * Pros : montant indicatif de la demande. Devises jamais additionnées.
 */
/** `firstAtOnce` : premier article affiché sans attendre (la barre du bas monte alors, jamais avec « 0 »). */
export function useShownCart(firstAtOnce = false) {
  const { cartCount, isPro, cartLines, resolveRequestLine, subtotalsByCurrency } = useStore();
  const totals: CartTotal[] = isPro
    ? (() => {
        const m = new Map<string, number>();
        for (const l of cartLines) {
          const r = resolveRequestLine(l.id);
          if (r && r.unitPrice !== null) m.set(r.currency, round2((m.get(r.currency) ?? 0) + r.unitPrice * l.qty));
        }
        return [...m].map(([currency, amount]) => ({ currency, amount }));
      })()
    : subtotalsByCurrency;

  const real = { count: cartCount, totals };
  const latest = useRef(real);
  useEffect(() => {
    latest.current = real;
  });
  const [shown, setShown] = useState(real);
  const key = `${cartCount}|${totals.map((t) => `${t.currency}${t.amount}`).join(',')}`;
  useEffect(() => {
    setShown((prev) => (!flightsPending() || (firstAtOnce && prev.count === 0) ? latest.current : prev));
  }, [key, firstAtOnce]);

  const [bag, animateBag] = useAnimate<HTMLSpanElement>();
  useEffect(
    () =>
      onLand(() => {
        setShown(latest.current);
        if (bag.current) animateBag(bag.current, { scale: [1, 1.28, 1], rotate: [0, -8, 0] }, { duration: 0.42, ease: [0.34, 1.56, 0.64, 1] });
      }),
    [animateBag, bag],
  );
  return { shown, bag, isPro, label: isPro ? 'Ma demande' : 'Mon panier' };
}
