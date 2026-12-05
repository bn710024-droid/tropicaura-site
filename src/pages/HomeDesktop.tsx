import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Header } from '../components/Header';
import { useStore } from '../store/StoreContext';
import { isAllYear, isInSeason, normalize } from '../lib/rules';
import { photoUrl } from '../lib/tower';
import type { Product } from '../lib/types';
import { Backdrop } from '../mobile/kit';
import { ShelfCard } from '../components/desktop/ShelfCard';
import { COUNTRIES } from '../lib/countries';
import { flyToCart, OPEN_AFTER_PRESS_MS } from '../lib/flight';


/** Marché, ordinateur : comme l'application, en grand (spécification 4.2). */
export function HomeDesktop() {
  const { catalog, doc, isPro, favorites, toggleFavorite, addToCart, country } = useStore();
  const countryName = COUNTRIES.find((c) => c.code === country)?.name ?? country;
  const navigate = useNavigate();
  const [filter, setFilter] = useState('tout');
  const [query, setQuery] = useState('');
  const products = catalog.products;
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
  // Ajout direct : le produit vole jusqu'à la barre du bas (lib/flight.ts), qui fait office de confirmation.
  const add = (p: Product, source: Element | null) => {
    // Choix d'emballage ou d'offre sur la fiche : elle s'ouvre juste après le saut du « + » (le
    // montage de la fiche, dans la même image, l'étouffait).
    if ((p.formats?.length ?? 0) > 0 || (p.wholesale?.length ?? 0) > 0) {
      window.setTimeout(() => navigate(`/produit/${p.id}`), OPEN_AFTER_PRESS_MS);
      return;
    }
    addToCart(p.id);
    flyToCart(source, p.image);
  };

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

        {/* Pas de bandeau « En ce moment » : il répétait des produits de la grille ; le filtre « De saison » les montre. */}

        <section className="mt-10">
          <div className="flex items-end justify-between">
            <h2 className="font-display text-[30px] text-fg">{query ? 'Résultats' : filter === 'tout' ? (isPro ? 'Catalogue professionnel' : 'Tout l’étal') : (shelves.find((s) => s.id === filter)?.label ?? '')}</h2>
            {doc && <span className="text-[14px] font-semibold text-fg-faint">{list.length} produit{list.length > 1 ? 's' : ''}</span>}
          </div>
          <div className="mt-6 grid grid-cols-4 gap-x-5 gap-y-2 xl:grid-cols-5">
            {/* AnimatePresence propre à la grille : celui des pages (initial={false}) bloquerait l'entrée des cartes (FadeInDown de l'application). */}
            <AnimatePresence>
              {list.map((p, i) => (
                <ShelfCard key={p.id} p={p} index={i} isPro={isPro} fav={favorites.includes(p.id)} onOpen={() => navigate(`/produit/${p.id}`)} onFav={() => toggleFavorite(p.id)} onAdd={(source) => add(p, source)} />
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
