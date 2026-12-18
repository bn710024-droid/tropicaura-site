import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Heart, ShoppingBag } from 'lucide-react';
import { imageSwapVariants, pressTap, springSnap } from '../lib/motion';
import type { Product } from '../lib/types';
import { useT } from '../i18n';

type Props = {
  image: string;
  product: Product;
  index: number;
  total: number;
  prev: Product | null;
  next: Product | null;
  fav: boolean;
  isPro: boolean;
  onBack: () => void;
  onFav: () => void;
  onCart: () => void;
  onGoPrev: () => void;
  onGoNext: () => void;
};

/**
 * Scène immersive de la fiche produit — reprend fidèlement la capture de référence :
 * fond sombre à halo radial teinté du produit, feuilles décoratives, grande photo
 * centrale, vignettes des voisins du rayon en amorce de chaque côté, compteur de
 * position et boutons flottants (retour, favoris, panier) posés sur la scène.
 */
export function ProductHero({
  image,
  product,
  index,
  total,
  prev,
  next,
  fav,
  isPro,
  onBack,
  onFav,
  onCart,
  onGoPrev,
  onGoNext,
}: Props) {
  const { t } = useT();
  return (
    <div className="relative -mx-4 overflow-hidden bg-bg-deep lg:mx-0 lg:rounded-card-xl lg:border lg:border-line">
      <div
        className="relative flex h-[420px] items-center justify-center sm:h-[460px] lg:h-[480px]"
        style={{
          background: `radial-gradient(circle at 50% 42%, ${product.tint}33 0%, transparent 62%), linear-gradient(180deg, #0b0e09 0%, #060805 100%)`,
        }}
      >
        <img src="/decor/leaf.webp" alt="" aria-hidden className="pointer-events-none absolute -left-6 top-6 h-20 w-20 rotate-[-18deg] object-contain opacity-70" />
        <img src="/decor/leaf-soft.webp" alt="" aria-hidden className="pointer-events-none absolute -right-8 top-16 h-24 w-24 rotate-[22deg] object-contain opacity-60" />
        <img src="/decor/leaf-blur.webp" alt="" aria-hidden className="pointer-events-none absolute bottom-10 left-1/2 h-28 w-28 -translate-x-1/2 object-contain opacity-40" />

        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4">
          <motion.button
            {...pressTap}
            onClick={onBack}
            aria-label={t.common.back}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-bg/60 text-fg backdrop-blur-md"
          >
            <ChevronLeft size={20} className="rtl:-scale-x-100" />
          </motion.button>
          <div className="flex items-center gap-2">
            {!isPro && (
              <motion.button
                {...pressTap}
                onClick={onFav}
                aria-pressed={fav}
                aria-label={fav ? t.product.removeFavorite : t.product.addFavorite}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-bg/60 text-fg backdrop-blur-md"
              >
                <motion.span animate={fav ? { scale: [1, 1.35, 1] } : { scale: 1 }} transition={{ duration: 0.32 }} className="flex">
                  <Heart size={19} fill={fav ? 'currentColor' : 'none'} className={fav ? 'text-heart' : ''} />
                </motion.span>
              </motion.button>
            )}
            <motion.button
              {...pressTap}
              onClick={onCart}
              aria-label={isPro ? t.product.seeRequest : t.product.seeCart}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-bg/60 text-fg backdrop-blur-md"
            >
              <ShoppingBag size={19} />
            </motion.button>
          </div>
        </div>

        {prev && (
          <motion.button
            {...pressTap}
            onClick={onGoPrev}
            aria-label={t.product.prevInAisle(prev.name)}
            className="absolute start-3 bottom-16 flex h-14 w-14 items-center justify-center rounded-full bg-bg/40 opacity-70 backdrop-blur-sm sm:start-6"
          >
            <img src={prev.image} alt="" className="h-10 w-10 object-contain" />
          </motion.button>
        )}
        {next && (
          <motion.button
            {...pressTap}
            onClick={onGoNext}
            aria-label={t.product.nextInAisle(next.name)}
            className="absolute end-3 bottom-16 flex h-14 w-14 items-center justify-center rounded-full bg-bg/40 opacity-70 backdrop-blur-sm sm:end-6"
          >
            <img src={next.image} alt="" className="h-10 w-10 object-contain" />
          </motion.button>
        )}

        {(prev || next) && (
          <>
            <button
              onClick={onGoPrev}
              aria-hidden
              tabIndex={-1}
              className="absolute left-1/2 top-1/2 hidden h-10 w-10 -translate-x-[150px] -translate-y-1/2 items-center justify-center rounded-full bg-bg/50 text-fg backdrop-blur sm:flex"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              onClick={onGoNext}
              aria-hidden
              tabIndex={-1}
              className="absolute left-1/2 top-1/2 hidden h-10 w-10 translate-x-[110px] -translate-y-1/2 items-center justify-center rounded-full bg-bg/50 text-fg backdrop-blur sm:flex"
            >
              <ChevronRight size={16} />
            </button>
          </>
        )}

        <AnimatePresence mode="wait">
          <motion.img
            key={image}
            variants={imageSwapVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={springSnap}
            src={image}
            alt={`${product.name} ${product.variety}`}
            className="relative z-[1] h-56 w-56 object-contain drop-shadow-2xl sm:h-64 sm:w-64 lg:h-72 lg:w-72"
          />
        </AnimatePresence>

        {total > 1 && (
          <span className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-bg/50 px-3 py-1 text-xs font-bold tabular-nums text-fg-dim backdrop-blur">
            {index + 1} / {total}
          </span>
        )}
      </div>
    </div>
  );
}
