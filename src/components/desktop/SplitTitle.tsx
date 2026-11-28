import { AnimatePresence, motion } from 'framer-motion';

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Titre de la fiche (ordinateur) : ligne fine (Fraunces 300 italique, variété · origine) puis
 * le NOM en très grand (Big Shoulders 900, capitales). Au changement de produit, les lettres
 * sortent vers le haut et les nouvelles entrent par le bas, 25 ms d'écart par lettre.
 */
export function SplitTitle({ id, kicker, name, ink = '#ffffff' }: { id: string; kicker: string; name: string; ink?: string }) {
  const words = name.toUpperCase().split(/\s+/).filter(Boolean);
  const offsets = words.map((_, i) => words.slice(0, i).reduce((n, w) => n + w.length, 0));
  const longest = Math.max(...words.map((w) => w.length), 1);
  return (
    <div className="pointer-events-none select-none" aria-live="polite">
      <AnimatePresence mode="wait">
        <motion.div key={id} initial="in" animate="show" exit="out" className="relative">
          <motion.p
            variants={{ in: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } }, out: { opacity: 0, y: -14, transition: { duration: 0.25 } } }}
            className="font-display text-[28px] font-light italic leading-tight"
            style={{ color: ink, opacity: 0.85 }}
          >
            {kicker}
          </motion.p>
          <h1 className="sr-only">{name}</h1>
          {/* Coupure seulement entre les mots ; la taille s'adapte à la longueur du nom. */}
          <p aria-hidden className="mt-1 flex flex-wrap gap-x-[0.22em] font-label font-black leading-[0.86] tracking-[0.01em]" style={{ color: ink, transition: 'color 700ms', fontSize: `clamp(64px, ${Math.min(8.4, 92 / Math.max(6, longest))}vw, 128px)` }}>
            {words.map((w, wi) => (
              <span key={wi} className="inline-flex whitespace-nowrap">
                {Array.from(w).map((ch, ci) => {
                  const i = offsets[wi] + ci;
                  return (
                    <span key={ci} className="-mt-[0.2em] inline-block overflow-hidden pb-[0.06em] pt-[0.2em]">
                      <motion.span
                        className="inline-block will-change-transform"
                        variants={{
                          in: { y: '105%' },
                          show: { y: '0%', transition: { delay: 0.05 + i * 0.025, duration: 0.55, ease: EASE } },
                          out: { y: '-105%', transition: { delay: i * 0.025, duration: 0.32, ease: [0.4, 0, 1, 1] } },
                        }}
                      >
                        {ch}
                      </motion.span>
                    </span>
                  );
                })}
              </span>
            ))}
          </p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
