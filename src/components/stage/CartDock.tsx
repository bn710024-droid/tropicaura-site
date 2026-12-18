import { useEffect, useSyncExternalStore } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { IoArrowForward, IoBagHandleOutline, IoDocumentTextOutline } from 'react-icons/io5';
import { DOCK, hasTopTarget, subscribeTopTarget } from '../../lib/flight';
import { Totals } from './Rolling';
import { useShownCart } from './useShownCart';
import { useT } from '../../i18n';

const GRADIENT = {
  retail: 'linear-gradient(180deg, #BDE365, #86B833)',
  pro: 'linear-gradient(180deg, #ffd97a, #e0a92c)',
} as const;

/**
 * Barre du bas (ordinateur) : apparaît dès qu'il y a un article, porte le compteur et le total,
 * reçoit les produits qui volent (lib/flight.ts) et devient le rideau quand on l'ouvre.
 * Devises jamais additionnées : une ligne par devise.
 */
export function CartDock({ visible: wanted, onOpen }: { visible: boolean; onOpen: () => void }) {
  const { shown, bag, isPro, label } = useShownCart();
  const { t } = useT();
  // En haut d'une fiche, le panier est rangé dans la barre de la fiche (lib/flight.ts).
  const topActive = useSyncExternalStore(subscribeTopTarget, hasTopTarget);
  const visible = wanted && !topActive;

  // Les notifications passent au-dessus de la barre.
  useEffect(() => {
    document.documentElement.style.setProperty('--dock-space', visible ? `${DOCK.bottom + DOCK.height + 16}px` : '24px');
  }, [visible]);

  const tone = isPro ? 'pro' : 'retail';
  const Icon = isPro ? IoDocumentTextOutline : IoBagHandleOutline;
  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          key="dock"
          type="button"
          data-press="dock"
          data-dock
          onClick={onOpen}
          aria-label={shown.count > 0 ? t.cart.dockLabel(label, shown.count) : label}
          initial={{ y: DOCK.height + DOCK.bottom + 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1, transition: { type: 'spring', stiffness: 300, damping: 28 } }}
          exit={{ opacity: 0, transition: { duration: 0.12 } }}
          className="fixed z-[60] flex items-center gap-3 rounded-full text-start shadow-[0_18px_44px_rgba(0,0,0,0.45)] transition-[filter] hover:brightness-105"
          style={{
            left: `calc(50% - ${DOCK.width / 2}px)`,
            bottom: DOCK.bottom,
            width: DOCK.width,
            height: DOCK.height,
            padding: DOCK.pad,
            background: GRADIENT[tone],
            color: isPro ? '#0b0e09' : 'var(--color-on-leaf)',
          }}
        >
          <span ref={bag} className="relative grid shrink-0 place-items-center rounded-full bg-black/12" style={{ width: DOCK.bag, height: DOCK.bag }}>
            <Icon size={22} />
            <AnimatePresence initial={false} mode="popLayout">
              {/* Pas de pastille tant que rien n'est tombé dedans (la barre monte vide au premier ajout). */}
              {shown.count > 0 && <motion.span
                key={shown.count}
                initial={{ y: -8, opacity: 0, scale: 0.6 }}
                animate={{ y: 0, opacity: 1, scale: 1, transition: { type: 'spring', stiffness: 520, damping: 24 } }}
                exit={{ y: 8, opacity: 0, transition: { duration: 0.12 } }}
                className="absolute -end-1 -top-1 grid h-[20px] min-w-[20px] place-items-center rounded-full bg-[#11180a] px-1 text-[11px] font-extrabold text-[#e8f5c8]"
              >
                {shown.count}
              </motion.span>}
            </AnimatePresence>
          </span>
          <span className="min-w-0 flex-1 leading-tight">
            <span className="block font-label text-[14px] font-bold uppercase tracking-[0.1em] opacity-75">{label}</span>
            <span className="block truncate text-[18px] font-extrabold">
              <Totals totals={shown.totals} count={shown.count} />
            </span>
          </span>
          <span className="grid shrink-0 place-items-center rounded-full bg-[#11180a] text-[#e8f5c8]" style={{ width: DOCK.bag, height: DOCK.bag }}>
            <IoArrowForward size={20} className="rtl:-scale-x-100" />
          </span>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
