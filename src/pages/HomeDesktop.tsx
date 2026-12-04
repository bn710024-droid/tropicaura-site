import { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { IoAdd, IoChevronBack, IoChevronForward, IoHeart, IoHeartOutline } from 'react-icons/io5';
import { Header } from '../components/Header';
import { useStore } from '../store/StoreContext';
import { useToast } from '../store/ToastContext';
import { currentMonth, isAllYear, isInSeason, MONTHS, normalize } from '../lib/rules';
import { priceText, unitTiny } from '../lib/format';
import { photoUrl } from '../lib/tower';
import { tintGlow } from '../lib/tint';
import { countdown } from '../components/desktop/BuyCard';
import type { Product } from '../lib/types';
import { Backdrop, Glow } from '../mobile/kit';
import { listItem } from '../lib/motion';
import { COUNTRIES } from '../lib/countries';

const STATUS: Record<string, string> = { disponible: 'Disponible', bientot: 'Bientôt', programme: 'Sur programme', hors_saison: 'Hors saison' };

/** Carte de l'étal, ordinateur : celle de l'application, en grand ; survol = élévation + halo. */
function Card({ p, index, fav, isPro, onOpen, onFav, onAdd }: { p: Product; index: number; fav: boolean; isPro: boolean; onOpen: () => void; onFav: () => void; onAdd: () => void }) {
  const status = isPro && p.pro ? `${STATUS[p.pro.status]}${p.pro.status === 'bientot' && countdown(p.pro.campaign.start) ? ` · ${countdown(p.pro.campaign.start)}` : ''}` : null;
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
              <p className={`truncate text-[18px] font-extrabold tabular-nums ${p.noPrice ? 'text-star' : 'text-fg'}`}>{priceText(p)}</p>
              {!p.noPrice && <p className="text-[14px] font-medium text-fg-faint">{unitTiny(p)}</p>}
            </div>
          </div>
        </div>
      </button>
      <div className="absolute bottom-5 right-5 flex items-center gap-1">
        <button type="button" data-press="heart" onClick={onFav} aria-pressed={fav} aria-label={fav ? `Retirer ${p.name} des favoris` : `Ajouter ${p.name} aux favoris`} className="grid h-10 w-10 place-items-center rounded-full transition-colors hover:bg-white/10">
          {fav ? <IoHeart size={22} color="#FF5D62" /> : <IoHeartOutline size={22} className="text-fg-dim" />}
        </button>
        <button type="button" data-press="add" onClick={onAdd} aria-label={`Ajouter ${p.name}`} className="grid h-10 w-10 place-items-center rounded-full bg-leaf text-on-leaf">
          <IoAdd size={22} />
        </button>
      </div>
    </motion.article>
  );
}

/** Marché, ordinateur : comme l'application, en grand (spécification 4.2). */
export function HomeDesktop() {
  const { catalog, doc, isPro, favorites, toggleFavorite, addToCart, country } = useStore();
  const countryName = COUNTRIES.find((c) => c.code === country)?.name ?? country;
  const toast = useToast();
  const navigate = useNavigate();
  const [filter, setFilter] = useState('tout');
  const [query, setQuery] = useState('');
  const row = useRef<HTMLDivElement>(null);
  const products = catalog.products;
  const month = currentMonth();
  const seasonal = useMemo(() => products.filter((p) => isInSeason(p) && !isAllYear(p)), [products]);
  const shelves = useMemo(() => {
    const season = seasonal[0];
    return [
      { id: 'tout', label: doc?.filters?.all.label ?? 'Tout', image: photoUrl(doc?.filters?.all.image, '/categories/tout.webp') },
      ...(seasonal.length ? [{ id: 'saison', label: doc?.filters?.season.label ?? 'De saison', image: photoUrl(doc?.filters?.season.image, season?.image ?? '') }] : []),
      ...(isPro ? [] : catalog.categories.filter((c) => products.some((p) => p.category === c.id))),
    ];
  }, [catalog.categories, doc, isPro, products, seasonal]);
  const list = useMemo(() => {
    const q = normalize(query);
    return [...products]
      .sort((a, b) => Number(isInSeason(b)) - Number(isInSeason(a)))
      .filter((p) => (filter === 'tout' || (filter === 'saison' ? isInSeason(p) : p.category === filter)) && (!q || normalize(`${p.name} ${p.variety} ${p.origin}`).includes(q)));
  }, [products, filter, query]);
  const banner = (doc?.campaigns ?? []).find((c) => c.photo || (c.id && catalog.byId[c.id]));
  const bannerProduct = banner?.id ? catalog.byId[banner.id] : undefined;
  const add = (p: Product) => {
    if ((p.formats?.length ?? 0) > 0 || (p.wholesale?.length ?? 0) > 0) return navigate(`/produit/${p.id}`);
    addToCart(p.id);
    toast(`${p.name} ajouté au panier`, { icon: 'check' });
  };
  const scroll = (d: number) => row.current?.scrollBy({ left: d * 520, behavior: 'smooth' });

  return (
    <>
      <Backdrop />
      <Header onSearch={setQuery} />
      <main className="relative z-10 mx-auto w-full max-w-[1280px] px-12 pb-24">
        <h1 className="sr-only">{isPro ? 'Tropicaura — grossistes et importateurs' : 'Tropicaura — particuliers'}</h1>
        {banner && (
          <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }} className="relative mt-8 flex min-h-[340px] items-center overflow-hidden rounded-[34px] border border-line" style={{ background: bannerProduct ? `radial-gradient(120% 140% at 85% 50%, ${bannerProduct.tint}66, transparent 60%), linear-gradient(135deg, rgba(255,255,255,0.08), rgba(255,255,255,0.02))` : 'linear-gradient(135deg, rgba(255,255,255,0.08), rgba(255,255,255,0.02))' }}>
            {banner.photo && <img src={photoUrl(banner.photo)} alt="" className="absolute inset-0 h-full w-full object-cover opacity-80" />}
            <div className="relative z-10 max-w-[560px] p-12">
              {(banner.kicker || banner.accent) && <p className="font-label text-[15px] font-bold uppercase tracking-[0.12em] text-leaf">{banner.kicker || banner.accent}</p>}
              <h1 className="mt-3 font-display text-[52px] leading-[1.02] text-fg">{banner.title || bannerProduct?.name}</h1>
              {banner.body && <p className="mt-4 text-[17px] leading-[1.6] text-fg-dim">{banner.body}</p>}
              {bannerProduct && banner.link !== 'none' && (
                <button type="button" onClick={() => navigate(`/produit/${bannerProduct.id}`)} className="press mt-7 inline-flex h-13 h-[52px] items-center gap-2 rounded-full bg-leaf px-6 text-[15px] font-extrabold text-on-leaf">{banner.cta || 'Voir le produit'} →</button>
              )}
            </div>
            {bannerProduct && !banner.photo && <img src={bannerProduct.image} alt="" className="absolute right-10 top-1/2 h-[300px] w-[300px] -translate-y-1/2 object-contain drop-shadow-[0_40px_60px_rgba(0,0,0,0.45)]" />}
          </motion.section>
        )}

        <div className="no-scrollbar mt-8 flex gap-5 overflow-x-auto pb-2">
          {shelves.map((f) => {
            const on = f.id === filter;
            return (
              <motion.button key={f.id} type="button" whileHover={{ y: -3 }} onClick={() => setFilter(f.id)} aria-pressed={on} className="flex w-[92px] shrink-0 flex-col items-center gap-2.5">
                <span className={`grid h-[72px] w-[72px] place-items-center rounded-full transition-colors ${on ? 'border-2 border-leaf bg-[rgba(168,213,79,0.2)]' : 'border border-line bg-surface hover:border-line-strong'}`}>
                  {f.image && <img src={f.image} alt="" className="h-11 w-11 object-contain" />}
                </span>
                <span className={`w-full truncate text-center text-[14px] ${on ? 'font-extrabold text-fg' : 'font-semibold text-fg-dim'}`}>{f.label}</span>
              </motion.button>
            );
          })}
        </div>

        {filter === 'tout' && !query && seasonal.length > 0 && (
          <section className="mt-10">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <h2 className="font-display text-[30px] text-fg">En ce moment</h2>
                <span className="flex h-7 items-center rounded-[14px] bg-leaf-wash px-3 text-[14px] font-bold capitalize text-leaf">{MONTHS[month - 1]}</span>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => scroll(-1)} aria-label="Précédents" className="grid h-11 w-11 place-items-center rounded-full border border-line bg-surface transition hover:border-line-strong"><IoChevronBack size={19} /></button>
                <button type="button" onClick={() => scroll(1)} aria-label="Suivants" className="grid h-11 w-11 place-items-center rounded-full border border-line bg-surface transition hover:border-line-strong"><IoChevronForward size={19} /></button>
              </div>
            </div>
            <div ref={row} className="no-scrollbar mt-5 flex snap-x gap-4 overflow-x-auto pb-2">
              {seasonal.map((p) => (
                <motion.button key={p.id} type="button" whileHover={{ y: -4, boxShadow: tintGlow(p.tint, 0.35) }} onClick={() => navigate(`/produit/${p.id}`)} className="flex w-[300px] shrink-0 snap-start items-center gap-4 rounded-[26px] border border-line bg-surface p-3 pr-5 text-left">
                  <span className="relative grid h-[92px] w-[92px] shrink-0 place-items-center">
                    <Glow color={p.tint} width={92} opacity={0.6} style={{ left: 0, top: 0 }} />
                    <img src={p.image} alt="" className="relative h-[78px] w-[78px] object-contain" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[17px] font-bold text-fg">{p.name}</span>
                    <span className="block truncate text-[14px] text-fg-faint">{p.origin}</span>
                    <span className="mt-2 block text-[16px] font-extrabold tabular-nums text-fg">{priceText(p)} <span className="text-[14px] font-medium text-fg-faint">{unitTiny(p)}</span></span>
                  </span>
                </motion.button>
              ))}
            </div>
          </section>
        )}

        <section className="mt-10">
          <div className="flex items-end justify-between">
            <h2 className="font-display text-[30px] text-fg">{query ? 'Résultats' : filter === 'tout' ? (isPro ? 'Catalogue professionnel' : 'Tout l’étal') : (shelves.find((s) => s.id === filter)?.label ?? '')}</h2>
            {doc && <span className="text-[14px] font-semibold text-fg-faint">{list.length} produit{list.length > 1 ? 's' : ''}</span>}
          </div>
          <div className="mt-6 grid grid-cols-4 gap-x-5 gap-y-2 xl:grid-cols-5">
            {/* AnimatePresence propre à la grille : celui des pages (initial={false}) bloquerait l'entrée des cartes (FadeInDown de l'application). */}
            <AnimatePresence>
              {list.map((p, i) => (
                <Card key={p.id} p={p} index={i} isPro={isPro} fav={favorites.includes(p.id)} onOpen={() => navigate(`/produit/${p.id}`)} onFav={() => toggleFavorite(p.id)} onAdd={() => add(p)} />
              ))}
            </AnimatePresence>
          </div>
          {/* Catalogue du pays pas encore reçu (premier chargement, changement de pays) : on attend, sans annoncer un rayon vide. */}
          {!doc && <p aria-busy="true" className="mt-10 text-center text-[16px] text-fg-dim">Chargement du catalogue…</p>}
          {doc && list.length === 0 && <p className="mt-10 text-center text-[16px] text-fg-dim">{query ? `Aucun produit ne correspond à « ${query} ».` : catalog.products.length === 0 && doc ? `Aucun produit n’est encore proposé pour ce pays (${countryName}). Choisissez un autre pays en haut à droite.` : 'Ce rayon est vide pour le moment.'}</p>}
        </section>
      </main>
    </>
  );
}
