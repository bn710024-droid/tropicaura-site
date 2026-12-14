/** Décor de chaque page et hauteur du cadrage : le sujet reste visible même sur un écran peu haut. */
export const SCENES = {
  marche: { src: '/decors/marche.webp', y: '50%' },
  favoris: { src: '/decors/favoris.webp', y: '45%' },
  panier: { src: '/decors/panier.webp', y: '30%' },
  profil: { src: '/decors/profil.webp', y: '60%' },
  suivi: { src: '/suivi/v2/validee-ordi.webp', y: '50%' },
  historique: { src: '/decors/historique.webp', y: '75%' },
} as const;
export type SceneId = keyof typeof SCENES;

/** Espace pros : une photo seulement sur les demandes ; les autres pages restent sobres. */
export const PRO_SCENES: Partial<Record<SceneId, { src: string; y: string }>> = {
  panier: { src: '/decors/panier-pro.webp', y: '60%' },
  suivi: { src: '/suivi/v2/validee-pro-ordi.webp', y: '30%' },
};

/** Le décor demandé, ou rien quand cette page n'en a pas dans cet espace. */
export const sceneFor = (id: SceneId | undefined, isPro: boolean) => (id && (!isPro || PRO_SCENES[id]) ? id : undefined);
