import { useMemo } from 'react';
import { useStore } from '../../store/StoreContext';
import { money } from '../../lib/format';
import { resolveOffer } from '../../lib/rules';
import { COUNTRIES } from '../../lib/countries';
import type { Tracked } from '../../lib/follow';
import type { Ware } from '../../lib/suivi/geometry';
import { isFreshFruit, isLive, transportOf, type Step, type Transport } from '../../lib/suivi/model';
import { asset } from '../../lib/suivi/assets';

/**
 * Une commande (particuliers) ou une demande (pros), prête pour les pages « En cours » et
 * « Historique ». Les deux espaces ne sont jamais mêlés : un particulier ne voit que ses
 * commandes, un pro que ses demandes. Statut et dates : ceux de la tour, sinon ceux de l'envoi.
 */
/** « 3 sachets » dit déjà « Sachet » : l'emballage n'est pas répété entre parenthèses. */
const plain = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const impliedBy = (qtyText: string, label: string) => plain(qtyText).includes(plain(label).replace(/s$/, ''));

export type OrderItem = {
  ref: string;
  pro: boolean;
  status: Step;
  /** Étape lisible d'une demande pro (« En discussion »…). */
  stageLabel?: string;
  createdAt: string;
  /** Heure de chaque étape franchie. */
  times: Partial<Record<Step, string>>;
  wares: Ware[];
  fresh: boolean;
  transport: Transport;
  thumb: string;
  lines: { key: string; text: string; amount: string }[];
  total: string;
  facts: [string, string][];
  note: string;
  tracked?: Tracked;
  /** Produits encore au catalogue : « Recommander » les remet dans le panier (ou la demande). */
  canReorder: boolean;
  reorder: () => void;
};

const DEMO_MANGO = (i: number) => asset.mango(i % 6);

function timesOf(createdAt: string, tracked?: Tracked): Partial<Record<Step, string>> {
  const out: Partial<Record<Step, string>> = { attente: createdAt };
  for (const n of tracked?.notifications ?? []) if (n.at && !out[n.status]) out[n.status] = n.at;
  if (tracked && !out[tracked.status]) out[tracked.status] = tracked.statusAt;
  return out;
}

export function useOrderItems(): OrderItem[] {
  const { isPro, orders, proRequests, tracking, catalog, resolveLine, cart, setQty, account, country, incoterm } = useStore();
  // « Recommander » remet les quantités de la commande, sans jamais les ajouter : deux appuis ne doublent rien.
  const atLeast = (lineId: string, qty: number) => setQty(lineId, Math.max(cart[lineId] ?? 0, qty));
  return useMemo(() => {
    if (!isPro) {
      return orders.map((o): OrderItem => {
        const t = tracking[o.reference];
        const wares: Ware[] = o.lines.map((l, i) => ({ key: l.id, src: l.image || DEMO_MANGO(i), qty: l.qty, fresh: isFreshFruit(catalog.byId[l.productId]?.category, !!l.formatLabel) }));
        const reorderable = o.lines.length > 0 && o.lines.every((l) => resolveLine(l.id)?.price != null);
        const place = COUNTRIES.find((c) => c.code === o.country)?.name ?? o.country;
        return {
          ref: o.reference,
          pro: false,
          status: t?.status ?? o.status,
          createdAt: o.createdAt,
          times: timesOf(o.createdAt, t),
          wares,
          fresh: wares.some((w) => w.fresh),
          transport: transportOf({ transport: t?.transport, country: o.country }),
          thumb: o.lines[0]?.image || DEMO_MANGO(0),
          lines: o.lines.map((l) => ({ key: l.id, text: `${l.qtyText} · ${l.name}${l.formatLabel && !impliedBy(l.qtyText, l.formatLabel) ? ` (${l.formatLabel})` : ''}`, amount: money(l.lineTotal, l.currency) })),
          total: o.totalsByCurrency.map((x) => money(x.amount, x.currency)).join(' + '),
          facts: [
            ['Paiement', o.payment],
            ['Livraison', [o.address?.details, o.address?.city, place].filter(Boolean).join(', ')],
            ...(o.transportCost > 0 ? ([['Transport', money(o.transportCost, o.totalsByCurrency[0]?.currency ?? 'EUR')]] as [string, string][]) : []),
          ],
          note: '',
          tracked: t,
          canReorder: reorderable,
          reorder: () => o.lines.forEach((l) => atLeast(l.id, l.qty)),
        };
      });
    }
    return proRequests.map((r): OrderItem => {
      const t = tracking[r.reference];
      const lines = r.lines && r.lines.length > 0 ? r.lines : [{ productId: r.productId, name: r.productName, mode: r.mode, qtyText: r.qtyText, unitPrice: null, total: null }];
      const wares: Ware[] = lines.map((l, i) => {
        const p = catalog.byId[l.productId];
        return { key: `${l.productId}:${i}`, src: p?.image || DEMO_MANGO(i), qty: 1, fresh: isFreshFruit(p?.category, p?.packed) };
      });
      const containers = lines.some((l) => l.mode === 'bateau');
      return {
        ref: r.reference,
        pro: true,
        status: t?.status ?? (r.status === 'livree' ? 'livree' : r.status === 'annulee' ? 'annulee' : r.status === 'contrat' ? 'confirmee' : r.status === 'preparation' ? 'preparation' : r.status === 'livraison' ? 'expediee' : 'attente'),
        stageLabel: t?.stageLabel,
        createdAt: r.createdAt,
        times: timesOf(r.createdAt, t),
        wares,
        fresh: wares.some((w) => w.fresh),
        transport: transportOf({ transport: t?.transport, containers, country: account?.country || country || '' }),
        thumb: wares[0]?.src ?? DEMO_MANGO(0),
        lines: lines.map((l, i) => ({ key: `${l.productId}:${i}`, text: `${l.qtyText} · ${l.name} · ${l.mode === 'avion' ? 'Avion' : l.mode === 'bateau' ? 'Bateau' : 'Standard'}`, amount: l.total === null ? 'Prix à confirmer' : money(l.total, r.currency ?? 'EUR') })),
        total: (() => {
          const sum = lines.reduce((s, l) => s + (l.total ?? 0), 0);
          return sum > 0 ? money(sum, r.currency ?? 'EUR') : 'Prix à confirmer';
        })(),
        facts: [['Incoterm', r.incoterm]],
        note: r.note,
        tracked: t,
        canReorder: lines.every((l) => (catalog.byId[l.productId]?.wholesale?.length ?? 0) > 0),
        reorder: () =>
          lines.forEach((l) => {
            const p = catalog.byId[l.productId];
            const offer = p?.wholesale?.find((w) => (w.mode ?? null) === (l.mode ?? null)) ?? p?.wholesale?.[0];
            if (!p || !offer) return;
            const line = resolveOffer(offer, catalog.rules, incoterm);
            if (line.min > 0) atLeast(`${p.id}@${line.mode ?? 'standard'}`, line.min);
          }),
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `atLeast` ne dépend que de `cart` et `setQty`
  }, [isPro, orders, proRequests, tracking, catalog, resolveLine, cart, setQty, account, country, incoterm]);
}

const DAY = 24 * 3600 * 1000;

/** Commandes visibles sur « En cours » : pas encore livrées, ou livrées depuis moins de 24 h. */
export function isOnLivePage(o: OrderItem, now = Date.now()) {
  if (isLive(o.status)) return true;
  if (o.status !== 'livree') return false;
  const at = new Date(o.times.livree ?? o.tracked?.statusAt ?? 0).getTime();
  return now - at < DAY;
}

