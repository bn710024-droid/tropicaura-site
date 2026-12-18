import { useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { IoClose } from 'react-icons/io5';
import { Header } from './Header';
import { PageScene } from './PageScene';
import { sceneFor, type SceneId } from '../lib/scenes';
import { sceneOff, sceneUrl } from '../lib/tower';
import { CONTAINER } from '../lib/layout';
import { useStore } from '../store/StoreContext';
import { SheetContext } from './stage/context';
import { useT } from '../i18n';

/**
 * Cadre commun des pages (ordinateur) : même conteneur que la barre du haut (1280 px, marges de
 * 48 px), pour que le titre de la page soit aligné sur le logo ; titre en Fraunces 44 px.
 * Dans le rideau (panier, demande, commande) : pas de barre du haut, un en-tête du rideau qui
 * reste en haut pendant le défilement, avec le bouton pour fermer.
 */

/** Titre « affiche » (Commandes, Favoris, Profil) : la police du nom de la fiche produit, en capitales serrées. */
export const POSTER_TITLE = 'font-label font-black uppercase text-[56px] text-fg';
/** En style direct : `.font-label` impose son propre interlettrage. */
export const POSTER_STYLE = { letterSpacing: '-0.01em', lineHeight: 0.95 } as const;

export function PageShell({ title, lead, actions, children, poster = false, scene: wanted, sceneImage }: { title: ReactNode; lead?: ReactNode; actions?: ReactNode; children: ReactNode; poster?: boolean; scene?: SceneId; sceneImage?: string }) {
  const { isPro, doc } = useStore();
  const { t } = useT();
  // Photo de la tour : une page peut en recevoir une, ou n'en avoir « aucune ».
  const fromTower = wanted && sceneUrl(doc?.scenes, 'pages', wanted) ? wanted : undefined;
  const scene = sceneImage ? wanted : wanted && sceneOff(doc?.scenes, wanted) ? undefined : (fromTower ?? sceneFor(wanted, isPro));
  // Rideau avec décor : l'en-tête est posé sur l'image, puis reprend son fond dès qu'on défile.
  const topMark = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const { inSheet, close } = useContext(SheetContext);
  useEffect(() => {
    if (!inSheet || !scene || !topMark.current) return;
    const seen = new IntersectionObserver(([e]) => setScrolled(!e.isIntersecting));
    seen.observe(topMark.current);
    return () => seen.disconnect();
  }, [inSheet, scene]);
  if (inSheet) {
    return (
      <div className="relative pb-16">
        {scene && <PageScene id={scene} inSheet />}
        <div ref={topMark} aria-hidden className="absolute top-0 h-6 w-px" />
        <div className={`sticky top-0 z-20 transition-colors duration-300 ${scene && !scrolled ? '' : 'bg-sheet/90 backdrop-blur-xl'}`}>
          <div className={`${CONTAINER} flex items-center justify-between gap-8 pb-5 pt-8`}>
            <h1 className={scene ? `${POSTER_TITLE} min-w-0` : 'min-w-0 font-display text-[38px] leading-[1.08] tracking-[-0.01em] text-fg'} style={scene ? { ...POSTER_STYLE, textShadow: '0 2px 30px rgba(0,0,0,0.35)' } : undefined}>{title}</h1>
            <div className="flex shrink-0 items-center gap-3">
              {actions}
              <button type="button" onClick={close} aria-label={t.common.close} title={t.misc.closeEsc} className={`grid h-12 w-12 place-items-center rounded-full text-fg transition-colors ${scene && !scrolled ? 'bg-black/55 backdrop-blur-md hover:bg-black/75' : 'bg-white/[0.07] hover:bg-white/[0.14]'}`}>
                <IoClose size={22} />
              </button>
            </div>
          </div>
        </div>
        <div className={`${CONTAINER} relative ${scene ? 'sheet-scene-gap over-scene' : ''}`}>
          {lead && <p className="max-w-[680px] text-[17px] leading-[1.6] text-fg-dim">{lead}</p>}
          <div className={lead ? 'mt-8' : 'mt-4'}>{children}</div>
        </div>
      </div>
    );
  }
  return (
    <>
      {scene && <PageScene id={scene} image={sceneImage} />}
      <Header />
      <main className={`${CONTAINER} relative z-[2] flex-1 pb-24 ${scene ? 'pt-10' : 'pt-12'}`}>
        <div className={`flex justify-between gap-8 ${scene ? 'page-head items-start' : 'items-end'}`}>
          <div className="min-w-0">
            <h1 className={poster ? POSTER_TITLE : 'font-display text-[44px] leading-[1.08] tracking-[-0.01em] text-fg'} style={poster ? { ...POSTER_STYLE, ...(scene && { fontSize: 72, textShadow: '0 2px 30px rgba(0,0,0,0.35)' }) } : undefined}>{title}</h1>
            {lead && <p className={`mt-3 max-w-[680px] text-[17px] leading-[1.6] ${scene ? 'on-scene font-bold text-fg/90' : 'text-fg-dim'}`}>{lead}</p>}
          </div>
          {actions && <div className="shrink-0">{actions}</div>}
        </div>
        <div className={scene ? 'over-scene mt-6' : 'mt-10'}>{children}</div>
      </main>
    </>
  );
}
