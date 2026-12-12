const FADE = 'linear-gradient(180deg, #000 0%, #000 56%, rgba(0,0,0,0.5) 78%, transparent 100%)';
const VEIL = 'linear-gradient(180deg, rgba(5,7,10,0.45) 0%, rgba(5,7,10,0) 30%, rgba(5,7,10,0) 36%, rgba(5,7,10,0.62) 74%, rgba(5,7,10,0.8) 100%)';

/** Décor de chaque page et hauteur du cadrage : le sujet reste visible même sur un écran peu haut. */
const SCENES = {
  marche: { src: '/decors/marche.webp', y: '62%' },
  favoris: { src: '/decors/favoris.webp', y: '88%' },
  panier: { src: '/decors/panier.webp', y: '88%' },
  profil: { src: '/decors/profil.webp', y: '48%' },
  historique: { src: '/suivi/v2/validee-ordi.webp', y: '62%' },
} as const;
export type SceneId = keyof typeof SCENES;

/** Décor d'une page, bord à bord sous la barre du haut (ou en haut du rideau) ; son bas se fond dans la page, comme Commandes. */
export function PageScene({ id, inSheet = false, image }: { id: SceneId; inSheet?: boolean; /** Image de l'équipe à la place du décor (promotion). */ image?: string }) {
  const { src, y } = image ? { src: image, y: '50%' } : SCENES[id];
  return (
    <div aria-hidden className={`${id === 'marche' ? 'market-scene' : 'page-scene'} pointer-events-none absolute inset-x-0 ${inSheet ? 'top-0' : 'top-[76px] z-[1]'} overflow-hidden`} style={{ WebkitMaskImage: FADE, maskImage: FADE }}>
      <img src={src} alt="" fetchPriority="high" className="h-full w-full object-cover" style={{ objectPosition: `50% ${y}` }} />
      <div className="absolute inset-0" style={{ background: VEIL }} />
    </div>
  );
}
