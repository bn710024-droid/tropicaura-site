import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { IoAdd, IoBagHandleOutline, IoCloseCircle, IoDocumentTextOutline, IoHeart, IoHeartOutline, IoSearch } from 'react-icons/io5';
import { useStore } from '../store/StoreContext';
import { useToast } from '../store/ToastContext';
import { isInSeason, isAllYear, MONTHS, normalize, currentMonth } from '../lib/rules';
import { priceText, unitTiny } from '../lib/format';
import { photoUrl } from '../lib/tower';
import type { Product } from '../lib/types';
import { C, Glow, LogoSlot, PAD, PRESS, RoundButton } from './kit';

const GAP = 12;
const LIFT = 54;
const IMG_H = 128;
const IMG_PAD = 6;

/** Carte produit de l'application (components/ProductCard.tsx) : photo qui déborde au-dessus. */
function ProductCard({ p, width, index, fav, onOpen, onFav, onAdd }: { p: Product; width: number; index: number; fav: boolean; onOpen: () => void; onFav: () => void; onAdd: () => void }) {
  const missing = !!p.noPrice;
  const pad = width < 160 ? 12 : 14;
  return (
    <motion.div style={{ width }} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index < 6 ? index * 0.055 : (index % 2) * 0.06, duration: 0.42, ease: [0.22, 1, 0.36, 1] }}>
      <motion.div className="relative" whileTap={{ scale: 0.97 }} transition={PRESS}>
        <button type="button" onClick={onOpen} aria-label={`${p.name} ${p.variety}, ${priceText(p)}${missing ? '' : ` ${unitTiny(p)}`}`} className="block w-full text-left">
          <div className="relative rounded-[30px] border" style={{ marginTop: LIFT, borderColor: C.line, background: 'linear-gradient(180deg, rgba(255,255,255,0.10), rgba(255,255,255,0.035))' }}>
            <div style={{ height: IMG_H - LIFT + 8 }} />
            <div style={{ padding: `0 ${pad}px ${pad}px` }}>
              <p className="truncate text-[16px] font-bold leading-[21px]" style={{ color: C.text }}>{p.name}</p>
              <p className="mt-0.5 truncate text-[12.5px] font-medium leading-[17px]" style={{ color: C.textFaint }}>{p.origin}</p>
              <div className="mt-3 flex min-h-9 items-center" style={{ paddingRight: 71 }}>
                <div className="min-w-0">
                  <p className="truncate text-[16.5px] font-extrabold tabular-nums leading-[21px]" style={{ color: missing ? '#F5C344' : C.text, fontSize: missing ? 13 : undefined }}>{priceText(p)}</p>
                  {!missing && <p className="truncate text-[11.5px] font-medium leading-[15px]" style={{ color: C.textFaint }}>{unitTiny(p)}</p>}
                </div>
              </div>
            </div>
          </div>
          <Glow color={p.tint} width={width - 4} height={IMG_H + 14} opacity={0.42} style={{ left: 2, top: -7 }} />
          <img src={p.image} alt="" loading={index < 4 ? 'eager' : 'lazy'} className="pointer-events-none absolute object-contain" style={{ top: 0, left: IMG_PAD, width: width - IMG_PAD * 2, height: IMG_H }} />
        </button>
        <div className="absolute flex h-9 items-center gap-0.5" style={{ right: pad + 1, bottom: pad + 1 }}>
          <motion.button type="button" whileTap={{ scale: 0.8 }} transition={PRESS} onClick={onFav} aria-pressed={fav} aria-label={fav ? `Retirer ${p.name} des favoris` : `Ajouter ${p.name} aux favoris`} className="grid h-9 w-9 place-items-center">
            {fav ? <IoHeart size={21} color="#FF5D62" /> : <IoHeartOutline size={21} color={C.textDim} />}
          </motion.button>
          <motion.button type="button" whileTap={{ scale: 0.86 }} transition={{ type: 'spring', stiffness: 320, damping: 8 }} onClick={onAdd} aria-label={`Ajouter ${p.name}`} className="grid h-9 w-9 place-items-center rounded-full" style={{ background: C.leaf }}>
            <IoAdd size={22} color={C.onLeaf} />
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}

/** Accueil « Marché » de l'application (screens/HomeScreen.tsx), à l'identique au téléphone. */
export function MobileHome({ onCart }: { onCart: () => void }) {
  const { catalog, doc, isPro, favorites, toggleFavorite, addToCart, cartCount } = useStore();
  const toast = useToast();
  const navigate = useNavigate();
  const [filter, setFilter] = useState('tout');
  const [query, setQuery] = useState('');
  const [focus, setFocus] = useState(false);
  const width = typeof window === 'undefined' ? 390 : Math.min(window.innerWidth, 1023);
  const cardW = Math.floor((width - PAD * 2 - GAP) / 2);
  const month = currentMonth();
  const searching = query.trim().length > 0;
  const wide = focus || searching;
  const products = catalog.products;

  const shelves = useMemo(() => {
    const season = products.find((p) => isInSeason(p) && !isAllYear(p));
    const list = [
      { id: 'tout', label: doc?.filters?.all.label ?? 'Tout', image: photoUrl(doc?.filters?.all.image, '/categories/tout.webp') },
      ...(products.some(isInSeason) ? [{ id: 'saison', label: doc?.filters?.season.label ?? 'De saison', image: photoUrl(doc?.filters?.season.image, season?.image ?? '') }] : []),
      ...(isPro ? [] : catalog.categories.filter((c) => products.some((p) => p.category === c.id))),
    ];
    return list;
  }, [products, catalog.categories, doc, isPro]);

  const stall = useMemo(() => [...products].sort((a, b) => Number(isInSeason(b)) - Number(isInSeason(a))), [products]);
  const seasonal = useMemo(() => products.filter((p) => isInSeason(p) && !isAllYear(p)), [products]);
  const list = useMemo(() => {
    const q = normalize(query);
    return stall.filter((p) => (filter === 'tout' || (filter === 'saison' ? isInSeason(p) : p.category === filter)) && (!q || normalize(`${p.name} ${p.variety} ${p.origin}`).includes(q)));
  }, [stall, filter, query]);
  const title = searching ? 'Résultats' : filter === 'tout' ? (isPro ? 'Catalogue professionnel' : 'Tout l’étal') : filter === 'saison' ? `De saison en ${MONTHS[month - 1]}` : (shelves.find((s) => s.id === filter)?.label ?? '');

  const open = (id: string) => navigate(`/produit/${id}`);
  const add = (p: Product) => {
    if ((p.formats?.length ?? 0) > 0 || (p.wholesale?.length ?? 0) > 0) return open(p.id);
    addToCart(p.id);
    toast(`${p.name} ajouté au panier`, { icon: 'check' });
  };

  return (
    <div className="mx-auto w-full max-w-[1023px]">
      {/* Logo (qui se replie pendant la saisie), recherche, panier. */}
      <div className="flex items-center" style={{ padding: `calc(env(safe-area-inset-top) + 8px) ${PAD}px 0` }}>
        <motion.div className="h-12 overflow-hidden" animate={{ width: wide ? 0 : 98, opacity: wide ? 0 : 1 }} transition={{ duration: 0.2 }}>
          <LogoSlot width={88} />
        </motion.div>
        <label className="mr-2.5 flex h-12 min-w-0 flex-1 items-center gap-2 rounded-full border px-3.5 transition-colors" style={{ background: focus ? 'rgba(255,255,255,0.08)' : C.surface, borderColor: focus ? C.leaf : C.line }}>
          <IoSearch size={19} color={C.textFaint} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} onFocus={() => setFocus(true)} onBlur={() => setFocus(false)} type="search" placeholder={wide ? 'Mangue, melon, Sénégal…' : 'Mangue, melon…'} aria-label="Rechercher un fruit ou un légume" className="h-full min-w-0 flex-1 bg-transparent text-[16px] font-semibold outline-none [&::-webkit-search-cancel-button]:hidden" style={{ color: C.text }} />
          {searching && (
            <button type="button" onClick={() => setQuery('')} aria-label="Effacer la recherche"><IoCloseCircle size={21} color={C.textDim} /></button>
          )}
        </label>
        <RoundButton label={isPro ? 'Ouvrir ma demande en cours' : 'Ouvrir le panier'} badge={cartCount} onClick={onCart} size={48}>
          {isPro ? <IoDocumentTextOutline size={21} /> : <IoBagHandleOutline size={21} />}
        </RoundButton>
      </div>

      {/* Rayons ronds (58 px), défilement de côté. */}
      <div data-own-swipe className="no-scrollbar flex overflow-x-auto" style={{ padding: `14px ${PAD - 6}px 4px` }}>
        {shelves.map((f) => {
          const on = f.id === filter;
          return (
            <motion.button key={f.id} type="button" whileTap={{ scale: 0.93 }} onClick={() => setFilter(f.id)} aria-pressed={on} aria-label={`Rayon ${f.label}`} className="flex w-[76px] shrink-0 flex-col items-center gap-2">
              <span className="grid h-[58px] w-[58px] place-items-center rounded-full" style={{ background: on ? 'rgba(168,213,79,0.2)' : C.surface, border: on ? `2px solid ${C.leaf}` : `1px solid ${C.line}` }}>
                {f.image && <img src={f.image} alt="" className="h-9 w-9 object-contain" />}
              </span>
              <span className="w-full truncate text-center text-[12px]" style={{ color: on ? C.text : C.textDim, fontWeight: on ? 800 : 600 }}>{f.label}</span>
            </motion.button>
          );
        })}
      </div>

      {isPro && !searching && (
        <div className="mt-3.5 rounded-[24px] border p-3.5" style={{ margin: `14px ${PAD}px 0`, background: C.surface, borderColor: C.line }}>
          <p className="text-[14.5px] font-bold" style={{ color: C.text }}>Prix de gros</p>
          <p className="mt-0.5 text-[12.5px] font-medium" style={{ color: C.textDim }}>Prix EXW / FOB dans la devise de votre pays. Choisissez avion ou bateau sur chaque fiche.</p>
        </div>
      )}

      {filter === 'tout' && !searching && seasonal.length > 0 && (
        <>
          <div className="mt-7 flex items-center justify-between" style={{ padding: `0 ${PAD}px` }}>
            <h2 className="font-display text-[22px] leading-7" style={{ color: C.text }}>En ce moment</h2>
            <span className="flex h-7 items-center rounded-[14px] px-2.5 text-[12.5px] font-bold capitalize" style={{ background: C.leafWash, color: C.leaf }}>{MONTHS[month - 1]}</span>
          </div>
          <div data-own-swipe className="no-scrollbar flex gap-3 overflow-x-auto" style={{ padding: `14px ${PAD}px 0` }}>
            {seasonal.map((p) => (
              <motion.button key={p.id} type="button" whileTap={{ scale: 0.97 }} transition={PRESS} onClick={() => open(p.id)} className="flex w-[232px] shrink-0 items-center gap-3 rounded-[24px] border p-2.5 pr-3.5 text-left" style={{ background: C.surface, borderColor: C.line }}>
                <span className="relative grid h-[76px] w-[76px] shrink-0 place-items-center">
                  <Glow color={p.tint} width={76} opacity={0.6} style={{ left: 0, top: 0 }} />
                  <img src={p.image} alt="" className="relative h-16 w-16 object-contain" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15.5px] font-bold" style={{ color: C.text }}>{p.name}</span>
                  <span className="block truncate text-[12.5px] font-medium" style={{ color: C.textFaint }}>{p.origin}</span>
                  <span className="mt-1.5 block truncate text-[14.5px] font-extrabold tabular-nums" style={{ color: C.text }}>{priceText(p)} <span className="text-[12px] font-medium" style={{ color: C.textFaint }}>{unitTiny(p)}</span></span>
                </span>
              </motion.button>
            ))}
          </div>
        </>
      )}

      <div className="mt-7 flex items-center justify-between" style={{ padding: `0 ${PAD}px` }}>
        <h2 className="font-display text-[22px] leading-7" style={{ color: C.text }}>{title}</h2>
        <span className="text-[13px] font-semibold" style={{ color: C.textFaint }}>{list.length} produit{list.length > 1 ? 's' : ''}</span>
      </div>
      {list.length === 0 ? (
        <p className="mt-8 px-6 text-center text-[14.5px]" style={{ color: C.textDim }}>{searching ? `Aucun produit ne correspond à « ${query.trim()} ».` : 'Ce rayon est vide pour le moment.'}</p>
      ) : (
        <div className="flex flex-wrap" style={{ gap: GAP, padding: `0 ${PAD}px` }}>
          {list.map((p, i) => (
            <ProductCard key={p.id} p={p} width={cardW} index={i} fav={favorites.includes(p.id)} onOpen={() => open(p.id)} onFav={() => toggleFavorite(p.id)} onAdd={() => add(p)} />
          ))}
        </div>
      )}
    </div>
  );
}
