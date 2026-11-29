/**
 * Catalogue de la tour → produits du site. Simple mise en forme : les prix, devises, emballages
 * et offres sont déjà calculés par la tour pour le visiteur (voir lib/tower.ts).
 */
import { photoUrl, type TowerCatalog, type TowerProduct } from './tower';
import { DEFAULT_RULES, type Product, type ProductFormat, type QuantityRules, type WholesaleOffer } from './types';

function formatsOf(p: TowerProduct): ProductFormat[] {
  return (p.formats ?? []).map((f) => ({
    id: f.id,
    label: f.label,
    detail: f.detail,
    grams: f.grams,
    price: f.price,
    currency: f.currency,
    noun: f.noun,
    description: f.description,
    // Photo « emballage seul » et « produit dans l'emballage » de la tour ; absentes : vides
    // (jamais la photo du produit à la place de celle de l'emballage).
    image: photoUrl(f.photo, '') || undefined,
    preview: photoUrl(f.preview, '') || undefined,
    min: f.min ?? f.step,
    step: f.step,
    ...(f.max ? { max: f.max } : null),
  }));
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
  const cardPrice = offers.length > 0 ? (offers[0].EXW ?? offers[0].FOB) : p.price;
  return {
    id: p.id,
    name: p.name,
    variety: p.variety,
    category: p.category,
    origin: p.origin,
    price: cardPrice ?? 0,
    noPrice: cardPrice === null || cardPrice === undefined,
    currency: p.currency,
    unit: offers.length > 0 ? 'kg' : first ? 'unit' : (retail?.unit ?? 'kg'),
    unitLabel: offers.length > 0 ? 'le kg' : first ? first.noun[0] : (retail?.unitLabel ?? 'le kg'),
    noun: first ? first.noun : (retail?.noun ?? ['kg', 'kg']),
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

export function siteCatalog(doc: TowerCatalog | null): SiteCatalog {
  const products = (doc?.products ?? []).map(productOf);
  const byId = Object.fromEntries(products.map((p) => [p.id, p]));
  const categories = (doc?.categories ?? []).map((c) => ({
    id: c.id,
    label: c.label,
    image: photoUrl(c.image, c.image && 'product' in c.image && c.image.product ? (byId[c.image.product]?.image ?? '') : ''),
  }));
  return { products, byId, categories, rules: ((doc as unknown as { rules?: QuantityRules })?.rules) ?? DEFAULT_RULES };
}
