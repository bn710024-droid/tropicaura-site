import { useCallback, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Header } from '../components/Header';
import { useStore } from '../store/StoreContext';
import { isAllYear, isInSeason, normalize } from '../lib/rules';
import { photoUrl } from '../lib/tower';
import { Backdrop } from '../mobile/kit';
import { ShelfCard } from '../components/desktop/ShelfCard';
import { countryName as nameOf } from '../lib/countries';
import { useT } from '../i18n';
import { MarketHero } from '../components/MarketHero';
import { heroSlides } from '../lib/heroSlides';
import { PageScene } from '../components/PageScene';
import { POSTER_STYLE, POSTER_TITLE } from '../components/PageShell';
import { shelfMedal } from '../lib/shelfMedals';
import { useQuickAdd } from '../components/desktop/useQuickAdd';
import { teamOr } from '../lib/sharedWords';


/** Marché, ordinateur : comme l'application, en grand (spécification 4.2). */
export function HomeDesktop() {
  const { catalog, doc, isPro, favorites, toggleFavorite, country, promotions } = useStore();
  const { t, fmt } = useT();
  const m = t.home;
  const countryName = country ? nameOf(country, fmt.locale) : '';
  const navigate = useNavigate();
  const [picked, setFilter] = useState('tout');
  const [query, setQuery] = useState('');
  const search = useCallback((q: string) => {
    setQuery(q);
    if (q) setFilter('tout');
  }, []);
  const products = catalog.products;
  const seasonal = useMemo(() => products.filter((p) => isInSeason(p) && !isAllYear(p)), [products]);
  const shelves = useMemo(() => {
    const season = seasonal[0];
    return [
      { id: 'tout', label: teamOr(doc?.filters?.all.label, 'Tout', m.all), medal: shelfMedal('tout', doc?.filters?.all.image), image: photoUrl(doc?.filters?.all.image, '/categories/tout.webp') },
      // Rayon « En promo » : tant qu'un produit est remisé, jamais vide.
      ...(products.some((p) => p.promo) ? [{ id: 'promos', label: m.onSale, medal: '/rayons/rayon-promos.webp', image: '' }] : []),
      ...(seasonal.length ? [{ id: 'saison', label: teamOr(doc?.filters?.season.label, 'De saison', m.inSeason), medal: shelfMedal('saison', doc?.filters?.season.image), image: photoUrl(doc?.filters?.season.image, season?.image ?? '') }] : []),
      ...(isPro ? [] : catalog.categories.filter((c) => products.some((p) => p.category === c.id)).map((c) => ({ ...c, medal: shelfMedal(c.id, doc?.categories.find((d) => d.id === c.id)?.image) }))),
    ];
  }, [catalog.categories, doc, isPro, products, seasonal, m]);
  // Dernière promotion finie : son rayon n'existe plus, on montre tout l'étal.
  const filter = picked === 'promos' && !products.some((p) => p.promo) ? 'tout' : picked;
  const list = useMemo(() => {
    const q = normalize(query);
    return [...products]
      .sort((a, b) => Number(isInSeason(b)) - Number(isInSeason(a)))
      .filter((p) => (filter === 'tout' || (filter === 'promos' ? !!p.promo : filter === 'saison' ? isInSeason(p) : p.category === filter)) && (!q || normalize(`${p.name} ${p.variety} ${p.origin}`).includes(q)));
  }, [products, filter, query]);
  const currency = doc?.resolved.currency ?? 'EUR';
  const campaigns = doc?.campaigns ?? [];
  const posters = promotions.filter((p) => p.banner);
  // Une affiche en cours prend le haut de la page ; sans elle, le décor du Marché.
  const hero = heroSlides(posters, campaigns, catalog.byId, currency).length > 0;
  // « + » : ajout direct de ce que la fiche proposerait d'office ; le produit vole jusqu'au panier.
  const add = useQuickAdd();

  return (
    <>
      <Backdrop />
      {!query && !hero && <PageScene id="marche" />}
      {/* Chercher = dans tout l'étal, jamais seulement dans le rayon ouvert. */}
      <Header onSearch={search} overHero={hero && !query} />
      {!query && hero && <MarketHero promos={posters} campaigns={campaigns} byId={catalog.byId} currency={currency} />}
      <main className="relative z-10 mx-auto w-full max-w-[1280px] px-12 pb-24">
        {query || hero ? (
          <h1 className="sr-only">{m.market}</h1>
        ) : (
          <div className={isPro ? 'pb-2 pt-10' : 'market-head'}>
            <h1 className={POSTER_TITLE} style={{ ...POSTER_STYLE, fontSize: isPro ? 56 : undefined, textShadow: '0 2px 30px rgba(0,0,0,0.35)' }}>
              {m.market}
            </h1>
          </div>
        )}
        <div className="no-scrollbar -mx-4 mt-2 flex gap-5 overflow-x-auto px-4 pb-2 pt-6 max-xl:[mask-image:linear-gradient(90deg,#000_calc(100%-72px),transparent)]">
          {shelves.map((f) => {
            const on = f.id === filter;
            return (
              <motion.button key={f.id} type="button" whileHover={{ y: -3 }} onClick={() => setFilter(f.id)} aria-pressed={on} className="flex w-[92px] shrink-0 flex-col items-center gap-2.5">
                {f.medal ? (
                  <span className={`shelf-medal h-[76px] w-[76px] rounded-full ${on ? 'is-on' : ''}`}>
                    <img src={f.medal} alt="" width={76} height={76} className="h-full w-full" />
                  </span>
                ) : (
                <span className={`grid h-[72px] w-[72px] place-items-center rounded-full transition-colors ${on ? 'border-2 border-leaf bg-[rgba(168,213,79,0.2)]' : 'border border-line bg-surface hover:border-line-strong'}`}>
                  {f.image && <img src={f.image} alt="" className="h-11 w-11 object-contain" />}
                </span>
                )}
                <span title={f.label} className={`on-scene line-clamp-2 -mx-3 w-[calc(100%+24px)] text-center text-[14px] leading-tight [hyphens:auto] ${on ? 'font-extrabold text-fg' : 'font-bold text-fg/90'}`}>{f.label}</span>
              </motion.button>
            );
          })}
        </div>

        {/* Pas de bandeau « En ce moment » : il répétait des produits de la grille ; le filtre « De saison » les montre. */}

        <section className="mt-10 [@media(max-height:700px)]:mt-5">
          <div className="flex items-end justify-between">
            <h2 className="font-display text-[30px] text-fg">{query ? m.results : filter === 'tout' ? (isPro ? m.proCatalog : m.wholeStall) : (shelves.find((s) => s.id === filter)?.label ?? '')}</h2>
            {doc && <span className="on-scene text-[14px] font-bold text-fg-dim">{m.productCount(list.length)}</span>}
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
          {!doc && <p aria-busy="true" className="mt-10 text-center text-[16px] text-fg-dim">{m.loadingCatalog}</p>}
          {doc && list.length === 0 && <p className="mt-10 text-center text-[16px] text-fg-dim">{query ? m.noMatch(query) : catalog.products.length === 0 && doc ? m.noProductsForCountry(countryName) : m.emptyAisle}</p>}
        </section>
      </main>
    </>
  );
}
