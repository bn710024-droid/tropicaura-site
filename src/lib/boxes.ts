import { boxPrice, type Box } from './box';
import { photoUrl, type TowerCampaign } from './tower';
import type { CategoryId, Product } from './types';
import { tNow } from '../i18n';

/**
 * Box d'une annonce, comme un article du panier (même règle que l'application, lib/boxes.ts) : une
 * ligne, un prix, vendue à l'unité. `null` : pas de prix dans la devise du visiteur.
 */
function boxProduct(c: TowerCampaign, currency: string): (Product & { box: Box }) | null {
  const photo = c.photoWide ?? c.photo;
  const price = boxPrice(c.box, currency);
  if (c.link !== 'box' || !c.box || !c.key || !photo || price === null) return null;
  return {
    id: c.key,
    name: c.title ?? 'Box',
    variety: '',
    category: 'box' as CategoryId,
    origin: '',
    price,
    currency,
    unit: 'unit',
    unitLabel: tNow().cart.boxUnit,
    noun: ['box', 'box'],
    step: 1,
    tint: '#C9922E',
    season: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    bio: false,
    rating: 0,
    reviews: 0,
    kcal: 0,
    fibres: 0,
    vitC: 0,
    description: c.box.details,
    tip: '',
    image: photoUrl(photo),
    box: c.box,
    boxText: c.body,
    boxEnds: c.endsAt ?? null,
  };
}

/** Les box en cours pour ce visiteur, par identifiant. */
export const boxesOf = (campaigns: TowerCampaign[], currency: string): Record<string, Product> =>
  Object.fromEntries(campaigns.flatMap((c) => {
    const p = boxProduct(c, currency);
    return p ? [[p.id, p] as const] : [];
  }));
