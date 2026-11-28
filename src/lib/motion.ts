// Jetons d'animation partagés — reprennent la sensation « ressort » de l'application de
// référence (react-native-reanimated : withSpring, PressableScale, BumpText, FadeInDown)
// transposée à framer-motion pour le web. Un seul endroit à régler pour toute l'app.
import type { Transition, Variants } from 'framer-motion';

/** Ressort « snap » — pression d'un bouton, carte qui s'enfonce sous le doigt/la souris. */
export const springSnap: Transition = { type: 'spring', stiffness: 520, damping: 30, mass: 0.6 };

/** Ressort plus ample — apparition de panneaux, sélection de carte, carrousel. */
export const springSoft: Transition = { type: 'spring', stiffness: 260, damping: 26, mass: 0.7 };

/** Pression tactile/souris : s'enfonce légèrement puis rebondit (repris de `.press`/PressableScale). */
export const pressTap = {
  whileTap: { scale: 0.94 },
  whileHover: { scale: 1.03 },
  transition: springSnap,
};

/** Pression plus marquée (boutons principaux, carte de format). */
export const pressTapDeep = {
  whileTap: { scale: 0.96 },
  transition: springSnap,
};

/** Apparition échelonnée d'une grille/liste (FadeInDown de la référence). */
export const listItem: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { ...springSoft, delay: Math.min(i, 8) * 0.045 },
  }),
};

/** Entrée/sortie d'une ligne de panier ou d'un toast (FadeInDown + FadeOut + LinearTransition). */
export const cartLineVariants: Variants = {
  hidden: { opacity: 0, height: 0, y: -8 },
  show: { opacity: 1, height: 'auto', y: 0, transition: springSoft },
  exit: { opacity: 0, x: -24, transition: { duration: 0.18 } },
};

/** Transition de page (glissement doux + fondu), sens repris de SWIPE_FORWARD de référence. */
export const pageVariants: Variants = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0, transition: { ...springSoft, delay: 0.02 } },
  exit: { opacity: 0, y: -6, transition: { duration: 0.14 } },
};

/** Fondu-échelle d'une photo de produit au changement de format/variante (ArcCarousel). */
export const imageSwapVariants: Variants = {
  initial: { opacity: 0, scale: 0.92 },
  animate: { opacity: 1, scale: 1, transition: springSoft },
  exit: { opacity: 0, scale: 0.94, transition: { duration: 0.12 } },
};

/** Toast : glisse et rebondit depuis le bas. */
export const toastVariants: Variants = {
  hidden: { opacity: 0, y: 24, scale: 0.96 },
  show: { opacity: 1, y: 0, scale: 1, transition: springSnap },
  exit: { opacity: 0, y: 12, scale: 0.98, transition: { duration: 0.16 } },
};
