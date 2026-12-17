import { PRO_SCENES, SCENES, type SceneId } from '../lib/scenes';
import { useStore } from '../store/StoreContext';
import { sceneOff, sceneUrl } from '../lib/tower';

const FADE = 'linear-gradient(180deg, #000 0%, #000 56%, rgba(0,0,0,0.5) 78%, transparent 100%)';
const VEIL = 'linear-gradient(180deg, rgba(5,7,10,0.45) 0%, rgba(5,7,10,0) 30%, rgba(5,7,10,0) 36%, rgba(5,7,10,0.62) 74%, rgba(5,7,10,0.8) 100%)';

/** Décor d'une page, bord à bord sous la barre du haut (ou en haut du rideau) ; son bas se fond dans la page, comme Commandes. */
export function PageScene({ id, inSheet = false, image }: { id: SceneId; inSheet?: boolean; /** Image de l'équipe à la place du décor (promotion). */ image?: string }) {
  const { isPro, doc } = useStore();
  // Photo réglée dans la tour (ordinateur) ; le fond du suivi des particuliers est celui de l'étape « validée ».
  const custom = !isPro && id === 'suivi' ? sceneUrl(doc?.scenes, 'steps', 'validee') : sceneUrl(doc?.scenes, 'pages', id);
  const own = (isPro ? PRO_SCENES : SCENES)[id];
  if (!image && sceneOff(doc?.scenes, id)) return null;
  const picture = image ? { src: image, y: '50%' } : custom ? { src: custom, y: own?.y ?? '50%' } : own;
  if (!picture) return null;
  const { src, y } = picture;
  return (
    <div aria-hidden className={`${id === 'marche' ? 'market-scene' : 'page-scene'} pointer-events-none absolute inset-x-0 ${inSheet ? 'top-0' : 'top-[76px] z-[1]'} overflow-hidden`} style={{ WebkitMaskImage: FADE, maskImage: FADE }}>
      <img src={src} alt="" fetchPriority="high" className="h-full w-full object-cover" style={{ objectPosition: `50% ${y}` }} />
      <div className="absolute inset-0" style={{ background: VEIL }} />
    </div>
  );
}
