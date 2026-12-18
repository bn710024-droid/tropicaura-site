import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion, useIsPresent } from 'framer-motion';
import { cartRect, type CartRect } from '../../lib/flight';
import { useT } from '../../i18n';

/**
 * Le rideau (vidéo de référence du 04/12/2026) : c'est la barre du bas elle-même qui devient le
 * rideau. Elle prend la couleur du rideau, puis monte et s'élargit jusqu'à couvrir l'écran
 * (700 ms, très ralenti à la fin), coins du haut arrondis ; le contenu arrive ensuite en cascade.
 * À la fermeture, il redescend plus vite (380 ms) et se replie dans la barre (ou vers le bas si
 * le panier est vide). La page derrière recule pendant ce temps (App.tsx).
 */

const TOP = 36;
const SIDE = 24;
const MAX_W = 1376;
const RADIUS = 32;
const SHEET = '#161a11';
const OPEN = [0.32, 0.72, 0, 1] as const;
const CLOSE = [0.4, 0, 0.9, 0.6] as const;

function sheetBox() {
  const vw = document.documentElement.clientWidth; // sans la barre de défilement
  const width = Math.min(MAX_W, vw - 2 * SIDE);
  return { left: (vw - width) / 2, top: TOP, width, height: window.innerHeight - TOP };
}

const inset = (t: number, r: number, b: number, l: number, rad: number) =>
  `inset(${t}px ${r}px ${b}px ${l}px round ${rad}px ${rad}px ${rad}px ${rad}px)`;

/** Découpe de départ (ou d'arrivée) : le panier (barre du bas ou panier de la fiche), ou une fine bande en bas de l'écran. */
function clipFrom(box: ReturnType<typeof sheetBox>, r: CartRect | null) {
  if (!r) return inset(box.height, 0, 0, 0, RADIUS);
  return inset(r.top - box.top, box.left + box.width - r.right, box.top + box.height - r.bottom, r.left - box.left, r.radius);
}

export function Curtain({ fill, startRect, closeToCart, onClose, scrollKey, label, children }: {
  fill: string;
  /** Où était le panier sur lequel on a cliqué (null : le rideau monte du bas). */
  startRect: CartRect | null;
  /** Le panier est-il encore là à la fermeture (sinon le rideau redescend tout en bas). */
  closeToCart: boolean;
  onClose: () => void;
  scrollKey: string;
  label: string;
  children: ReactNode;
}) {
  const [box] = useState(sheetBox);
  const [start] = useState(() => clipFrom(box, startRect));
  // À la fermeture, le rideau se replie là où est le panier À CE MOMENT (il a pu changer de place).
  const isPresent = useIsPresent();
  const end = isPresent ? '' : clipFrom(box, closeToCart ? cartRect() : null);
  const scroller = useRef<HTMLDivElement>(null);
  const { t } = useT();

  // Échap ferme ; le focus passe dans le rideau.
  useEffect(() => {
    scroller.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  // Nouvelle page dans le rideau : on repart du haut.
  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 });
  }, [scrollKey]);

  return (
    <>
      {/* Voile : la page derrière s'assombrit ; un clic dessus ferme. */}
      <motion.button
        type="button"
        data-press="none"
        aria-label={t.common.close}
        tabIndex={-1}
        onClick={onClose}
        className="fixed inset-0 z-[65] cursor-default bg-black"
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.5, transition: { duration: 0.5, ease: OPEN } }}
        exit={{ opacity: 0, transition: { duration: 0.32 } }}
      />
      <motion.div role="dialog" aria-modal="true" aria-label={label} className="fixed z-[70]" style={box}>
        <motion.div
          aria-hidden
          className="absolute inset-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]"
          initial={{ clipPath: start, backgroundColor: fill }}
          animate={{
            clipPath: `inset(0px 0px 0px 0px round ${RADIUS}px ${RADIUS}px 0px 0px)`,
            backgroundColor: SHEET,
            transition: { clipPath: { duration: 0.7, ease: OPEN }, backgroundColor: { duration: 0.26, ease: 'easeOut' } },
          }}
          exit={{
            clipPath: end,
            backgroundColor: closeToCart ? fill : SHEET,
            transition: { clipPath: { duration: 0.38, ease: CLOSE }, backgroundColor: { delay: 0.18, duration: 0.2 } },
          }}
        />
        <motion.div
          ref={scroller}
          tabIndex={-1}
          className="relative h-full overflow-y-auto overscroll-contain rounded-t-[32px] outline-none"
          initial={{ opacity: 0, y: 44 }}
          animate={{ opacity: 1, y: 0, transition: { delay: 0.34, duration: 0.5, ease: OPEN } }}
          exit={{ opacity: 0, y: 20, transition: { duration: 0.14 } }}
        >
          {children}
        </motion.div>
      </motion.div>
    </>
  );
}
