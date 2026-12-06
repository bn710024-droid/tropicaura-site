import type { CSSProperties } from 'react';
import type { Pose } from './timeline';

/** Fichiers du kit, servis par le site (`public/suivi/`). Les PNG d'origine y sont aussi, en WebP léger. */
export const SUIVI = '/suivi';
export const asset = {
  crateBack: `${SUIVI}/cagette/cagette-fond.webp`,
  crateFront: `${SUIVI}/cagette/cagette-avant.webp`,
  doorBack: `${SUIVI}/porte/porte-fond.webp`,
  doorFront: `${SUIVI}/porte/porte-avant.webp`,
  foliage: `${SUIVI}/porte/ombre-feuillage.webp`,
  stamp: `${SUIVI}/produits-demo/tampon.webp`,
  leaf: (n: number) => `${SUIVI}/produits-demo/feuille-${n}.webp`,
  mango: (n: number) => `${SUIVI}/produits-demo/mangue-${n}.webp`,
  video: (name: string, ext: 'webm' | 'mp4' | 'webp') => `${SUIVI}/videos/${name}.${ext}`,
};

/** Fond de scène : dégradé radial vert profond, lumière chaude en haut à gauche (§ 4.1). */
export const SCENE_BG: CSSProperties = {
  backgroundColor: '#060D08',
  backgroundImage:
    'radial-gradient(circle at 0% 0%, rgba(255,200,130,0.25), rgba(255,200,130,0) 45%), radial-gradient(ellipse 75% 70% at 50% 48%, #16301F, #060D08)',
};

/** Pose → transformation CSS (le point d'ancrage est fixé par `transform-origin`). */
export function poseCss(p: Pose, k = 1, extra = '') {
  return `translate(${p.x * k}px, ${p.y * k}px) ${extra} rotate(${p.r}deg) scale(${p.sx}, ${p.sy})`;
}

/** Applique un style à un élément sans passer par React (une fois par image). */
export function put(el: HTMLElement | SVGElement | null | undefined, style: Partial<CSSStyleDeclaration>) {
  if (el) Object.assign(el.style, style);
}

