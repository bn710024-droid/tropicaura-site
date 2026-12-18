import { motion } from 'framer-motion';
import { Heart, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Product } from '../lib/types';
import { priceText, unitTiny } from '../lib/format';
import { isAllYear, isInSeason } from '../lib/rules';
import { listItem, pressTap, springSnap } from '../lib/motion';
import { useT } from '../i18n';

type Props = {
  product: Product;
  fav: boolean;
  onToggleFav: (id: string) => void;
  onAdd: (id: string) => void;
  index?: number;
};

export function ProductCard({ product: p, fav, onToggleFav, onAdd, index = 0 }: Props) {
  // « de saison » n'a de sens que pour un produit qui n'est pas disponible toute l'année.
  const season = isInSeason(p) && !isAllYear(p);
  const { t } = useT();
  return (
    <motion.div
      layout
      custom={index}
      variants={listItem}
      initial="hidden"
      animate="show"
      whileHover={{ y: -4 }}
      transition={springSnap}
      className="group relative flex flex-col rounded-card border border-line bg-surface p-3.5 pt-10"
    >
      <motion.button
        {...pressTap}
        type="button"
        data-press="heart"
        onClick={() => onToggleFav(p.id)}
        aria-pressed={fav}
        aria-label={fav ? t.product.removeFavoriteOf(p.name) : t.product.addFavoriteOf(p.name)}
        className="absolute end-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-line bg-bg/70 text-fg-dim backdrop-blur hover:text-heart"
      >
        <motion.span
          animate={fav ? { scale: [1, 1.35, 1] } : { scale: 1 }}
          transition={{ duration: 0.32 }}
          className="flex"
        >
          <Heart size={16} fill={fav ? 'currentColor' : 'none'} className={fav ? 'text-heart' : ''} />
        </motion.span>
      </motion.button>
      {p.bio && (
        <span className="absolute start-3 top-3 z-10 rounded-full border border-leaf/40 bg-leaf-wash px-2 py-0.5 text-[14px] font-bold text-leaf">
          {t.product.bio}
        </span>
      )}
      <Link
        to={`/produit/${p.id}`}
        className="relative -mt-6 mb-2 flex h-28 items-center justify-center rounded-2xl focus-visible:outline-leaf"
        aria-label={t.product.seeProduct(`${p.name} ${p.variety}`)}
      >
        <div
          className="absolute h-20 w-20 rounded-full opacity-60 blur-2xl"
          style={{ backgroundColor: p.tint }}
          aria-hidden
        />
        <motion.img
          whileHover={{ scale: 1.08, rotate: -1.5 }}
          transition={springSnap}
          src={p.image}
          alt={`${p.name} ${p.variety}`}
          loading="lazy"
          className="relative h-28 w-28 object-contain drop-shadow-xl"
        />
      </Link>
      <Link data-press="card" to={`/produit/${p.id}`} className="min-w-0">
        <h3 className="truncate font-bold text-fg">{p.name}</h3>
        <p className="truncate text-xs text-fg-faint">
          {p.origin}
          {season && <span className="ms-1.5 text-leaf">· {t.product.inSeasonTag}</span>}
        </p>
      </Link>
      <div className="mt-2.5 flex items-center justify-between gap-2">
        <p className="tabular-nums text-sm font-extrabold text-fg">
          {priceText(p)} <span className="text-xs font-medium text-fg-faint">{unitTiny(p)}</span>
        </p>
        <motion.button
          {...pressTap}
          type="button"
          data-press="add"
          onClick={() => onAdd(p.id)}
          aria-label={t.product.addToCartNamed(p.name)}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-leaf text-on-leaf hover:brightness-110"
        >
          <Plus size={17} />
        </motion.button>
      </div>
    </motion.div>
  );
}
