import { useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';

/** Largeur réelle de la scène (elle suit sa colonne). */
export function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    setWidth(el.clientWidth);
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

/** Préchargement : vrai quand toutes les images sont prêtes, `failed` si l'une manque. */
export function usePreload(srcs: string[]) {
  const key = srcs.join('|');
  const [state, setState] = useState<{ key: string; status: 'loading' | 'ready' | 'failed' }>({ key: '', status: 'loading' });
  useLayoutEffect(() => {
    let alive = true;
    const list = key.split('|').filter(Boolean);
    Promise.all(
      list.map(
        (src) =>
          new Promise<void>((ok, ko) => {
            const img = new Image();
            img.onload = () => (img.decode ? img.decode().then(ok, ok) : ok());
            img.onerror = () => ko(new Error(src));
            img.src = src;
          }),
      ),
    ).then(
      () => alive && setState({ key, status: 'ready' }),
      () => alive && setState({ key, status: 'failed' }),
    );
    return () => {
      alive = false;
    };
  }, [key]);
  return state.key === key ? state.status : 'loading';
}

/** En ligne ou non (bandeau « Hors connexion » sur la scène). */
const online = {
  subscribe: (cb: () => void) => {
    window.addEventListener('online', cb);
    window.addEventListener('offline', cb);
    return () => {
      window.removeEventListener('online', cb);
      window.removeEventListener('offline', cb);
    };
  },
  get: () => navigator.onLine,
};
export const useOnline = () => useSyncExternalStore(online.subscribe, online.get, () => true);

