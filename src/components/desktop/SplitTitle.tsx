import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Taille du NOM (Big Shoulders 900, capitales) : entre 64 et 120 px (7 vw), réduite si besoin
 * pour tenir en 2 lignes au plus dans la colonne, coupure entre les mots uniquement. Mesure réelle
 * dans la police (canvas), refaite quand la police est chargée et quand la fenêtre change.
 */
function fit(words: string[], width: number) {
  const ctx = document.createElement('canvas').getContext('2d');
  if (!ctx || width <= 0) return 96;
  const measure = (text: string, size: number) => {
    ctx.font = `900 ${size}px "Big Shoulders"`;
    return ctx.measureText(text).width * 1.01; // espacement des lettres (0,01 em)
  };
  const lines = (size: number) => {
    let count = 1;
    let line = '';
    for (const w of words) {
      const next = line ? `${line} ${w}` : w;
      if (measure(next, size) <= width) line = next;
      else {
        if (!line) return 99; // un mot seul plus large que la colonne
        count += 1;
        line = w;
        if (measure(w, size) > width) return 99;
      }
    }
    return count;
  };
  // Écran bas (moins de 860 px, un portable 1366 × 768) : le titre cède de la hauteur pour que la
  // carte d'achat et son bouton restent à l'écran sans défiler.
  const byHeight = window.innerHeight < 860 ? window.innerHeight * 0.095 : Infinity;
  let size = Math.max(56, Math.min(120, window.innerWidth * 0.07, byHeight));
  while (size > 44 && lines(size) > 2) size -= 2;
  return size;
}

/**
 * Titre de la fiche : ligne fine (Fraunces 300 italique, 26 px : variété · origine) puis le NOM.
 * Transition (mode « wait » : l'ancien et le nouveau ne sont jamais visibles ensemble) :
 *  - sortie : les lettres montent, 220 ms en tout ;
 *  - entrée : à 450 ms de la séquence, les lettres arrivent par le bas, 25 ms d'écart par lettre.
 */
export function SplitTitle({ id, kicker, name, ink, contrast, width }: { id: string; kicker: string; name: string; ink: string; contrast: number; width: number }) {
  const words = name.toUpperCase().split(/\s+/).filter(Boolean);
  const [size, setSize] = useState(96);
  useEffect(() => {
    let alive = true;
    const update = () => alive && setSize(fit(words, width));
    update();
    document.fonts?.ready.then(update);
    window.addEventListener('resize', update);
    return () => {
      alive = false;
      window.removeEventListener('resize', update);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name, width]);
  const offsets = words.map((_, i) => words.slice(0, i).reduce((n, w) => n + w.length, 0));
  const total = Math.max(1, words.join('').length);

  return (
    <div className="select-none" style={{ color: ink }} data-contrast={contrast}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={id} initial="in" animate="show" exit="out">
          <motion.p
            variants={{
              in: { opacity: 0, y: 10 },
              show: { opacity: 0.86, y: 0, transition: { delay: 0.23, duration: 0.45, ease: EASE } },
              out: { opacity: 0, y: -10, transition: { duration: 0.2 } },
            }}
            className="font-display text-[26px] font-light italic leading-tight"
          >
            {kicker}
          </motion.p>
          <h1 className="sr-only">{name}</h1>
          <p aria-hidden className="mt-2 flex flex-wrap font-label font-black uppercase" style={{ fontSize: size, lineHeight: 1.05, letterSpacing: '0.01em', columnGap: '0.25em' }}>
            {words.map((w, wi) => (
              <span key={wi} className="inline-flex whitespace-nowrap">
                {Array.from(w).map((ch, ci) => {
                  const i = offsets[wi] + ci;
                  return (
                    <span key={ci} className="inline-block overflow-hidden pb-[0.05em] pt-[0.05em]">
                      <motion.span
                        className="inline-block will-change-transform"
                        variants={{
                          in: { y: '110%' },
                          // Entrée : 230 ms après la fin de la sortie = 450 ms dans la séquence.
                          show: { y: '0%', transition: { delay: 0.23 + i * 0.025, duration: 0.5, ease: EASE } },
                          // Sortie : 220 ms au total, toutes lettres comprises.
                          out: { y: '-110%', transition: { delay: (i / total) * 0.08, duration: 0.14, ease: [0.4, 0, 1, 1] } },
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
