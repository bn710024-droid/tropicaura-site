import { createContext } from 'react';

/** Sens du passage d'une page à l'autre (components/stage/Page.tsx). */
export type NavMotion = { dir: 1 | -1; fromX: number };
export const NavContext = createContext<NavMotion>({ dir: 1, fromX: 0 });

/** Page affichée dans le rideau, et comment le fermer (components/stage/Curtain.tsx). */
export const SheetContext = createContext<{ inSheet: boolean; close: () => void }>({ inSheet: false, close: () => {} });

/** Défilement « logique » : celui de la page, même quand la scène est figée sous le rideau. */
let logicalScroll: () => number = () => window.scrollY;
export const setLogicalScroll = (fn: () => number) => {
  logicalScroll = fn;
};
export const readLogicalScroll = () => logicalScroll();
