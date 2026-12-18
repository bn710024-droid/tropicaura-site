import { ORDERS_ENDPOINT, TOWER } from './tower';
import type { Space } from './tower';
import { isProStage, parseMarks, type ProStage, type StageMark } from './proTrack';
import { tNow } from '../i18n';

/**
 * Ce que le site lit de la tour en plus du catalogue, comme l'application :
 *  - le suivi des commandes et demandes du compte (`GET /api/orders?compte=…`) : référence,
 *    statut et dates seulement, aucune donnée personnelle ;
 *  - les publications de l'équipe (vidéos et photos) pour la page Vidéos.
 * Une réponse illisible ou un réseau coupé renvoie `null` : on garde ce qu'on savait.
 */

export type TrackedStatus = 'attente' | 'confirmee' | 'preparation' | 'expediee' | 'livree' | 'annulee';
/** Étapes d'une commande, dans l'ordre (l'annulation n'en est pas une : elle les arrête). */
export const ORDER_STEPS: { id: TrackedStatus; label: string }[] = (['attente', 'confirmee', 'preparation', 'expediee', 'livree'] as const).map((id) => ({
  id,
  /** Libellé dans la langue affichée. */
  get label() {
    return tNow().suivi.orderSteps[id];
  },
}));
const STATUSES: TrackedStatus[] = ['attente', 'confirmee', 'preparation', 'expediee', 'livree', 'annulee'];
const isStatus = (s: unknown): s is TrackedStatus => STATUSES.includes(s as TrackedStatus);

export type Tracked = {
  reference: string;
  type: 'commande' | 'demande_professionnelle';
  status: TrackedStatus;
  statusAt: string;
  /** Étape lisible d'une demande professionnelle (« En discussion », « Contrat conclu »…). */
  stageLabel?: string;
  /** Étape d'une demande professionnelle, et date de chaque étape franchie. */
  stage?: ProStage;
  marks?: StageMark[];
  notifications: { status: TrackedStatus; at: string; title: string; message: string }[];
  /**
   * Champs proposés à la tour (rapport/suivi/etape-1-lecture.md), lus seulement s'ils arrivent :
   * livreur attribué, temps d'arrivée estimé, transport, note au livreur et avis après livraison.
   */
  courier?: { name: string; phone: string };
  etaMin?: number;
  transport?: 'moto' | 'avion' | 'bateau';
  courierNote?: string;
  /** Vrai : la tour accepte la note au livreur et l'avis (sinon ils restent cachés). */
  canNote?: boolean;
  review?: { stars: number; comment: string };
};

const obj = (v: unknown) => (v && typeof v === 'object' ? (v as Record<string, unknown>) : {});

function parseTracked(raw: unknown): Tracked | null {
  const o = obj(raw);
  const at = new Date(String(o.statusAt ?? ''));
  if (typeof o.reference !== 'string' || !isStatus(o.status) || Number.isNaN(at.getTime())) return null;
  return {
    reference: o.reference,
    type: o.type === 'demande_professionnelle' ? 'demande_professionnelle' : 'commande',
    status: o.status,
    statusAt: at.toISOString(),
    ...(typeof o.stageLabel === 'string' && o.stageLabel ? { stageLabel: o.stageLabel } : null),
    ...(isProStage(o.stage) ? { stage: o.stage, marks: parseMarks(o.history) } : null),
    notifications: (Array.isArray(o.notifications) ? o.notifications : [])
      .map(obj)
      .filter((n) => isStatus(n.status) && typeof n.title === 'string')
      .map((n) => ({ status: n.status as TrackedStatus, at: String(n.at ?? ''), title: String(n.title), message: typeof n.message === 'string' ? n.message : '' })),
    ...extras(o),
  };
}

/** Champs facultatifs du suivi : chacun n'est gardé que s'il est bien formé. */
function extras(o: Record<string, unknown>): Partial<Tracked> {
  const out: Partial<Tracked> = {};
  const c = obj(o.courier);
  if (typeof c.name === 'string' && c.name.trim() && typeof c.phone === 'string' && /\d{6,}/.test(c.phone.replace(/\D/g, ''))) out.courier = { name: c.name.trim().slice(0, 60), phone: c.phone.trim().slice(0, 30) };
  const eta = Number(o.etaMin);
  if (Number.isInteger(eta) && eta > 0 && eta <= 240) out.etaMin = eta;
  if (o.transport === 'moto' || o.transport === 'avion' || o.transport === 'bateau') out.transport = o.transport;
  if (typeof o.courierNote === 'string') out.courierNote = o.courierNote.slice(0, 200);
  if (o.canNote === true) out.canNote = true;
  const r = obj(o.review);
  const stars = Number(r.stars);
  if (Number.isInteger(stars) && stars >= 1 && stars <= 5) out.review = { stars, comment: typeof r.comment === 'string' ? r.comment.slice(0, 300) : '' };
  return out;
}

export async function fetchTracking(accountId: string): Promise<Tracked[] | null> {
  if (accountId.length < 6) return null;
  try {
    const response = await fetch(`${ORDERS_ENDPOINT}?compte=${encodeURIComponent(accountId)}`, { headers: { Accept: 'application/json' }, cache: 'no-store' });
    if (!response.ok) return null;
    const body = obj(await response.json());
    if (!Array.isArray(body.orders)) return null;
    return body.orders.map(parseTracked).filter((t): t is Tracked => !!t);
  } catch {
    return null;
  }
}

/** Commentaire d'un autre client, choisi par l'équipe : son prénom seulement. */
export type PublicComment = { id: string; name: string; text: string };
export type Topic = 'recolte' | 'recette' | 'coulisses';
export type TeamVideo = { id: string; title: string; description: string; publishedAt: string; videoUrl: string; posterUrl: string; durationSec: number; topic?: Topic; productIds: string[]; comments: PublicComment[] };
export type TeamPhotoPost = { id: string; description: string; publishedAt: string; images: { url: string; width: number; height: number }[]; comments: PublicComment[] };
export type Publications = { videos: TeamVideo[]; photos: TeamPhotoPost[] };

/** Ponctuation double : jamais seule au début d'une ligne. */
const tidy = (text: string) => text.replace(/ ([:!?;])/g, '\u00a0$1');
const isTopic = (v: unknown): v is Topic => v === 'recolte' || v === 'recette' || v === 'coulisses';
const readComments = (v: unknown): PublicComment[] =>
  (Array.isArray(v) ? v : [])
    .map(obj)
    .filter((c) => typeof c.id === 'string' && typeof c.text === 'string' && c.text)
    .map((c) => ({ id: String(c.id), text: String(c.text), name: typeof c.name === 'string' && c.name ? c.name : tNow().suivi.fallbackClient }));
const https = (v: unknown) => typeof v === 'string' && /^https:\/\//.test(v);
const audienceOk = (a: unknown, space: Space) => (a === 'pro' ? space === 'b2b' : a === 'particulier' ? space === 'b2c' : true);

/** Vidéos et photos de l'équipe pour un espace, de la plus récente à la plus ancienne. */
export async function fetchPublications(space: Space): Promise<Publications | null> {
  try {
    const [v, p] = await Promise.all(
      ['videos', 'photos'].map((kind) => fetch(`${TOWER}/api/publications?public=${kind}&espace=${space}`, { headers: { Accept: 'application/json' }, cache: 'no-store' }).then((r) => (r.ok ? r.json() : null))),
    );
    if (!Array.isArray(v) || !Array.isArray(p)) return null;
    const videos = v
      .map(obj)
      .filter((o) => typeof o.id === 'string' && https(o.videoUrl) && audienceOk(o.audience, space))
      .map((o) => ({ id: String(o.id), title: typeof o.title === 'string' ? tidy(o.title) : tNow().suivi.fallbackVideo, description: typeof o.description === 'string' ? o.description : '', publishedAt: String(o.publishedAt ?? '').slice(0, 10), videoUrl: String(o.videoUrl), posterUrl: https(o.posterUrl) ? String(o.posterUrl) : '', durationSec: Number(o.durationSec) || 0, topic: isTopic(o.topic) ? o.topic : undefined, productIds: (Array.isArray(o.productIds) ? o.productIds : []).filter((x): x is string => typeof x === 'string'), comments: readComments(o.comments) }));
    const photos = p
      .map(obj)
      .filter((o) => typeof o.id === 'string' && audienceOk(o.audience, space))
      .map((o) => ({
        id: String(o.id),
        description: typeof o.description === 'string' ? o.description : '',
        publishedAt: String(o.publishedAt ?? '').slice(0, 10),
        comments: readComments(o.comments),
        images: (Array.isArray(o.images) ? o.images : []).map(obj).filter((i) => https(i.url)).slice(0, 10).map((i) => ({ url: String(i.url), width: Number(i.width) || 0, height: Number(i.height) || 0 })),
      }))
      .filter((o) => o.images.length > 0);
    const byDate = <T extends { publishedAt: string }>(a: T, b: T) => b.publishedAt.localeCompare(a.publishedAt);
    return { videos: videos.sort(byDate), photos: photos.sort(byDate) };
  } catch {
    return null;
  }
}

/**
 * Note au livreur (avant « en route ») et avis après livraison : envoyés seulement si la tour les
 * accepte (`canNote` dans le suivi). Format proposé dans rapport/suivi/etape-1-lecture.md.
 */
/** Demande pro : numéro WhatsApp corrigé par l'acheteur. Vrai : l'équipe a le nouveau numéro. */
export async function sendProContact(accountId: string, reference: string, whatsapp: string) {
  try {
    const r = await fetch(ORDERS_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'contact-pro', compte: accountId, reference, whatsapp: whatsapp.slice(0, 40) }) });
    return r.ok;
  } catch {
    return false;
  }
}

export async function sendCourierNote(accountId: string, reference: string, text: string): Promise<boolean> {
  try {
    const r = await fetch(ORDERS_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'note-livreur', compte: accountId, reference, texte: text.slice(0, 200) }) });
    return r.ok;
  } catch {
    return false;
  }
}

export async function sendReview(accountId: string, reference: string, stars: number, comment: string): Promise<boolean> {
  try {
    const r = await fetch(ORDERS_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'avis-livreur', compte: accountId, reference, etoiles: stars, commentaire: comment.slice(0, 300) }) });
    return r.ok;
  } catch {
    return false;
  }
}
