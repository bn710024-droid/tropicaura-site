// Outils d'affichage et de saisie des quantités. Les prix, devises, emballages, offres et pays
// viennent TOUS de la tour (catalogue déjà calculé pour le visiteur, lib/tower.ts) : rien n'est
// décidé ici. Les minimum, palier, maximum et le poids d'un conteneur sont ceux de la tour.
import type { Mode, Product, QuantityRules, WholesaleOffer } from './types';

export const round2 = (n: number) => Math.round(n * 100) / 100;

/** Mois courant (1 = janvier). */
export const currentMonth = () => new Date().getMonth() + 1;
export const MONTHS = [
  'janvier', 'février', 'mars', 'avril', 'mai', 'juin',
  'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre',
];

export const isAllYear = (p: Product) => p.season.length >= 12;
export const isInSeason = (p: Product) => p.season.includes(currentMonth());

export function normalize(s: string) {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export type Orderable = {
  unit: 'kg' | 'unit';
  noun: [string, string];
  step: number;
  min: number;
  max: number;
  strictStep: boolean;
  mode: Mode | null;
  price: number;
  noPrice: boolean;
  missing: 'prix' | 'poids' | null;
  shownPrice: number | null;
  shownUnit: string;
  containerKg: number | null;
};

/** Traduit une offre professionnelle en règles applicables, pour un incoterm donné. */
export function resolveOffer(
  offer: WholesaleOffer,
  rules: QuantityRules,
  incoterm: 'EXW' | 'FOB',
): Orderable {
  const configured = offer.prices[incoterm];
  const raw = typeof configured === 'number' && configured > 0 ? configured : null;

  if (offer.mode === 'bateau') {
    const r = rules.bateau;
    const containerKg = offer.containerKg === undefined ? r.containerKg : offer.containerKg;
    const perContainer = offer.priceUnit === 'conteneur';
    const price = raw === null ? null : perContainer ? raw : containerKg ? raw * containerKg : null;
    return {
      unit: 'unit',
      noun: ['conteneur', 'conteneurs'],
      step: Math.max(1, Math.round(offer.stepQty ?? r.stepContainers)),
      min: Math.max(1, Math.round(offer.minQty ?? r.minContainers)),
      max: Math.max(1, Math.round(offer.maxQty ?? r.maxContainers)),
      strictStep: true,
      mode: 'bateau',
      price: price === null ? 0 : round2(price),
      noPrice: price === null,
      missing: price !== null ? null : raw === null ? 'prix' : 'poids',
      shownPrice: raw,
      shownUnit: perContainer ? 'le conteneur' : 'le kg',
      containerKg: containerKg ?? null,
    };
  }

  const r = offer.mode === 'avion' ? rules.avion : rules.standard;
  const price = (offer.priceUnit ?? 'kg') === 'kg' ? raw : null;
  return {
    unit: 'kg',
    noun: ['kg', 'kg'],
    step: offer.stepQty ?? r.stepKg,
    min: offer.minQty ?? r.minKg,
    max: offer.maxQty ?? r.maxKg,
    strictStep: offer.mode === 'avion',
    mode: offer.mode,
    price: price ?? 0,
    noPrice: price === null,
    missing: price === null ? 'prix' : null,
    shownPrice: price,
    shownUnit: 'le kg',
    containerKg: null,
  };
}

const thousands = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202F');

export function quantityText(line: Pick<Orderable, 'unit' | 'noun'>, qty: number) {
  return line.unit === 'kg'
    ? `${thousands(qty)}\u00A0kg`
    : `${thousands(qty)}\u00A0${qty > 1 ? line.noun[1] : line.noun[0]}`;
}

export function kgEquivalent(line: Pick<Orderable, 'unit' | 'containerKg'>, qty: number) {
  if (line.unit === 'kg') return qty;
  return line.containerKg ? qty * line.containerKg : null;
}

export function lineTotal(line: Pick<Orderable, 'price' | 'noPrice'>, qty: number) {
  return line.noPrice ? null : round2(line.price * qty);
}

export function nearestValid(line: Pick<Orderable, 'step' | 'min' | 'max' | 'strictStep'>, qty: number) {
  let q = Math.round(qty);
  if (line.strictStep) q = Math.round(q / line.step) * line.step;
  return Math.max(line.min, Math.min(q, line.max));
}

export function checkQuantity(
  line: Pick<Orderable, 'unit' | 'noun' | 'step' | 'min' | 'max' | 'strictStep' | 'mode'>,
  typed: number,
  current: number,
): { qty: number; note: string | null } {
  const say = (n: number) => quantityText(line, n);
  const what = line.unit === 'kg' ? 'de kilos' : 'de conteneurs';
  if (!Number.isFinite(typed) || typed <= 0) {
    return { qty: current, note: `Saisissez un nombre ${what} supérieur à zéro. La quantité reste à ${say(current)}.` };
  }
  const by = line.mode ? ` par ${line.mode}` : '';
  if (typed < line.min) {
    return { qty: line.min, note: `Le minimum${by} est de ${say(line.min)} : quantité portée à ${say(line.min)}.` };
  }
  if (typed > line.max) {
    return {
      qty: line.max,
      note: `Jusqu’à ${say(line.max)} par ligne : quantité ramenée à ${say(line.max)}. Pour davantage, précisez-le dans votre demande.`,
    };
  }
  const qty = nearestValid(line, typed);
  if (qty !== typed) {
    return {
      qty,
      note:
        line.unit === 'kg'
          ? `${say(typed)} n’est pas un palier de ${say(line.step)} : quantité arrondie à ${say(qty)}.`
          : `Un conteneur ne se divise pas : quantité arrondie à ${say(qty)}.`,
    };
  }
  return { qty, note: null };
}
