import { useEffect, useMemo, useState } from 'react';
import { useStore } from '../store/StoreContext';
import { fetchPublications, type Publications, type TeamVideo, type Topic } from './follow';
import { REFRESH_MS } from './tower';
import type { Product } from './types';
import { localeNow, tNow } from '../i18n';

/** Catégories de l'équipe (tour : shared/videos.js), dans l'ordre des filtres. Noms : dictionnaire « videos ». */
export const TOPICS: Topic[] = ['recolte', 'recette', 'coulisses'];
export type TopicFilter = Topic | 'tout';
export const FILTERS: TopicFilter[] = ['tout', ...TOPICS];
export const topicFilter = (v: string | null): TopicFilter => FILTERS.find((f) => f === v) ?? 'tout';
/** Nom d'un filtre (« Récoltes »), dans la langue affichée. */
export const filterLabel = (f: TopicFilter) => tNow().videos.filters[f];
/** Nom d'une catégorie au singulier (« Récolte ») ; vide si inconnue. */
export const topicName = (t?: Topic) => (t ? (tNow().videos.topic[t] ?? '') : '');

export const clock = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.floor(sec) % 60).padStart(2, '0')}`;
export const dateText = (iso: string) => {
  const d = new Date(`${iso}T12:00:00`);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString(localeNow(), { day: 'numeric', month: 'long', year: 'numeric' });
};

/** Dernière lecture, par espace : passer de la galerie à une vidéo n'attend pas le réseau. */
const kept: Partial<Record<'b2c' | 'b2b', Publications>> = {};

/** Publications de l'espace du client, relues régulièrement. `null` : la tour ne répond pas. */
export function usePublications(): Publications | null | 'loading' {
  const { isPro } = useStore();
  const space = isPro ? 'b2b' : 'b2c';
  const [got, setGot] = useState<{ space: string; pubs: Publications | null } | null>(null);
  useEffect(() => {
    let alive = true;
    const load = () =>
      fetchPublications(space).then((p) => {
        if (!alive) return;
        if (p) kept[space] = p;
        setGot({ space, pubs: p ?? kept[space] ?? null });
      });
    load();
    const timer = window.setInterval(load, REFRESH_MS);
    return () => {
      alive = false;
      window.clearInterval(timer);
    };
  }, [space]);
  if (got?.space === space) return got.pubs;
  return kept[space] ?? 'loading';
}

/** Produits d'une vidéo encore vendus dans l'espace et le pays du client. */
export function useVideoProducts(video?: TeamVideo): Product[] {
  const { catalog } = useStore();
  return useMemo(() => (video?.productIds ?? []).map((id) => catalog.byId[id]).filter(Boolean), [video, catalog]);
}
