/**
 * Catalogue de la tour → produits du site. Simple mise en forme : les prix, devises, emballages
 * et offres sont déjà calculés par la tour pour le visiteur (voir lib/tower.ts).
 */
import { boxesOf } from './boxes';
import { photoUrl, type TowerCatalog, type TowerProduct } from './tower';
import { withDiscount } from './promos';
import { DEFAULT_RULES, type Product, type ProductFormat, type QuantityRules, type WholesaleOffer } from './types';

/**
 * Emballages du produit, celui « par défaut » en premier. La tour est censée les ranger ainsi, mais
 * son tri lit `is_default` alors que le document publié dit `isDefault` : le site range lui-même.
 */
function formatsOf(p: TowerProduct): ProductFormat[] {
  const list = (p.formats ?? []).map((f) => ({
    id: f.id,
    label: f.label,
    detail: f.detail,
    grams: f.grams,
    price: f.price,
    currency: f.currency,
    noun: f.noun,
    ...(f.teamNoun ? { teamNoun: f.teamNoun } : null),
    ...(f.teamLabel ? { teamLabel: f.teamLabel } : null),
    description: f.description,
    // Photo « emballage seul » et « produit dans l'emballage » de la tour ; absentes : vides
    // (jamais la photo du produit à la place de celle de l'emballage).
    image: photoUrl(f.photo, '') || undefined,
    preview: photoUrl(f.preview, '') || undefined,
    min: f.min ?? f.step,
    step: f.step,
    ...(f.max ? { max: f.max } : null),
    isDefault: f.isDefault === true,
  }));
  const def = list.find((f) => f.isDefault);
  return def ? [def, ...list.filter((f) => f !== def)] : list;
}

function offersOf(p: TowerProduct): WholesaleOffer[] {
  return (p.offers ?? []).map((o) => ({
    mode: o.mode === 'standard' ? null : o.mode,
    available: true,
    prices: { EXW: o.EXW, FOB: o.FOB },
    priceUnit: 'kg',
    ...(o.min ? { minQty: o.min } : null),
    ...(o.step ? { stepQty: o.step } : null),
    ...(o.max ? { maxQty: o.max } : null),
  }));
}

export function productOf(p: TowerProduct): Product {
  const image = photoUrl(p.photo);
  const formats = formatsOf(p);
  const first = formats[0];
  const retail = p.retail ?? null;
  const offers = p.offers ?? [];
  // Carte : prix de l'emballage par défaut, sinon le prix publié du produit.
  const cardPrice = offers.length > 0 ? (offers[0].EXW ?? offers[0].FOB) : first ? first.price : p.price;
  return {
    id: p.id,
    name: p.name,
    ...(p.teamName ? { teamName: p.teamName } : null),
    variety: p.variety,
    category: p.category,
    origin: p.origin,
    price: cardPrice ?? 0,
    noPrice: cardPrice === null || cardPrice === undefined,
    currency: p.currency,
    unit: offers.length > 0 ? 'kg' : first ? 'unit' : (retail?.unit ?? 'kg'),
    unitLabel: offers.length > 0 ? 'le kg' : first ? first.noun[0] : (retail?.unitLabel ?? 'le kg'),
    noun: first ? first.noun : (retail?.noun ?? ['kg', 'kg']),
    ...((first ? first.teamNoun : retail?.teamNoun) ? { teamNoun: (first ? first.teamNoun : retail?.teamNoun)! } : null),
    step: first ? (first.step ?? 1) : (retail?.step ?? 1),
    ...(first?.min ? { min: first.min } : retail?.min ? { min: retail.min } : null),
    ...(first?.max ? { max: first.max } : retail?.max ? { max: retail.max } : null),
    tint: p.tint,
    season: p.months,
    bio: p.bio,
    rating: p.rating,
    reviews: p.reviews,
    kcal: 0,
    fibres: 0,
    vitC: 0,
    description: p.description,
    tip: '',
    image,
    packed: p.packed === true,
    ...(formats.length > 0 ? { formats } : null),
    ...(offers.length > 0 ? { wholesale: offersOf(p) } : null),
    ...(p.pro ? { pro: p.pro } : null),
  };
}

export type SiteCatalog = {
  products: Product[];
  byId: Record<string, Product>;
  categories: { id: string; label: string; image: string }[];
  rules: QuantityRules;
};

/**
 * Phase de test : TOUT le catalogue des particuliers est affiché (même interrupteur dans la tour,
 * shared/flags.js, et dans l'application, lib/config.ts). Un produit frais n'a de prix qu'en euros :
 * hors zone euro, ou sans prix, il s'affiche « Prix à compléter » et ne s'ajoute pas — aucune
 * devise convertie ni mélangée. Repasser à `false` : produits emballés seuls.
 */
export const SHOW_ALL_PRODUCTS = true;

export function siteCatalog(doc: TowerCatalog | null, now = Date.now()): SiteCatalog {
  const all = (doc?.products ?? []).map(productOf);
  const visitor = doc?.resolved.currency;
  // Particuliers : seulement les produits emballés. La tour publie aussi les produits frais
  // allumés pour les particuliers, toujours en euros quel que soit le pays : ils n'y ont pas leur place.
  const shown =
    doc?.resolved.space !== 'b2c'
      ? all
      : SHOW_ALL_PRODUCTS
        ? all.map((p) => (p.packed || (p.currency === visitor && !p.noPrice) ? p : { ...p, price: 0, noPrice: true, currency: visitor ?? p.currency }))
        : all.filter((p) => p.packed);
  // Promotions : prix remisés appliqués ici, une fois pour toutes (carte, fiche, panier, commande).
  const promos = doc?.resolved.space === 'b2c' ? (doc.promotions ?? []) : [];
  const products = promos.length > 0 ? shown.map((p) => withDiscount(p, promos, doc!.resolved.country, now)) : shown;
  // Box des annonces en cours : commandables, mais jamais parmi les produits du marché.
  const boxes = doc?.resolved.space === 'b2c' ? boxesOf(doc.campaigns ?? [], doc.resolved.currency) : {};
  const byId: Record<string, Product> = { ...Object.fromEntries(products.map((p) => [p.id, p])), ...boxes };
  const used = new Set(products.map((p) => p.category));
  const categories = (doc?.categories ?? []).filter((c) => used.has(c.id)).map((c) => ({
    id: c.id,
    label: c.label,
    image: photoUrl(c.image, c.image && 'product' in c.image && c.image.product ? (byId[c.image.product]?.image ?? '') : ''),
  }));
  return { products, byId, categories, rules: ((doc as unknown as { rules?: QuantityRules })?.rules) ?? DEFAULT_RULES };
}
