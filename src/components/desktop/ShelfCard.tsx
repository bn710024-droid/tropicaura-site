import { useState } from 'react';
import { motion } from 'framer-motion';
import { IoAdd, IoHeart, IoHeartOutline } from 'react-icons/io5';
import { priceText, unitTiny } from '../../lib/format';
import { tintGlow } from '../../lib/tint';
import { listItem } from '../../lib/motion';
import { PromoBadge, WasPrice } from '../PromoBits';
import { countdown } from './BuyCard';
import { Glow } from '../../mobile/kit';
import type { Product } from '../../lib/types';

const STATUS: Record<string, string> = { disponible: 'Disponible', bientot: 'Bientôt', programme: 'Sur programme', hors_saison: 'Hors saison' };

/** Carte de l'étal, ordinateur : celle de l'application, en grand ; survol = élévation + halo. */
export function ShelfCard({ p, index, fav, isPro, onOpen, onFav, onAdd }: { p: Product; index: number; fav: boolean; isPro: boolean; onOpen: () => void; onFav: () => void; onAdd: (source: Element | null) => void }) {
  // Statut affiché seulement s'il apprend quelque chose : « Disponible » sur chaque carte ne dit rien.
  // Le « + » tourne d'un quart de tour à chaque ajout (vidéo de référence), ressort qui dépasse un peu.
  const [turns, setTurns] = useState(0);
  const status = isPro && p.pro && p.pro.status !== 'disponible' ? `${STATUS[p.pro.status]}${p.pro.status === 'bientot' && countdown(p.pro.campaign.start) ? ` · ${countdown(p.pro.campaign.start)}` : ''}` : null;
  return (
    <motion.article
      // Entrée : FadeInDown de l'application (lib/motion.ts, listItem).
      variants={listItem}
      custom={index}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-40px' }}
      whileHover={{ y: -6, boxShadow: tintGlow(p.tint) }}
      className="group relative rounded-[30px] border border-line"
      style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.10), rgba(255,255,255,0.035))', marginTop: 64 }}
    >
      <PromoBadge promo={p.promo} />
      <button type="button" data-press="card" onClick={onOpen} className="block w-full text-left" aria-label={`${p.name}, ${priceText(p)}`}>
        <div className="relative h-[110px]">
          <Glow color={p.tint} width={260} height={190} opacity={0.42} style={{ left: '50%', top: -96, transform: 'translateX(-50%)' }} />
          <img src={p.image} alt="" loading={index < 8 ? 'eager' : 'lazy'} className="absolute left-1/2 top-[-72px] h-[170px] w-[88%] -translate-x-1/2 object-contain transition-transform duration-500 ease-out group-hover:-translate-y-2 group-hover:scale-[1.04]" />
        </div>
        <div className="px-5 pb-5 pt-2">
          {status && <span className="mb-2 inline-block rounded-full bg-star-wash px-2.5 py-0.5 text-[14px] font-extrabold text-star">{status}</span>}
          <p className="truncate text-[17px] font-bold text-fg">{p.name}</p>
          <p className="mt-0.5 truncate text-[14px] font-medium text-fg-faint">{[p.variety, p.origin].filter(Boolean).join(' · ')}</p>
          <div className="mt-4 flex items-end justify-between pr-[84px]">
            <div className="min-w-0">
              {/* Prix long (« 2 500 F CFA ») : un cran plus petit plutôt que coupé. */}
              {/* Sans prix : « Prix à compléter » sur deux lignes, jamais sous le cœur. */}
              <WasPrice was={p.was} currency={p.currency} className="block text-[14px] leading-[1.2]" />
              <p className={`font-extrabold tabular-nums ${p.noPrice ? 'text-[15px] leading-[1.2] text-star' : `whitespace-nowrap text-fg ${priceText(p).length > 9 ? 'text-[15px]' : 'text-[18px]'}`}`}>{priceText(p)}</p>
              {!p.noPrice && <p className="text-[14px] font-medium text-fg-faint">{unitTiny(p)}</p>}
            </div>
          </div>
        </div>
      </button>
      {/* Zone d'action hors du bouton de la carte, avec 8 px de marge morte autour du cœur et du « + » :
          un clic un peu à côté ne doit jamais ouvrir la fiche. */}
      <div className="absolute bottom-3 right-3 flex items-center gap-1 p-2">
        <button type="button" data-press="heart" onClick={onFav} aria-pressed={fav} aria-label={fav ? `Retirer ${p.name} des favoris` : `Ajouter ${p.name} aux favoris`} className="grid h-10 w-10 place-items-center rounded-full transition-colors hover:bg-white/10">
          {fav ? <IoHeart size={22} color="#FF5D62" /> : <IoHeartOutline size={22} className="text-fg-dim" />}
        </button>
        <button
          type="button"
          data-press="add"
          onClick={(e) => {
            setTurns((t) => t + 1);
            onAdd(e.currentTarget.closest('article')?.querySelector('img') ?? null);
          }}
          aria-label={`Ajouter ${p.name}`}
          className="grid h-10 w-10 place-items-center rounded-full bg-leaf text-on-leaf transition-[filter,box-shadow] duration-200 hover:brightness-110 hover:shadow-[0_0_0_4px_rgba(168,213,79,0.22),0_8px_22px_rgba(168,213,79,0.28)]"
        >
          <motion.span className="grid place-items-center" animate={{ rotate: turns * 90 }} transition={{ type: 'spring', stiffness: 320, damping: 15 }}>
            <IoAdd size={22} />
          </motion.span>
        </button>
      </div>
    </motion.article>
  );
}
