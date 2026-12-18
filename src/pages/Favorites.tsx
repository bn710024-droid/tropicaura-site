import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { IoHeartOutline } from 'react-icons/io5';
import { PageShell } from '../components/PageShell';
import { ShelfCard } from '../components/desktop/ShelfCard';
import { EmptyState } from '../components/EmptyState';
import { useStore } from '../store/StoreContext';
import { useQuickAdd } from '../components/desktop/useQuickAdd';
import { useT } from '../i18n';

export function Favorites() {
  const { favorites, toggleFavorite, isPro, catalog, doc } = useStore();
  const navigate = useNavigate();
  const { t } = useT();
  const f = t.profile.favorites;
  const [params] = useSearchParams();
  const list = favorites.map((id) => catalog.byId[id]).filter(Boolean);

  const quickAdd = useQuickAdd();

  // Ancien lien vers les vidéos, qui ont maintenant leur page.
  if (params.get('vue') === 'decouvrir') return <Navigate to="/videos" replace />;
  return (
    <PageShell poster scene="favoris" title={f.title}>
          {!doc && favorites.length > 0 ? (
            // Catalogue pas encore reçu : on attend, sans annoncer « aucun favori » à tort.
            <p aria-busy="true" className="text-center text-[16px] text-fg-dim">{f.loading}</p>
          ) : list.length === 0 ? (
            <EmptyState underPhoto={!isPro} icon={isPro ? <IoHeartOutline size={40} /> : undefined} title={f.emptyTitle} body={f.emptyBody} cta={isPro ? f.browseCatalog : f.browseStall} onPress={() => navigate('/')} />
          ) : (
            // Même carte que l'accueil (une seule carte produit sur tout le site).
            <div className="grid grid-cols-4 gap-x-5 gap-y-2 xl:grid-cols-5">
              {/* AnimatePresence propre à la grille : celui des pages (initial={false}) bloquerait l'entrée des cartes (FadeInDown de l'application). */}
              <AnimatePresence>
                {list.map((p, i) => (
                  <ShelfCard key={p.id} p={p} index={i} fav isPro={isPro} onOpen={() => navigate(`/produit/${p.id}`)} onFav={() => toggleFavorite(p.id)} onAdd={(source) => quickAdd(p, source)} />
                ))}
              </AnimatePresence>
            </div>
          )}
    </PageShell>
  );
}
