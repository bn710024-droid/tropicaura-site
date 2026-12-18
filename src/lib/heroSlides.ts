import { money } from './format';
import { type Promo } from './promotions';
import { promoRule, promoTag, themeOf } from './sharedWords';
import { photoUrl, type TowerCampaign } from './tower';
import type { Product } from './types';
import { tNow } from '../i18n';

/** Une affiche en haut du Marché : promotion ou annonce, toutes deux composées pareil (comme l'application). */
export type HeroSlide = {
  key: string;
  photo: string;
  kicker: string;
  title: string;
  body: string;
  /** Texte du bouton ; `null` : pas de bouton. */
  cta: string | null;
  accent: string;
  /** « −20 % ». */
  tag: string | null;
  endsAt: string | null;
  /** Page ouverte ; absente : rien. */
  to?: string;
};

/** Photo d'une promotion : celle de l'équipe, sinon une image de la marque selon le temps fort. */
export function promoPhoto(p: Promo): string {
  const own = p.imageWideUrl || p.imageUrl;
  if (own) return own;
  const name = p.kind === 'cadeau' || p.theme === 'fetes' ? 'coffret' : p.theme === 'blackfriday' || p.kind === 'livraison' ? 'ruban' : 'mix';
  return `/affiches/${name}.webp`;
}

const promoSlide = (p: Promo, currency: string): HeroSlide => ({
  key: `promo-${p.id}`,
  photo: promoPhoto(p),
  kicker: '',
  title: p.name,
  body: p.body || promoRule(p, currency, money) || '',
  cta: p.cta || tNow().home.hero.seeOffer,
  accent: themeOf(p.theme).accent,
  tag: p.kind === 'remise' ? promoTag(p) : null,
  endsAt: p.endsAt,
  to: `/promo/${p.id}`,
});

/** Annonce de l'équipe. Sans titre ni bouton, la photo se suffit à elle-même. */
function campaignSlide(c: TowerCampaign, byId: Record<string, Product>, index: number): HeroSlide | null {
  const product = c.id ? byId[c.id] : undefined;
  const photo = c.photoWide ?? c.photo;
  // Box sans prix dans la devise du visiteur : elle n'est pas dans `byId`, l'annonce se tait.
  if (c.link === 'box' ? !byId[c.key ?? ''] : c.id ? !product : !photo) return null;
  const link = photo ? c.link : 'button';
  const title = c.title || (link === 'button' ? [product?.name, c.accent].filter(Boolean).join(' ') : '');
  return {
    key: c.key ?? `annonce-${c.id ?? index}`,
    photo: photo ? photoUrl(photo) : product?.category.endsWith('-pro') ? '/decors/panier-pro.webp' : '/decors/marche.webp',
    kicker: title ? (c.kicker ?? '') : '',
    title,
    body: c.body,
    cta: (link === 'button' && product) || link === 'box' ? c.cta || tNow().home.hero.discover : null,
    accent: '#A8D54F',
    tag: null,
    endsAt: null,
    ...(link !== 'none' && product ? { to: `/produit/${product.id}` } : null),
    ...(link === 'box' ? { to: `/box/${c.key}` } : null),
  };
}

/** Toutes les affiches du moment : les promotions d'abord, puis les annonces. */
export const heroSlides = (promos: Promo[], campaigns: TowerCampaign[], byId: Record<string, Product>, currency: string): HeroSlide[] => [
  ...promos.map((p) => promoSlide(p, currency)),
  ...campaigns.map((c, i) => campaignSlide(c, byId, i)).filter((s): s is HeroSlide => !!s),
];
