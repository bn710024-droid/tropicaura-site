import { useCallback, useEffect, useMemo, useSyncExternalStore } from 'react';
import { useOrderItems } from '../pages/orders/items';
import { useStore } from '../store/StoreContext';
import { heroSlides } from './heroSlides';
import { EMPTY_BOX, dayStart, isUnread, markRead, moment, parseBox, receive, type Box, type InboxItem } from './inbox';
import { usePublications } from './videos';
import { useT } from '../i18n';

/** Un message et la page qu'il ouvre. */
export type InboxMessage = InboxItem<string, string>;

// ── État de lecture, gardé dans ce navigateur, un par compte (ou pour le visiteur).
const VISITOR = 'visiteur';
const key = (who: string) => `tropicaura-notifications:${who}`;
const boxes = new Map<string, Box>();
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};
function read(who: string): Box {
  const known = boxes.get(who);
  if (known) return known;
  let box = EMPTY_BOX;
  try {
    box = parseBox(localStorage.getItem(key(who)));
  } catch {
    // Stockage refusé : la boîte vaut pour cette visite.
  }
  boxes.set(who, box);
  return box;
}
function write(who: string, next: Box) {
  if (next === read(who)) return;
  boxes.set(who, next);
  try {
    localStorage.setItem(key(who), JSON.stringify(next));
  } catch {
    // Stockage plein ou refusé : l'état vaut pour cette visite.
  }
  listeners.forEach((l) => l());
}

/** Messages du moment, les mêmes que dans l'application : commandes, offres et annonces, vidéos et photos. */
function useMessages(): InboxMessage[] {
  const { doc, catalog, promotions, tracking, isPro } = useStore();
  const items = useOrderItems();
  const pubs = usePublications();
  const { t } = useT();
  return useMemo(() => {
    const orders = items.flatMap((o) =>
      (tracking[o.ref]?.notifications ?? []).flatMap((n): InboxMessage[] => {
        const at = moment(n.at);
        if (at === null) return [];
        return [{ id: `commande:${o.ref}:${n.status}:${at}`, kind: 'commande', title: n.title, body: n.message.includes(o.ref) ? n.message : [isPro ? t.misc.notifications.requestRef(o.ref) : t.misc.notifications.orderRef(o.ref), n.message].filter(Boolean).join(' · '), at, image: o.thumb, open: `/commandes/en-cours/${o.ref}` }];
      }),
    );
    const campaigns = doc?.campaigns ?? [];
    const starts = new Map<string, string | null>(promotions.map((p) => [`promo-${p.id}`, p.startsAt]));
    const offers = heroSlides(promotions, campaigns, catalog.byId, doc?.resolved.currency ?? 'EUR')
      .filter((s) => s.title)
      .map((s): InboxMessage => ({ id: `offre:${s.key}:${starts.get(s.key) ?? ''}`, kind: 'offre', title: s.title, body: s.body, at: moment(starts.get(s.key)), image: s.photo, open: s.to ?? '/' }));
    const published = pubs && pubs !== 'loading' ? pubs : { videos: [], photos: [] };
    const films = published.videos.map((v): InboxMessage => ({ id: `video:${v.id}`, kind: 'video', title: v.title, body: v.description || t.videos.newVideo, at: dayStart(v.publishedAt), dayOnly: true, image: v.posterUrl, open: `/videos/${v.id}` }));
    const photos = published.photos.map((p): InboxMessage => ({ id: `photo:${p.id}`, kind: 'photo', title: t.videos.newPhotos(p.images.length), body: p.description, at: dayStart(p.publishedAt), dayOnly: true, image: p.images[0].url, open: '/videos' }));
    return [...orders, ...offers, ...films, ...photos];
  }, [doc, catalog, promotions, tracking, isPro, items, pubs, t]);
}

export function useInbox() {
  const { account } = useStore();
  const who = account?.id ?? VISITOR;
  const messages = useMessages();
  const box = useSyncExternalStore(subscribe, () => read(who));
  useEffect(() => {
    if (messages.length > 0) write(who, receive(read(who), messages));
  }, [who, messages]);
  const unread = useMemo(() => messages.filter((m) => isUnread(m, box)).map((m) => m.id), [messages, box]);
  const readAll = useCallback(() => write(who, markRead(read(who), messages.map((m) => m.id))), [who, messages]);
  return { messages, box, unread, readAll };
}
