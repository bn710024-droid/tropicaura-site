/**
 * Tour de contrôle TROPICAURA : la seule source du site. Aucun produit, aucun prix, aucune règle
 * de devise ou d'emballage n'est écrit dans le site : la tour renvoie le catalogue DÉJÀ calculé
 * pour l'espace (particuliers / pros), le pays et la langue du visiteur.
 *
 *   GET <tour>/api/catalog?v=2&espace=b2c|b2b&pays=XX&lang=fr|en|nl|ar
 *
 * Relecture : à l'ouverture, toutes les 60 s, et au retour sur l'onglet.
 */
// Même rôle que EXPO_PUBLIC_CONTROL_TOWER_URL dans l'app ; l'ancien nom VITE_TOWER_URL reste lu.
const TOWER_ENV = (import.meta.env.VITE_CONTROL_TOWER_URL ?? import.meta.env.VITE_TOWER_URL) as string | undefined;
export const TOWER = TOWER_ENV?.replace(/\/$/, '') || 'https://tropicaura-tour.vercel.app';
export const ORDERS_ENDPOINT = `${TOWER}/api/orders`;
export const REFRESH_MS = 60000;

export type Space = 'b2c' | 'b2b';
export type { Lang } from '../i18n/langs';
import type { Lang } from '../i18n/langs';
export type Currency = 'XOF' | 'EUR' | 'USD';
export type Photo = { url: string } | { asset: string };

export type TowerFormat = {
  id: string;
  label: string;
  detail: string;
  description: string;
  grams: number | null;
  unit: 'kg' | 'unit';
  price: number | null;
  currency: Currency;
  noun: [string, string];
  /** Unité en français (pour l'équipe), quand `noun` est traduit. */
  teamNoun?: [string, string];
  /** Nom français de l'emballage, quand `label` est traduit. */
  teamLabel?: string;
  unitLabel: string;
  step: number;
  min: number | null;
  max?: number | null;
  photo?: Photo;
  preview?: Photo;
  /** Emballage coché « par défaut » dans la tour : la fiche s'ouvre dessus. */
  isDefault?: boolean;
};

export type TowerOffer = {
  mode: 'avion' | 'bateau' | 'standard';
  unit: 'kg' | 'conteneur';
  min: number | null;
  step: number | null;
  max: number | null;
  currency: Currency;
  EXW: number | null;
  FOB: number | null;
};

export type ProCertificate = { name: string; number: string; holder: string; until: string | null; image: string };
export type TowerPro = {
  status: 'disponible' | 'bientot' | 'programme' | 'hors_saison';
  campaign: { start: string | null; end: string | null; countdown?: boolean };
  volume: { amount: number; unit: 'tonnes' | 'conteneurs' } | null;
  varieties: string[];
  calibres: string[];
  packaging: string;
  quality: string;
  logistics: { port: string; airport: string; station: string };
  terms: string;
  globalgap: boolean;
  /** Absent : tour d'avant les certificats. */
  certificates?: ProCertificate[];
  media: { kind: 'photo' | 'video'; url: string; poster?: string; caption: string }[];
  programmes: boolean;
};

export type ProDoc = TowerPro;

export type TowerProduct = {
  id: string;
  name: string;
  /** Nom français (envoyé à l'équipe), présent quand le nom affiché est traduit. */
  teamName?: string;
  variety: string;
  category: string;
  origin: string;
  description: string;
  photo: Photo;
  tint: string;
  months: number[];
  bio: boolean;
  rating: number;
  reviews: number;
  /** Prix de la carte (emballage par défaut, ou prix au kilo d'un produit frais), devise du visiteur. */
  price: number | null;
  currency: Currency;
  packed?: boolean;
  formats?: TowerFormat[];
  retail?: { price: number | null; unit: 'kg' | 'unit'; unitLabel: string; noun: [string, string]; teamNoun?: [string, string]; step: number; min?: number; max?: number } | null;
  /** Pros : offres déjà résolues pour le pays (« Prix sur demande » = `null`). */
  offers?: TowerOffer[];
  pro?: TowerPro;
};

export type TowerCategory = { id: string; label: string; order: number; image: (Photo & { product?: string }) | null };
export type TowerCampaign = { id: string | null; key?: string; link: 'button' | 'tap' | 'none' | 'box'; /** Box vendue par l'annonce (`link: 'box'`). */ box?: import('./box').Box; endsAt?: string; accent: string; kicker?: string; title?: string; body: string; cta?: string; /** Photo du téléphone, et celle de l'ordinateur si l'équipe en a mis une. */ photo?: Photo; photoWide?: Photo };

export type TowerCatalog = {
  updatedAt: string;
  resolved: {
    space: Space;
    country: string;
    currency: Currency;
    lang: Lang;
    transport: { zone: string; label: string; fee: number | null; currency: Currency; home: boolean } | null;
  };
  products: TowerProduct[];
  categories: TowerCategory[];
  campaigns: TowerCampaign[];
  /** Promotions en cours des particuliers dans ce pays (lib/promotions.js) ; absent chez les pros. */
  promotions?: import('./promotions').Promo[];
  filters?: { all: { label: string; image: Photo | null }; season: { label: string; image: Photo | null } };
  /** Moyens de paiement activés dans la tour : le nom est dans `title` (`label` : ancien nom). */
  payments?: { id: string; title?: string; label?: string; detail?: string }[];
  /** Livraison GP convenue, par pays (Commandes › Livraison) ; vide tant que rien n'est réglé. */
  delivery?: { gp?: { country: string; options: string[] }[] };
  productRequest?: { enabled: boolean; title: string; body: string; placeholder: string; button: string; thanks: string } | null;
  /** Photos des pages et du suivi réglées dans la tour ; absentes : celles du site. */
  scenes?: TowerScenes;
};

export type ScenePhotos = { phone?: string; desktop?: string };
export type TowerScenes = { pages: Record<string, ScenePhotos>; steps: Record<string, ScenePhotos> };

/** « Aucune photo » choisi dans la tour pour cette page (ordinateur). */
export const sceneOff = (scenes: TowerScenes | undefined, id: string) => scenes?.pages?.[id]?.desktop === 'aucune';

/** Photo « ordinateur » réglée dans la tour, si elle est bien une adresse https. */
export const sceneUrl = (scenes: TowerScenes | undefined, group: 'pages' | 'steps', id: string): string | null => {
  const url = scenes?.[group]?.[id]?.desktop;
  return typeof url === 'string' && /^https:\/\//.test(url) ? url : null;
};

/**
 * Photos d'emballage embarquées, les mêmes que dans l'application (`format:<produit>:<emballage>`
 * = l'emballage seul, `preview:<produit>:<emballage>` = le produit dans l'emballage). Une clé
 * inconnue ne donne rien : l'interface montre alors une icône de boîte, jamais la photo du produit.
 */
// Les photos génériques « sachet » et « pot » (format:<produit>:sachet|pot) montrent des oranges
// séchées : affichées pour le bissap ou le baobab, elles mentaient sur le contenu. Retirées :
// sans photo propre au produit, l'emballage s'affiche avec une icône (et la ligne de panier avec
// la photo du produit). Seuls les aperçus du baobab, propres à ce produit, restent.
const EMBEDDED_PACK_PHOTOS: Record<string, string> = Object.fromEntries([
  ['preview:baobab:sachet', '/formats/baobab-sachet-preview.webp'],
  ['preview:baobab:pot', '/formats/baobab-pot-preview.webp'],
]);

/** Adresse d'une photo publiée par la tour : URL envoyée, ou photo fournie avec la tour. */
export function photoUrl(photo: Photo | null | undefined, fallback = ''): string {
  if (!photo) return fallback;
  if ('url' in photo) return photo.url;
  if (photo.asset.includes(':')) return EMBEDDED_PACK_PHOTOS[photo.asset] ?? fallback;
  return `${TOWER}/produce/${photo.asset}.webp`;
}

export async function fetchCatalog(space: Space, country: string, lang: Lang): Promise<TowerCatalog | null> {
  try {
    const url = `${TOWER}/api/catalog?v=2&espace=${space}&pays=${encodeURIComponent(country)}&lang=${lang}`;
    const response = await fetch(url, { headers: { Accept: 'application/json' }, cache: 'no-store' });
    if (!response.ok) return null;
    const doc = (await response.json()) as TowerCatalog;
    return doc && Array.isArray(doc.products) && doc.resolved ? doc : null;
  } catch {
    return null;
  }
}

/** Suit le catalogue : ouverture, toutes les 60 s, retour sur l'onglet. Renvoie l'arrêt. */
export function watchCatalog(space: Space, country: string, lang: Lang, onChange: (doc: TowerCatalog) => void): () => void {
  let alive = true;
  let last = '';
  const load = async () => {
    const doc = await fetchCatalog(space, country, lang);
    if (!alive || !doc) return;
    const text = JSON.stringify(doc);
    if (text === last) return;
    last = text;
    onChange(doc);
  };
  load();
  const timer = window.setInterval(load, REFRESH_MS);
  const onVisible = () => document.visibilityState === 'visible' && load();
  document.addEventListener('visibilitychange', onVisible);
  return () => {
    alive = false;
    window.clearInterval(timer);
    document.removeEventListener('visibilitychange', onVisible);
  };
}

/** Envoi à la tour (commandes, demandes, programmes, introuvables, paniers), comme l'application. */
export async function send(payload: unknown): Promise<'sent' | 'failed'> {
  try {
    // keepalive : l'envoi aboutit même si l'onglet se ferme juste après (panier envoyé à la fermeture).
    const response = await fetch(ORDERS_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), keepalive: true });
    return response.ok ? 'sent' : 'failed';
  } catch {
    return 'failed';
  }
}

/** Compte : identifiant aléatoire et secret (64 caractères hexadécimaux), créés sur l'appareil. */
export function newAccountKeys() {
  const hex = (n: number) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => b.toString(16).padStart(2, '0')).join('');
  return { id: `web-${hex(8)}`, secret: hex(32) };
}

export { browserLang } from '../i18n/langs';
