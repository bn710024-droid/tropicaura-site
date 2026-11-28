import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Product } from '../../lib/types';

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Scène de la fiche (ordinateur) : le produit en très grand sur l'arc ; les voisins dépassent sur
 * les bords de l'arc, plus petits et légèrement flous.
 *  - entrée : rotation -120° → 0°, échelle 0,8 → 1, 750 ms, cubic-bezier(.22,1,.36,1) ;
 *  - sortie : rotation 0° → +120°, échelle 0,8, fondu, 450 ms ;
 *  - navigation : flèches ← →, glisser à la souris ou au doigt sur l'arc, molette horizontale.
 * `dir` : sens du dernier changement (1 = suivant), qui inverse la rotation en arrière.
 */
export function ArcStage({ product, image, prev, next, dir, onStep }: {
  product: Product;
  image: string;
  prev: Product | null;
  next: Product | null;
  dir: 1 | -1;
  onStep: (d: 1 | -1) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const step = useRef(onStep);
  step.current = onStep;

  // Clavier et molette horizontale (un geste = un produit).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (document.activeElement?.tagName ?? '').toLowerCase();
      if (tag === 'input' || tag === 'textarea') return;
      const rtl = document.documentElement.dir === 'rtl';
      if (e.key === 'ArrowRight') step.current(rtl ? -1 : 1);
      if (e.key === 'ArrowLeft') step.current(rtl ? 1 : -1);
    };
    let lock = 0;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 12) return;
      e.preventDefault();
      const now = Date.now();
      if (now - lock < 650) return;
      lock = now;
      step.current(e.deltaX > 0 ? 1 : -1);
    };
    const el = box.current;
    window.addEventListener('keydown', onKey);
    el?.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      window.removeEventListener('keydown', onKey);
      el?.removeEventListener('wheel', onWheel);
    };
  }, []);

  const spin = (sign: number) => ({ rotate: sign * 120, scale: 0.8, opacity: 0 });

  return (
    <div ref={box} className="relative h-full w-full select-none" style={{ touchAction: 'pan-y' }}>
      {/* L'arc : un grand cercle dont on voit la moitié droite, sur lequel tournent les produits. */}
      <div aria-hidden className="absolute left-[-46%] top-1/2 aspect-square h-[132%] -translate-y-1/2 rounded-full border border-white/15" />
      <div aria-hidden className="absolute left-[-40%] top-1/2 aspect-square h-[118%] -translate-y-1/2 rounded-full border border-white/[0.07]" />

      {/* Voisins qui dépassent sur l'arc, plus petits et flous. */}
      {prev && (
        <button type="button" onClick={() => onStep(-1)} aria-label={`Produit précédent : ${prev.name}`} className="absolute left-[4%] top-[4%] w-[22%] opacity-60 blur-[3px] transition hover:opacity-90 hover:blur-[1px]">
          <img src={prev.image} alt="" className="aspect-square w-full -rotate-12 object-contain" draggable={false} />
        </button>
      )}
      {next && (
        <button type="button" onClick={() => onStep(1)} aria-label={`Produit suivant : ${next.name}`} className="absolute bottom-[4%] left-[4%] w-[22%] opacity-60 blur-[3px] transition hover:opacity-90 hover:blur-[1px]">
          <img src={next.image} alt="" className="aspect-square w-full rotate-12 object-contain" draggable={false} />
        </button>
      )}

      <AnimatePresence mode="popLayout" initial={false} custom={dir}>
        <motion.div
          key={`${product.id}|${image}`}
          custom={dir}
          initial={spin(-dir)}
          animate={{ rotate: 0, scale: 1, opacity: 1, transition: { duration: 0.75, ease: EASE } }}
          exit={{ ...spin(dir), transition: { duration: 0.45, ease: [0.4, 0, 0.6, 1] } }}
          style={{ transformOrigin: '-18% 50%' }}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.35}
          onDragEnd={(_, info) => {
            if (Math.abs(info.offset.x) > 80 || Math.abs(info.velocity.x) > 500) onStep(info.offset.x < 0 ? 1 : -1);
          }}
          className="absolute left-[18%] top-1/2 aspect-square w-[66%] -translate-y-1/2 cursor-grab active:cursor-grabbing"
        >
          <img
            src={image}
            alt={product.name}
            draggable={false}
            fetchPriority="high"
            className="h-full w-full object-contain drop-shadow-[0_40px_60px_rgba(0,0,0,0.45)]"
          />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
