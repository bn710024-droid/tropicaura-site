import { useMemo, useState } from 'react';
import { Search as SearchIcon, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Header } from '../components/Header';
import { CategoryRail } from '../components/CategoryRail';
import { SeasonalStrip } from '../components/SeasonalStrip';
import { ProductCard } from '../components/ProductCard';
import { EmptyState } from '../components/EmptyState';
import { MissingProductForm } from '../components/MissingProductForm';
import { useStore } from '../store/StoreContext';
import { useToast } from '../store/ToastContext';
import type { FilterId } from '../lib/types';
import { isAllYear, isInSeason, normalize } from '../lib/rules';

export function Home() {
  const { visibleCatalog, isPro, favorites, toggleFavorite, addToCart, formatsFor } = useStore();
  const toast = useToast();
  const navigate = useNavigate();
  const [filter, setFilter] = useState<FilterId>('tout');
  const [query, setQuery] = useState('');

  const catalog = isPro ? visibleCatalog.filter((p) => (p.wholesale?.length ?? 0) > 0) : visibleCatalog;

  const available = useMemo(() => {
    const ids: FilterId[] = ['tout'];
    if (catalog.some((p) => isInSeason(p))) ids.push('saison');
    if (!isPro) {
      const cats = new Set(catalog.map((p) => p.category));
      ids.push(...(['fruits', 'legumes', 'agrumes', 'rouges', 'exotiques', 'seches', 'transformes', 'aromates'] as FilterId[]).filter((c) => cats.has(c as any)));
    }
    return ids;
  }, [catalog, isPro]);

  const stall = useMemo(() => [...catalog].sort((a, b) => Number(isInSeason(b)) - Number(isInSeason(a))), [catalog]);
  const seasonal = useMemo(() => catalog.filter((p) => isInSeason(p) && !isAllYear(p)), [catalog]);
  const searching = query.trim().length > 0;

  const list = useMemo(() => {
    const q = normalize(query);
    return stall.filter((p) => {
      if (filter === 'saison' && !isInSeason(p)) return false;
      if (filter !== 'tout' && filter !== 'saison' && p.category !== filter) return false;
      if (!q) return true;
      return normalize(`${p.name} ${p.variety} ${p.origin}`).includes(q);
    });
  }, [stall, filter, query]);

  const onAdd = (id: string) => {
    const product = catalog.find((p) => p.id === id);
    if (!product) return;
    const formats = formatsFor(product);
    if (formats.length > 0 || (product.wholesale?.length ?? 0) > 0) {
      navigate(`/produit/${id}`);
      return;
    }
    addToCart(id);
    toast(`${product.name} ajouté${isPro ? ' à votre demande' : ' au panier'}`, { icon: 'check' });
  };

  const onFav = (id: string) => {
    const added = toggleFavorite(id);
    if (added) toast('Ajouté à vos favoris', { icon: 'heart' });
  };

  return (
    <>
      <Header onSearch={setQuery} />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-24 pt-2 lg:px-8 lg:pb-12">
        {!searching && (
          <div className="mt-1">
            <CategoryRail active={filter} onChange={setFilter} available={available} />
          </div>
        )}

        {isPro && !searching && (
          <div className="mt-4 rounded-card border border-line bg-surface p-4">
            <p className="font-bold text-fg">Prix de gros</p>
            <p className="mt-1 text-sm text-fg-dim">
              Minimum 500 kg par avion (paliers de 500 kg) ou 1 conteneur par bateau (référence 22 000 kg, Europe).
            </p>
          </div>
        )}

        {filter === 'tout' && !searching && seasonal.length > 0 && <SeasonalStrip products={seasonal} />}

        <div className="mt-7 flex items-center justify-between">
          <h2 className="font-display text-xl text-fg">
            {searching ? 'Résultats' : filter === 'tout' ? (isPro ? 'Catalogue professionnel' : "Tout l'étal") : FILTER_LABEL(filter)}
          </h2>
          <span className="text-xs font-semibold text-fg-faint">
            {list.length} produit{list.length > 1 ? 's' : ''}
          </span>
        </div>

        {list.length === 0 ? (
          <div className="mt-6">
            <EmptyState
              title="Rien à ce nom-là"
              body={
                searching
                  ? `Aucun produit ne correspond à « ${query.trim()} » dans tout le catalogue.`
                  : 'Ce rayon est vide pour le moment.'
              }
              cta={searching ? undefined : "Voir tout l'étal"}
              onPress={() => {
                setQuery('');
                setFilter('tout');
              }}
            />
            {searching && (
              <div className="mx-auto mt-2 max-w-md">
                <MissingProductForm defaultProduct={query} />
              </div>
            )}
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {list.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} fav={favorites.includes(p.id)} onToggleFav={onFav} onAdd={onAdd} />
            ))}
          </div>
        )}
      </main>
    </>
  );
}

function FILTER_LABEL(f: FilterId) {
  const map: Record<string, string> = {
    saison: 'De saison',
    fruits: 'Fruits',
    legumes: 'Légumes',
    agrumes: 'Agrumes',
    rouges: 'Fruits rouges',
    exotiques: 'Exotiques',
    seches: 'Séchés',
    transformes: 'Transformés',
    aromates: 'Aromates',
  };
  return map[f] ?? 'Tout';
}
