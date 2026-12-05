import { ORDERS_ENDPOINT, TOWER } from './tower';
import type { Space } from './tower';

/**
 * Ce que le site lit de la tour en plus du catalogue, comme l'application :
 *  - le suivi des commandes et demandes du compte (`GET /api/orders?compte=…`) : référence,
 *    statut et dates seulement, aucune donnée personnelle ;
 *  - les publications de l'équipe (vidéos et photos) pour Favoris › Découvrir.
 * Une réponse illisible ou un réseau coupé renvoie `null` : on garde ce qu'on savait.
 */

export type TrackedStatus = 'attente' | 'confirmee' | 'preparation' | 'expediee' | 'livree' | 'annulee';
/** Étapes d'une commande, dans l'ordre (l'annulation n'en est pas une : elle les arrête). */
export const ORDER_STEPS: { id: TrackedStatus; label: string }[] = [
  { id: 'attente', label: 'En validation' },
  { id: 'confirmee', label: 'Confirmée' },
  { id: 'preparation', label: 'En préparation' },
  { id: 'expediee', label: 'Expédiée' },
  { id: 'livree', label: 'Livrée' },
];
const STATUSES: TrackedStatus[] = ['attente', 'confirmee', 'preparation', 'expediee', 'livree', 'annulee'];
const isStatus = (s: unknown): s is TrackedStatus => STATUSES.includes(s as TrackedStatus);

export type Tracked = {
  reference: string;
  type: 'commande' | 'demande_professionnelle';
  status: TrackedStatus;
  statusAt: string;
  /** Étape lisible d'une demande professionnelle (« En discussion », « Contrat conclu »…). */
  stageLabel?: string;
  notifications: { status: TrackedStatus; at: string; title: string; message: string }[];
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
    notifications: (Array.isArray(o.notifications) ? o.notifications : [])
      .map(obj)
      .filter((n) => isStatus(n.status) && typeof n.title === 'string')
      .map((n) => ({ status: n.status as TrackedStatus, at: String(n.at ?? ''), title: String(n.title), message: typeof n.message === 'string' ? n.message : '' })),
  };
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

export type TeamVideo = { id: string; title: string; description: string; publishedAt: string; videoUrl: string; posterUrl: string };
export type TeamPhotoPost = { id: string; description: string; publishedAt: string; images: { url: string; width: number; height: number }[] };
export type Publications = { videos: TeamVideo[]; photos: TeamPhotoPost[] };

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
      .map((o) => ({ id: String(o.id), title: typeof o.title === 'string' ? o.title : 'Vidéo', description: typeof o.description === 'string' ? o.description : '', publishedAt: String(o.publishedAt ?? '').slice(0, 10), videoUrl: String(o.videoUrl), posterUrl: https(o.posterUrl) ? String(o.posterUrl) : '' }));
    const photos = p
      .map(obj)
      .filter((o) => typeof o.id === 'string' && audienceOk(o.audience, space))
      .map((o) => ({
        id: String(o.id),
        description: typeof o.description === 'string' ? o.description : '',
        publishedAt: String(o.publishedAt ?? '').slice(0, 10),
        images: (Array.isArray(o.images) ? o.images : []).map(obj).filter((i) => https(i.url)).slice(0, 10).map((i) => ({ url: String(i.url), width: Number(i.width) || 0, height: Number(i.height) || 0 })),
      }))
      .filter((o) => o.images.length > 0);
    const byDate = <T extends { publishedAt: string }>(a: T, b: T) => b.publishedAt.localeCompare(a.publishedAt);
    return { videos: videos.sort(byDate), photos: photos.sort(byDate) };
  } catch {
    return null;
  }
}
