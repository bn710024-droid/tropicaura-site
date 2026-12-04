import { animate, type AnimationPlaybackControlsWithThen } from 'framer-motion';

/**
 * Toucher du site, repris de l'application (react-native-reanimated → framer-motion), pour
 * TOUS les boutons, liens, cartes, cœurs et « Ajouter » :
 *  1. une bulle part du point de clic (voir BUBBLE : l'application n'en a pas, valeurs choisies) ;
 *  2. l'élément s'enfonce (withTiming) puis rebondit au relâchement (withSpring) ;
 *  3. cœur et « + » : leur icône fait en plus un petit saut au clic (withSequence).
 * Un élément choisit son toucher avec `data-press="card|heart|add|dock|none"` ; sans attribut :
 * celui de `Pressable` (components/Tap.tsx), le bouton ordinaire de l'application.
 * Animations toujours actives : la préférence « réduire les animations » n'est pas appliquée.
 */

type Spring = { damping: number; stiffness: number };
type Kind = { to: number; down: number; up: Spring; icon?: { to: number; down: number; up: Spring } };

/** Courbe par défaut de withTiming dans reanimated : Easing.inOut(Easing.quad). */
export const EASE_IN_OUT_QUAD = [0.455, 0.03, 0.515, 0.955] as const;

/** Valeurs relevées dans l'application (fichier et ligne en commentaire). */
export const PRESS: Record<'button' | 'card' | 'heart' | 'add' | 'dock', Kind> = {
  // components/Tap.tsx : scaleTo 0.97, withTiming 80 ms ; relâché : withSpring { damping: 13, stiffness: 300 }.
  button: { to: 0.97, down: 80, up: { damping: 13, stiffness: 300 } },
  // components/ProductCard.tsx : 0.97 en 100 ms ; withSpring { damping: 14, stiffness: 260 }.
  card: { to: 0.97, down: 100, up: { damping: 14, stiffness: 260 } },
  // components/HeartButton.tsx : bouton 0.84 (Tap), icône 0.72 en 80 ms puis withSpring { damping: 7, stiffness: 320 }.
  heart: { to: 0.84, down: 80, up: { damping: 13, stiffness: 300 }, icon: { to: 0.72, down: 80, up: { damping: 7, stiffness: 320 } } },
  // components/ProductCard.tsx (« + ») : bouton 0.86 (Tap), icône 0.8 en 80 ms puis withSpring { damping: 8, stiffness: 320 }.
  add: { to: 0.86, down: 80, up: { damping: 13, stiffness: 300 }, icon: { to: 0.8, down: 80, up: { damping: 8, stiffness: 320 } } },
  // screens/ProductScreen.tsx (dock « Ajouter », PressableScale) : 0.94 en 90 ms ; withSpring { damping: 14, stiffness: 280 }.
  dock: { to: 0.94, down: 90, up: { damping: 14, stiffness: 280 } },
};

/**
 * Bulle : ABSENTE de l'application (aucun effet de ce genre dans Tap, PressableScale ni
 * ailleurs). Demandée par le cahier des charges ; valeurs choisies : un cercle de la couleur du
 * texte de l'élément, qui couvre l'élément en 450 ms avec la courbe du vol de photo de
 * l'application (lib/flight.tsx : bezier 0.33, 1, 0.68, 1) ; opacité 0,24, encore 0,18 à mi-course,
 * puis 0 — elle reste visible pendant qu'elle grandit.
 */
export const BUBBLE = { opacity: [0.24, 0.18, 0], times: [0, 0.45, 1], duration: 450, ease: [0.33, 1, 0.68, 1] as const };

const SELECTOR = 'button, a[href], [role="button"], [role="radio"], [role="switch"], [role="option"], summary';
const scales = new WeakMap<HTMLElement, { v: number; ctl?: AnimationPlaybackControlsWithThen }>();

function kindOf(el: HTMLElement): Kind | null {
  const k = el.dataset.press;
  if (k === 'none') return null;
  return PRESS[(k && k in PRESS ? k : 'button') as keyof typeof PRESS];
}

/** Échelle animée sur la propriété CSS `scale` : elle s'ajoute aux `transform` existants. */
function scaleTo(el: HTMLElement, to: number, how: { duration: number } | Spring) {
  const s = scales.get(el) ?? { v: 1 };
  scales.set(el, s);
  s.ctl?.stop();
  // Ressort : vitesse de départ nulle, comme withSpring après withTiming dans l'application.
  const opts = 'duration' in how ? { duration: how.duration / 1000, ease: EASE_IN_OUT_QUAD } : { type: 'spring' as const, ...how, mass: 1, velocity: 0 };
  s.ctl = animate(s.v, to, {
    ...opts,
    onUpdate: (v) => {
      s.v = v;
      el.style.scale = Math.abs(v - 1) < 0.0005 ? '' : String(v);
    },
  });
  return s.ctl;
}

function bubble(el: HTMLElement, x: number, y: number) {
  const r = el.getBoundingClientRect();
  if (r.width < 8 || r.height < 8) return;
  const style = getComputedStyle(el);
  const clip = document.createElement('span');
  clip.setAttribute('aria-hidden', 'true');
  Object.assign(clip.style, {
    position: 'fixed',
    left: `${r.left}px`,
    top: `${r.top}px`,
    width: `${r.width}px`,
    height: `${r.height}px`,
    borderRadius: style.borderRadius,
    overflow: 'hidden',
    pointerEvents: 'none',
    zIndex: '2147483000',
  } satisfies Partial<CSSStyleDeclaration>);
  // Rayon : jusqu'au coin le plus loin du point de clic.
  const size = 2 * Math.hypot(Math.max(x - r.left, r.right - x), Math.max(y - r.top, r.bottom - y));
  const dot = document.createElement('span');
  Object.assign(dot.style, {
    position: 'absolute',
    left: `${x - r.left - size / 2}px`,
    top: `${y - r.top - size / 2}px`,
    width: `${size}px`,
    height: `${size}px`,
    borderRadius: '50%',
    background: style.color,
    opacity: String(BUBBLE.opacity[0]),
    scale: '0',
  } satisfies Partial<CSSStyleDeclaration>);
  clip.appendChild(dot);
  document.body.appendChild(clip);
  animate(
    dot,
    { scale: [0, 1], opacity: BUBBLE.opacity },
    { duration: BUBBLE.duration / 1000, scale: { ease: BUBBLE.ease }, opacity: { times: BUBBLE.times, ease: 'linear' } },
  ).then(() => clip.remove());
}

/** Saut de l'icône, une image après le clic : le cœur change d'icône (vide → plein) au clic. */
function iconHop(el: HTMLElement, k: Kind) {
  if (!k.icon) return;
  const { to, down, up } = k.icon;
  requestAnimationFrame(() => {
    const icon = el.querySelector<HTMLElement>('svg');
    if (icon) scaleTo(icon, to, { duration: down }).then(() => scaleTo(icon, 1, up));
  });
}

/** Branche le toucher sur tout le document. Renvoie la fonction qui le débranche. */
export function installPress(): () => void {
  let held: { el: HTMLElement; k: Kind } | null = null;
  const release = () => {
    if (!held) return;
    scaleTo(held.el, 1, held.k.up);
    held = null;
  };
  const onDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    const el = (e.target as Element | null)?.closest<HTMLElement>(SELECTOR);
    if (!el || el.matches(':disabled, [aria-disabled="true"]')) return;
    const k = kindOf(el);
    if (!k) return;
    release();
    held = { el, k };
    bubble(el, e.clientX, e.clientY);
    scaleTo(el, k.to, { duration: k.down });
  };
  const onClick = (e: MouseEvent) => {
    const el = (e.target as Element | null)?.closest<HTMLElement>(SELECTOR);
    if (!el) return;
    const k = kindOf(el);
    if (k?.icon) iconHop(el, k);
  };
  document.addEventListener('pointerdown', onDown, true);
  window.addEventListener('pointerup', release, true);
  window.addEventListener('pointercancel', release, true);
  window.addEventListener('blur', release);
  document.addEventListener('click', onClick, true);
  return () => {
    document.removeEventListener('pointerdown', onDown, true);
    window.removeEventListener('pointerup', release, true);
    window.removeEventListener('pointercancel', release, true);
    window.removeEventListener('blur', release);
    document.removeEventListener('click', onClick, true);
  };
}
