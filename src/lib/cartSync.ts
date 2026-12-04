import { useCallback, useEffect, useRef, useState } from 'react';
import { REFRESH_MS, send } from './tower';

/**
 * Panier en cours envoyé à la tour (`POST /api/orders`, `type: 'panier'`), comme l'application
 * (lib/cartSync.ts) : l'équipe voit les paniers et peut aider le client à finaliser.
 *  - l'état COMPLET du panier est envoyé ; renvoyer le même état ne change rien côté tour ;
 *  - 3 s après la dernière modification, et quand l'onglet passe en arrière-plan ;
 *  - panier vidé (commande passée, lignes retirées) : envoi avec `lines: []` ;
 *  - échec réseau : seul le dernier état est gardé, renvoyé à la relecture suivante (60 s).
 * Les prix ne sont qu'indicatifs : la tour les recalcule d'après son catalogue.
 * Sans compte, rien n'est envoyé (la tour exige l'identifiant et le secret du compte).
 */
export const CART_DELAY_MS = 3000;

export type CartTime = { addedAt: string; updatedAt: string };

export type CartAccount = {
  id: string;
  secret: string;
  name: string;
  type: 'particulier' | 'pro';
  activity: string | null;
  company: string;
  phone: string;
  email: string;
  whatsapp: string;
  country: string;
};

export type CartLineInfo = {
  productId: string;
  product: string;
  formatLabel: string | null;
  unit: 'kg' | 'unit';
  noun: [string, string] | null;
  unitPrice: number | null;
  currency: string;
};

/** Même document que `buildCartPayload` de l'application. */
export function buildCartPayload(input: {
  account: CartAccount;
  cart: Record<string, number>;
  times: Record<string, CartTime>;
  infoOf: (lineId: string) => CartLineInfo | null;
  totals: { currency: string; amount: number }[];
  country: string;
  incoterm: 'EXW' | 'FOB';
  updatedAt: string;
}) {
  const { account, cart, times, infoOf, updatedAt } = input;
  return {
    type: 'panier',
    version: 1,
    account,
    country: input.country,
    incoterm: input.incoterm,
    lines: Object.entries(cart).map(([lineId, qty]) => {
      const info = infoOf(lineId);
      const t = times[lineId];
      return {
        lineId,
        productId: info?.productId ?? lineId.split(':')[0],
        product: info?.product ?? lineId.split(':')[0],
        formatLabel: info?.formatLabel ?? null,
        mode: null,
        quantity: qty,
        unit: info?.unit ?? 'kg',
        unitNoun: info?.noun ?? null,
        unitPrice: info?.unitPrice ?? null,
        currency: info?.currency ?? 'EUR',
        addedAt: t?.addedAt ?? updatedAt,
        updatedAt: t?.updatedAt ?? updatedAt,
      };
    }),
    totals: input.totals,
    updatedAt,
  };
}

/** Envoie `payload` (ou rien s'il est `null`) selon les règles ci-dessus. */
export function useCartSync(payload: object | null) {
  const pending = useRef<string | null>(null);
  const sent = useRef<string | null>(null);
  const busy = useRef(false);
  // Relance du minuteur quand le panier a changé pendant un envoi.
  const [kick, setKick] = useState(0);
  const text = payload ? JSON.stringify(payload) : null;

  const flush = useCallback(async () => {
    const next = pending.current;
    if (!next || next === sent.current || busy.current) return;
    busy.current = true;
    let ok = false;
    try {
      ok = (await send(JSON.parse(next))) === 'sent';
      if (ok) sent.current = next;
    } finally {
      busy.current = false;
    }
    // Le panier a changé pendant l'envoi : le nouvel état part 3 s plus tard, pas à la relecture de 60 s.
    if (ok && pending.current && pending.current !== sent.current) setKick((k) => k + 1);
  }, []);

  // 3 s après la dernière modification.
  useEffect(() => {
    pending.current = text;
    if (!text) return undefined;
    const timer = window.setTimeout(flush, CART_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [text, flush, kick]);

  // Onglet caché ou fermé : envoi immédiat ; relecture régulière : renvoi après un échec.
  useEffect(() => {
    const every = window.setInterval(flush, REFRESH_MS);
    const onHide = () => document.visibilityState === 'hidden' && flush();
    document.addEventListener('visibilitychange', onHide);
    return () => {
      window.clearInterval(every);
      document.removeEventListener('visibilitychange', onHide);
    };
  }, [flush]);
}
