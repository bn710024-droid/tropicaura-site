// Mise en forme des prix et des quantités — portée depuis lib/format.ts de l'application
// de référence. Aucune conversion de devise : chaque montant s'affiche dans sa devise propre.
import type { Product } from './types';
import { localeNow, tNow } from '../i18n';

const CURRENCY_SYMBOL: Record<string, string> = {
  EUR: '€',
  USD: '$',
};

/** « 3,90 € », « 2 500 F CFA », ou le code ISO suivi du montant pour une autre devise. */
export function money(amount: number, currency = 'EUR'): string {
  const n = Math.round(amount * 100) / 100;
  const locale = localeNow();
  const grouped = (v: number) =>
    v.toLocaleString(locale, { minimumFractionDigits: v % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 });
  if (currency === 'EUR') return `${grouped(n)}\u00a0€`;
  if (currency === 'XOF' || currency === 'XAF') return `${Math.round(n).toLocaleString(locale)}\u00a0F\u00a0CFA`;
  const symbol = CURRENCY_SYMBOL[currency];
  return symbol ? `${grouped(n)}\u00a0${symbol}` : `${grouped(n)}\u00a0${currency}`;
}

export const euro = (n: number) => money(n, 'EUR');

/**
 * Prix d'une carte, dans la devise calculée par la tour. Sans prix : « Prix sur demande » chez les
 * pros (offres), « Prix à compléter » chez les particuliers (prix pas encore fixé, ajout bloqué).
 */
export function priceText(p: Product) {
  if (p.noPrice) return p.pro ? tNow().common.priceOnRequest : tNow().common.priceToComplete;
  return money(p.price, p.currency);
}

export function unitTiny(p: Product) {
  return p.unit === 'kg' ? '/\u00a0kg' : `/\u00a0${p.noun[0]}`;
}

export function lineTotalText(amount: number, currency = 'EUR') {
  return money(amount, currency);
}

export function qtyLabel(p: Pick<Product, 'unit' | 'noun'>, qty: number) {
  if (p.unit === 'kg') {
    const text = qty.toLocaleString(localeNow(), { maximumFractionDigits: 1 });
    return `${text}\u00a0kg`;
  }
  const n = Math.round(qty);
  return `${n}\u00a0${n > 1 ? p.noun[1] : p.noun[0]}`;
}
