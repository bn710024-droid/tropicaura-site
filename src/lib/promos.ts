import { useEffect, useState } from 'react';
import { money } from './format';
import { bestDiscount, cartPromos, promoCovers, promoInCountry, promoPrice, type Promo, type PromoLine, type PromoProgress } from './promotions';
import { promoRule, themeOf } from './sharedWords';
import type { Product } from './types';
import { tNow } from '../i18n';

/**
 * Promotions sur le site : le moteur est dans `promotions.js` (même fichier que la tour et
 * l'application) ; ici, il s'applique aux produits affichés et au panier. Particuliers seulement.
 */

/** L'heure, remise à jour au prochain début ou à la prochaine fin : les prix changent à la seconde. */
export function usePromoClock(promos: Promo[]): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const next = promos.flatMap((p) => [p.startsAt, p.endsAt]).map((d) => Date.parse(d ?? '')).filter((t) => t > Date.now());
    if (next.length === 0) return;
    const id = window.setTimeout(() => setNow(Date.now()), Math.min(Math.min(...next) - Date.now() + 50, 86_400_000));
    return () => window.clearTimeout(id);
  }, [promos, now]);
  return now;
}

/** Produit au prix remisé ; `was` garde le prix normal, pour l'afficher barré. */
export function withDiscount(p: Product, promos: Promo[], country: string, now: number): Product {
  const d = bestDiscount(promos, { id: p.id, category: p.category }, country, now);
  if (!d) return p;
  return {
    ...p,
    ...(p.noPrice || !(p.price > 0) ? null : { was: p.price, price: promoPrice(p.price, p.currency, d.percent), promo: d }),
    ...(p.formats ? { formats: p.formats.map((f) => (f.price === null ? f : { ...f, was: f.price, price: promoPrice(f.price, f.currency ?? p.currency, d.percent) })) } : null),
  };
}

/** Promotions qui disent quelque chose de vrai à CE visiteur : son pays, sa devise, au moins un produit chiffré. */
export function relevantPromos(promos: Promo[], products: Product[], country: string, currency: string, now: number): Promo[] {
  return promos.filter((p) => {
    if ((p.endsAt !== null && !(Date.parse(p.endsAt) > now)) || Date.parse(p.startsAt ?? '') > now || !promoInCountry(p, country) || !promoRule(p, currency, money)) return false;
    return promoProducts(p, products).length > 0;
  });
}

/** Produits montrés sur la page d'une promotion. */
export const promoProducts = (p: Promo, products: Product[]) => products.filter((x) => (p.kind === 'remise' ? x.promo?.id === p.id : !x.noPrice && promoCovers(p, x)));

/** Offres en cours sur un produit : sa remise, les cadeaux et livraisons où il compte. */
export const offersOn = (product: Product, promos: Promo[]) =>
  promos.filter((x) => (x.kind === 'remise' ? product.promo?.id === x.id : !product.noPrice && promoCovers(x, product) && (!product.promo || x.includePromos)));

export const progressOf = (promos: Promo[], lines: PromoLine[], ctx: { country: string; destination?: string | null; currency: string }): PromoProgress[] => cartPromos(promos, lines, ctx);

/** Surtitre d'une affiche : le temps fort, sauf s'il répète le nom de la promotion. */
export const kickerOf = (p: Promo) => {
  const label = themeOf(p.theme).label;
  return p.name.toLowerCase().includes(label.toLowerCase()) ? tNow().promo.limitedOffer : label;
};
