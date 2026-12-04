// Jetons d'animation partagés — reprennent la sensation « ressort » de l'application de
// référence (react-native-reanimated : withSpring, PressableScale, BumpText, FadeInDown)
// transposée à framer-motion pour le web. Un seul endroit à régler pour toute l'app.
import type { Transition, Variants } from 'framer-motion';

/** Ressort « snap » — pression d'un bouton, carte qui s'enfonce sous le doigt/la souris. */
export const springSnap: Transition = { type: 'spring', stiffness: 520, damping: 30, mass: 0.6 };

/** Ressort plus ample — apparition de panneaux, sélection de carte, carrousel. */
export const springSoft: Transition = { type: 'spring', stiffness: 260, damping: 26, mass: 0.7 };

/**
 * Survol seulement : l'enfoncement au clic est commun à tout le site (lib/press.ts, valeurs de
 * l'application) ; un `whileTap` ici s'y ajouterait.
 */
export const pressTap = {
  whileHover: { scale: 1.03 },
  transition: springSnap,
};

/**
 * Apparition d'une carte : FadeInDown de l'application (components/ProductCard.tsx) — opacité 0
 * et 25 px plus bas (valeurs de reanimated 4.7.1), 420 ms, courbe par défaut de withTiming
 * (inOut quad) ; décalage 55 ms pour les six premières, puis 0 ou 60 ms selon la colonne.
 */
export const cardDelay = (i: number) => (i < 6 ? i * 0.055 : (i % 2) * 0.06);
export const listItem: Variants = {
  hidden: { opacity: 0, y: 25 },
  show: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.42, ease: [0.455, 0.03, 0.515, 0.955], delay: cardDelay(i) },
  }),
};

/** Entrée/sortie d'une ligne de panier ou d'un toast (FadeInDown + FadeOut + LinearTransition). */
export const cartLineVariants: Variants = {
  hidden: { opacity: 0, height: 0, y: -8 },
  show: { opacity: 1, height: 'auto', y: 0, transition: springSoft },
  exit: { opacity: 0, x: -24, transition: { duration: 0.18 } },
};

/**
 * Changement de page : celui de l'application sur ordinateur (screens/MainScreen.tsx,
 * DesktopPage) — la page entre en 320 ms (fondu + 14 px vers le haut), sort en 140 ms,
 * courbe Easing.out(Easing.cubic).
 */
const EASE_OUT_CUBIC = [0.215, 0.61, 0.355, 1] as const;
export const pageVariants: Variants = {
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.32, ease: EASE_OUT_CUBIC } },
  exit: { opacity: 0, y: 14, transition: { duration: 0.14, ease: EASE_OUT_CUBIC } },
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
