import { useEffect, useRef } from 'react';
import { animate, type AnimationPlaybackControlsWithThen } from 'framer-motion';

/**
 * Glisser d'une page à l'autre, comme le pager de l'application (screens/MainScreen.tsx), au
 * pavé tactile (deux doigts à l'horizontale) ou à la molette avec Maj :
 *  - la page suit les doigts, 1 pour 1 ; aux deux bouts de la liste elle résiste comme un
 *    élastique (× 0,22) ;
 *  - au lâcher (plus de mouvement depuis 140 ms), la page voisine arrive en rideau si le geste
 *    a dépassé 30 % de la largeur, son élan compris (vitesse × 0,22, plafonnée à 0,6 page,
 *    mêmes règles que l'application) ; sinon la page revient, ressort { stiffness 260, damping 30 } ;
 *  - un geste vertical, ou commencé sur un élément qui défile à l'horizontale, n'est pas pris.
 * La page est décalée avec la propriété CSS `translate` : elle s'ajoute aux autres animations.
 */
const RUBBER = 0.22;
const SETTLE = { type: 'spring' as const, stiffness: 260, damping: 30, mass: 1 };
const IDLE_MS = 140;

/** L'élément (ou un parent) défile-t-il lui-même à l'horizontale ? */
function scrollsSideways(el: Element | null): boolean {
  for (let e = el; e && e !== document.body; e = e.parentElement) {
    const cs = getComputedStyle(e);
    if ((cs.overflowX === 'auto' || cs.overflowX === 'scroll') && e.scrollWidth > e.clientWidth + 1) return true;
    if ((e as HTMLElement).dataset?.swipe === 'own') return true;
  }
  return false;
}

export function usePageSwipe(order: string[], current: string, go: (path: string, dir: 1 | -1, fromX: number) => void) {
  const ref = useRef<HTMLDivElement>(null);
  const live = useRef({ order, current, go });
  useEffect(() => {
    live.current = { order, current, go };
  });

  useEffect(() => {
    let x = 0; // décalage en px (négatif : vers la page suivante)
    let active = false;
    let decided: 'x' | 'y' | null = null;
    let timer = 0;
    let ctl: AnimationPlaybackControlsWithThen | null = null;
    const samples: { t: number; x: number }[] = [];
    const set = (v: number) => {
      x = v;
      if (ref.current) ref.current.style.translate = Math.abs(v) < 0.5 ? '' : `${v}px 0`;
    };
    const settle = (to: number, velocity: number, then?: () => void) => {
      ctl?.stop();
      ctl = animate(x, to, { ...SETTLE, velocity, onUpdate: set });
      ctl.then(() => then?.());
    };

    const release = () => {
      const { order: list, current: here, go: goTo } = live.current;
      const i = list.indexOf(here);
      const width = window.innerWidth;
      active = false;
      decided = null;
      // Vitesse sur les derniers instants du geste (px/s), comme l'application.
      const recent = samples.filter((s) => performance.now() - s.t < 200);
      const v = recent.length > 1 ? ((recent[recent.length - 1].x - recent[0].x) / Math.max(16, recent[recent.length - 1].t - recent[0].t)) * 1000 : 0;
      samples.length = 0;
      const reach = -(x / width) + Math.max(-0.6, Math.min(0.6, (-v / width) * RUBBER));
      const step: 0 | 1 | -1 = reach > 0.3 ? 1 : reach < -0.3 ? -1 : 0;
      const target = list[i + step];
      if (step !== 0 && target) {
        // Le rideau reprend le geste là où les doigts l'ont laissé (components/stage/Page.tsx) :
        // la page continue de son décalage actuel, la suivante arrive du bon côté.
        ctl?.stop();
        const fromX = x;
        goTo(target, step, fromX);
        // Le décalage affiché est remis à zéro par la page au moment où elle change (App.tsx) : le
        // routeur applique la navigation un peu plus tard, la remise à zéro ici faisait revenir la
        // page à sa place pendant une image.
        x = 0;
      } else {
        settle(0, v);
      }
    };

    const onWheel = (e: WheelEvent) => {
      const { order: list, current: here } = live.current;
      const i = list.indexOf(here);
      if (i < 0 || e.ctrlKey) return; // page hors de la liste, ou zoom au pavé
      const dx = e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX;
      const dy = e.shiftKey && !e.deltaX ? 0 : e.deltaY;
      if (!active) {
        if (Math.abs(dx) < 2 || decided === 'y') return;
        if (Math.abs(dy) >= Math.abs(dx)) {
          decided = 'y';
          window.clearTimeout(timer);
          timer = window.setTimeout(() => (decided = null), IDLE_MS);
          return;
        }
        if (scrollsSideways(e.target as Element)) return;
        active = true;
        decided = 'x';
        ctl?.stop();
      }
      e.preventDefault(); // pas de retour arrière du navigateur pendant le geste
      const width = window.innerWidth;
      let next = x - dx;
      // Élastique aux deux bouts de la liste.
      const atStart = i === 0 && next > 0;
      const atEnd = i === list.length - 1 && next < 0;
      if (atStart || atEnd) next = x - dx * RUBBER;
      next = Math.max(-width, Math.min(width, next));
      set(next);
      samples.push({ t: performance.now(), x: next });
      window.clearTimeout(timer);
      timer = window.setTimeout(release, IDLE_MS);
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.clearTimeout(timer);
      ctl?.stop();
    };
  }, []);

  return ref;
}
