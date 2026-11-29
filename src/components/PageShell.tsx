import type { ReactNode } from 'react';
import { Header } from './Header';
import { CONTAINER } from '../lib/layout';

/**
 * Cadre commun des pages (ordinateur) : même conteneur que la barre du haut (1280 px, marges de
 * 48 px), pour que le titre de la page soit aligné sur le logo ; titre en Fraunces 44 px.
 */

export function PageShell({ title, lead, actions, children }: { title: ReactNode; lead?: ReactNode; actions?: ReactNode; children: ReactNode }) {
  return (
    <>
      <Header />
      <main className={`${CONTAINER} flex-1 pb-24 pt-12`}>
        <div className="flex items-end justify-between gap-8">
          <div className="min-w-0">
            <h1 className="font-display text-[44px] leading-[1.08] tracking-[-0.01em] text-fg">{title}</h1>
            {lead && <p className="mt-3 max-w-[680px] text-[17px] leading-[1.6] text-fg-dim">{lead}</p>}
          </div>
          {actions && <div className="shrink-0">{actions}</div>}
        </div>
        <div className="mt-10">{children}</div>
      </main>
    </>
  );
}
