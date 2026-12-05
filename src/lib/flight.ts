import { animate } from 'framer-motion';

/**
 * Le produit qui « descend » dans le panier (vidéo de référence du 04/12/2026) : au clic sur
 * « + » ou « Ajouter », une copie de la photo saute un peu vers le haut, puis tombe en courbe
 * jusqu'au sac de la barre du bas en rétrécissant (≈ 0,7 s). À l'arrivée, la barre rebondit, son
 * compteur change et son total défile. Tant qu'un produit vole, la barre garde l'ancien compte :
 * il change au moment où le produit tombe dedans.
 */

/** Barre du bas (ordinateur) : géométrie partagée par la barre, le vol et le rideau. */
export const DOCK = { width: 460, height: 64, bottom: 24, bag: 44, pad: 10 } as const;

/** « + » qui ouvre la fiche (emballage à choisir) : la fiche s'ouvre après l'enfoncement du bouton (80 ms). */
export const OPEN_AFTER_PRESS_MS = 120;

/** Couleurs de départ du rideau : celles de la barre (vert des particuliers, or des pros). */
export const DOCK_FILL = { retail: '#a8d54f', pro: '#f0c04f' } as const;

export function dockRect() {
  const vw = document.documentElement.clientWidth; // sans la barre de défilement, comme les éléments fixes
  const left = (vw - DOCK.width) / 2;
  const top = window.innerHeight - DOCK.bottom - DOCK.height;
  return { left, top, width: DOCK.width, height: DOCK.height, right: left + DOCK.width, bottom: top + DOCK.height };
}

/**
 * Panier du haut de la fiche : tant qu'on est en haut d'une fiche, la barre du bas recouvrirait
 * les vignettes ; le panier se range alors dans la barre de la fiche (à côté du cœur), et c'est
 * lui qui reçoit les produits et d'où part le rideau.
 */
let topTarget: HTMLElement | null = null;
const targetListeners = new Set<() => void>();
export function setTopCartTarget(el: HTMLElement | null) {
  if (topTarget === el) return;
  topTarget = el;
  targetListeners.forEach((fn) => fn());
}
export function subscribeTopTarget(fn: () => void) {
  targetListeners.add(fn);
  return () => {
    targetListeners.delete(fn);
  };
}
export const hasTopTarget = () => !!topTarget?.isConnected;

export type CartRect = { left: number; top: number; right: number; bottom: number; radius: number };

/** Où est le panier en ce moment (repos) : en haut de la fiche, ou la barre du bas. */
export function cartRect(): CartRect {
  if (topTarget?.isConnected) {
    const r = topTarget.getBoundingClientRect();
    return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, radius: r.height / 2 };
  }
  const d = dockRect();
  return { ...d, radius: DOCK.height / 2 };
}

/** Centre du sac, au repos (même quand la barre n'est pas encore montée). */
function bagCenter() {
  if (topTarget?.isConnected) {
    const icon = topTarget.querySelector('[data-cart-icon]') ?? topTarget;
    const r = icon.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }
  const r = dockRect();
  return { x: r.left + DOCK.pad + DOCK.bag / 2, y: r.top + DOCK.height / 2 };
}

let pending = 0;
const listeners = new Set<() => void>();
export const flightsPending = () => pending > 0;
export function onLand(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
const land = () => listeners.forEach((fn) => fn());

const DURATION = 0.7;
const MAX_SIZE = 190;

export function flyToCart(source: Element | null | undefined, src: string | undefined) {
  const box = source?.getBoundingClientRect();
  if (!box || !src || box.width === 0) {
    land();
    return;
  }
  const size = Math.min(MAX_SIZE, box.width, box.height);
  const from = { x: box.left + box.width / 2, y: box.top + box.height / 2 };
  const to = bagCenter();
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  // Saut bien visible avant la chute (le produit « sort » de sa photo), puis courbe jusqu'au sac.
  const lift = Math.min(150, 80 + Math.abs(dy) * 0.15);

  const el = document.createElement('img');
  el.src = src;
  el.alt = '';
  el.setAttribute('aria-hidden', 'true');
  Object.assign(el.style, {
    position: 'fixed',
    left: `${from.x - size / 2}px`,
    top: `${from.y - size / 2}px`,
    width: `${size}px`,
    height: `${size}px`,
    objectFit: 'contain',
    zIndex: '95',
    pointerEvents: 'none',
    filter: 'drop-shadow(0 14px 18px rgba(0,0,0,0.45))',
    willChange: 'transform',
  });
  document.body.appendChild(el);
  pending += 1;
  const times = [0, 0.3, 1];
  const ease = ['easeOut', [0.5, 0, 0.9, 0.45]] as never;
  animate(
    el,
    {
      x: [0, dx * 0.18, dx],
      y: [0, -lift, dy],
      scale: [1, 1.08, 44 / size / 1.6],
      rotate: [0, -10, 16],
      opacity: [1, 1, 0.85],
    },
    { duration: DURATION, times, ease },
  ).then(() => {
    el.remove();
    pending = Math.max(0, pending - 1);
    land();
  });
}
