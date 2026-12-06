import { useContext, type ReactNode } from 'react';
import { IoClose } from 'react-icons/io5';
import { Header } from './Header';
import { CONTAINER } from '../lib/layout';
import { SheetContext } from './stage/context';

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

export function PageShell({ title, lead, actions, children, poster = false }: { title: ReactNode; lead?: ReactNode; actions?: ReactNode; children: ReactNode; poster?: boolean }) {
  const { inSheet, close } = useContext(SheetContext);
  if (inSheet) {
    return (
      <div className="pb-16">
        <div className="sticky top-0 z-20 bg-sheet/90 backdrop-blur-xl">
          <div className={`${CONTAINER} flex items-center justify-between gap-8 pb-5 pt-8`}>
            <h1 className="min-w-0 font-display text-[38px] leading-[1.08] tracking-[-0.01em] text-fg">{title}</h1>
            <div className="flex shrink-0 items-center gap-3">
              {actions}
              <button type="button" onClick={close} aria-label="Fermer" title="Fermer (Échap)" className="grid h-12 w-12 place-items-center rounded-full bg-white/[0.07] text-fg transition-colors hover:bg-white/[0.14]">
                <IoClose size={22} />
              </button>
            </div>
          </div>
        </div>
        <div className={CONTAINER}>
          {lead && <p className="max-w-[680px] text-[17px] leading-[1.6] text-fg-dim">{lead}</p>}
          <div className={lead ? 'mt-8' : 'mt-4'}>{children}</div>
        </div>
      </div>
    );
  }
  return (
    <>
      <Header />
      <main className={`${CONTAINER} flex-1 pb-24 pt-12`}>
        <div className="flex items-end justify-between gap-8">
          <div className="min-w-0">
            <h1 className={poster ? POSTER_TITLE : 'font-display text-[44px] leading-[1.08] tracking-[-0.01em] text-fg'} style={poster ? POSTER_STYLE : undefined}>{title}</h1>
            {lead && <p className="mt-3 max-w-[680px] text-[17px] leading-[1.6] text-fg-dim">{lead}</p>}
          </div>
          {actions && <div className="shrink-0">{actions}</div>}
        </div>
        <div className="mt-10">{children}</div>
      </main>
    </>
  );
}
