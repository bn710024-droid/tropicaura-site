import { AnimatePresence, motion } from 'framer-motion';

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Titre de la fiche (ordinateur) : ligne fine (Fraunces 300 italique, variété · origine) puis
 * le NOM en très grand (Big Shoulders 900, capitales). Au changement de produit, les lettres
 * sortent vers le haut et les nouvelles entrent par le bas, 25 ms d'écart par lettre.
 */
export function SplitTitle({ id, kicker, name }: { id: string; kicker: string; name: string }) {
  const letters = Array.from(name.toUpperCase());
  return (
    <div className="pointer-events-none select-none" aria-live="polite">
      <AnimatePresence mode="wait">
        <motion.div key={id} initial="in" animate="show" exit="out" className="relative">
          <motion.p
            variants={{ in: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } }, out: { opacity: 0, y: -14, transition: { duration: 0.25 } } }}
            className="font-display text-[28px] font-light italic leading-tight text-white/85"
          >
            {kicker}
          </motion.p>
          <h1 className="sr-only">{name}</h1>
          <p aria-hidden className="mt-1 flex flex-wrap overflow-hidden font-label text-[clamp(96px,8.4vw,128px)] font-black leading-[0.86] tracking-[0.01em] text-white">
            {letters.map((ch, i) => (
              <span key={i} className="inline-block overflow-hidden pb-[0.06em]">
                <motion.span
                  className="inline-block will-change-transform"
                  variants={{
                    in: { y: '105%' },
                    show: { y: '0%', transition: { delay: 0.05 + i * 0.025, duration: 0.55, ease: EASE } },
                    out: { y: '-105%', transition: { delay: i * 0.025, duration: 0.32, ease: [0.4, 0, 1, 1] } },
                  }}
                >
                  {ch === ' ' ? ' ' : ch}
                </motion.span>
              </span>
            ))}
          </p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
