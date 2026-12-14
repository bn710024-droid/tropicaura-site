import { useCallback, useEffect, useMemo, useSyncExternalStore } from 'react';
import { useStore } from '../store/StoreContext';
import { TOWER } from './tower';

/**
 * Vues, J'aime et commentaires des vidéos et des photos, gardés dans ce navigateur. Avec un compte,
 * l'état complet part vers la tour (même format que l'application : `?public=reactions`) ; le
 * renvoyer ne change rien. Sans compte, les J'aime attendent ici et rejoignent le compte créé ensuite.
 */
export type MyComment = { id: string; text: string; at: number };
type State = { views: string[]; likes: string[]; comments: Record<string, MyComment[]> };
type All = Record<string, State>;

const KEY = 'tropicaura-web-reactions-v1';
const VISITOR = 'visiteur';
const EMPTY: State = { views: [], likes: [], comments: {} };
const SEND_AFTER_MS = 2000;

const ids = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);
function load(): All {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    if (!raw || typeof raw !== 'object') return {};
    return Object.fromEntries(
      Object.entries(raw as Record<string, Partial<State>>).map(([who, s]) => [
        who,
        { views: ids(s?.views), likes: ids(s?.likes), comments: s?.comments && typeof s.comments === 'object' && !Array.isArray(s.comments) ? s.comments : {} },
      ]),
    );
  } catch {
    return {};
  }
}

let all: All | null = null;
const read = () => (all ??= load());
const listeners = new Set<() => void>();
function write(next: All) {
  all = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Stockage plein ou refusé : l'état vaut pour cette visite.
  }
  listeners.forEach((l) => l());
}
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

const plus = (list: string[], id: string) => (list.includes(id) ? list : [...list, id]);
const same = (a: State, b: State) => JSON.stringify(a) === JSON.stringify(b);

export function useReactions() {
  const { account } = useStore();
  const who = account?.id ?? VISITOR;
  const everyone = useSyncExternalStore(subscribe, read);
  const mine = everyone[who] ?? EMPTY;

  const change = useCallback(
    (fn: (s: State) => State) => {
      const now = read();
      const next = fn(now[who] ?? EMPTY);
      if (next !== (now[who] ?? EMPTY)) write({ ...now, [who]: next });
    },
    [who],
  );

  // Compte créé après coup : ce qu'on a aimé en visiteur le suit.
  useEffect(() => {
    const visitor = read()[VISITOR];
    if (who === VISITOR || !visitor) return;
    const own = read()[who] ?? EMPTY;
    write({ ...Object.fromEntries(Object.entries(read()).filter(([k]) => k !== VISITOR)), [who]: { ...own, views: [...new Set([...own.views, ...visitor.views])], likes: [...new Set([...own.likes, ...visitor.likes])] } });
  }, [who]);

  return useMemo(
    () => ({
      views: mine.views,
      likes: mine.likes,
      comments: mine.comments,
      see: (id: string) => change((s) => (s.views.includes(id) ? s : { ...s, views: plus(s.views, id) })),
      toggleLike: (id: string) => change((s) => ({ ...s, likes: s.likes.includes(id) ? s.likes.filter((x) => x !== id) : plus(s.likes, id) })),
      addComment: (id: string, raw: string) => {
        const text = raw.trim().slice(0, 300);
        if (!text) return;
        const at = Date.now();
        change((s) => ({ ...s, comments: { ...s.comments, [id]: [...(s.comments[id] ?? []), { id: at.toString(36), text, at }] } }));
      },
      removeComment: (id: string, comment: string) => change((s) => ({ ...s, comments: { ...s.comments, [id]: (s.comments[id] ?? []).filter((c) => c.id !== comment) } })),
    }),
    [mine, change],
  );
}

/** Envoie l'état du compte à la tour, peu après chaque geste. Un envoi raté repart au geste suivant ou à la visite suivante. */
export function useReactionsSync() {
  const { account, isPro } = useStore();
  const everyone = useSyncExternalStore(subscribe, read);
  const id = account?.id;
  const name = account?.name ?? '';
  const mine = id ? everyone[id] : undefined;
  useEffect(() => {
    if (!id || !mine || same(mine, EMPTY)) return;
    const timer = window.setTimeout(() => {
      const comments = Object.entries(mine.comments).flatMap(([publicationId, list]) => list.map((c) => ({ ...c, publicationId })));
      // Le prénom seul accompagne les gestes : la zone des commentaires l'annonce.
      const body = JSON.stringify({ account: { id, name: name.trim().split(/\s+/)[0], type: isPro ? 'pro' : 'particulier' }, views: mine.views, likes: mine.likes, comments });
      fetch(`${TOWER}/api/publications?public=reactions`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body }).catch(() => {
        // Réseau coupé : l'état reste ici et repart plus tard.
      });
    }, SEND_AFTER_MS);
    return () => window.clearTimeout(timer);
  }, [id, name, isPro, mine]);
}
