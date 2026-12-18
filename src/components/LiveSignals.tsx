import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useReactionsSync } from '../lib/reactions';
import { play } from '../lib/sounds';
import { useStore } from '../store/StoreContext';
import { useToast } from '../store/ToastContext';
import { useT } from '../i18n';

const TABS = new Set(['/', '/videos', '/favoris', '/commandes', '/profil']);

/**
 * Comme dans l'application (components/LiveSignals.tsx) : le panier, les favoris, un cadeau gagné et
 * une commande envoyée s'entendent ; une nouvelle étape de commande s'annonce sur toutes les pages.
 */
export function LiveSignals() {
  const { account, cart, favorites, orders, proRequests, tracking, promoProgress } = useStore();
  const toast = useToast();
  const { t: tr } = useT();
  const navigate = useNavigate();
  const who = account?.id ?? '';
  useReactionsSync();
  // Pages : ouvrir une fiche, une vidéo ou le panier monte ; en revenir descend ; changer d'onglet effleure.
  const { pathname } = useLocation();
  const page = useRef(pathname);
  useEffect(() => {
    const from = page.current;
    page.current = pathname;
    if (from === pathname) return;
    // D'une vidéo à l'autre : la salle de projection a son propre son.
    if (from.startsWith('/videos/') && pathname.startsWith('/videos/')) return;
    // Une fiche produit s'ouvre et se referme sans bruit : on en parcourt beaucoup.
    const product = (p: string) => p.startsWith('/produit/');
    if (product(pathname) || (product(from) && TABS.has(pathname))) return;
    const depth = (p: string) => (TABS.has(p) ? 0 : 1);
    const move = depth(pathname) - depth(from);
    play(move > 0 ? 'open' : move < 0 ? 'close' : 'select');
  }, [pathname]);

  const won = promoProgress().filter((x) => x.reached).map((x) => x.promo.id).join('|');
  const placed = orders.length + proRequests.length;

  const before = useRef({ who, cart, favorites, won, placed });
  useEffect(() => {
    const prev = before.current;
    before.current = { who, cart, favorites, won, placed };
    if (prev.who !== who) return;
    if (placed > prev.placed) {
      play('success');
      return;
    }
    if (favorites.length > prev.favorites.length) play('love');
    if (prev.cart === cart) return;
    const ids = [...new Set([...Object.keys(prev.cart), ...Object.keys(cart)])];
    const more = ids.some((id) => (cart[id] ?? 0) > (prev.cart[id] ?? 0));
    if (more) play('add');
    else if (Object.keys(cart).length > 0 && ids.some((id) => (cart[id] ?? 0) < (prev.cart[id] ?? 0))) play('remove');
    const had = new Set(prev.won.split('|'));
    if (more && won.split('|').some((id) => id && !had.has(id))) play('reward');
  }, [who, cart, favorites, won, placed]);

  // La première lecture du suivi sert de référence : seuls les changements s'annoncent.
  const seen = useRef<{ who: string; steps: Map<string, string> }>({ who, steps: new Map() });
  useEffect(() => {
    const known = seen.current.who === who ? seen.current.steps : new Map<string, string>();
    const list = Object.entries(tracking);
    const moved = list.find(([ref, t]) => known.has(ref) && known.get(ref) !== t.status);
    seen.current = { who, steps: new Map(list.map(([ref, t]) => [ref, t.status])) };
    const last = moved?.[1].notifications.at(-1);
    if (!last) return;
    play('notice', false);
    toast(`${last.title} · ${moved?.[0]}`, { action: { label: tr.misc.follow, onPress: () => navigate('/commandes') }, durationMs: 6000 });
  }, [who, tracking, toast, navigate, tr]);
  return null;
}
