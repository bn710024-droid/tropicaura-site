import { useNavigate } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { Header } from '../components/Header';
import { ProductCard } from '../components/ProductCard';
import { EmptyState } from '../components/EmptyState';
import { useStore } from '../store/StoreContext';
import { useToast } from '../store/ToastContext';

export function Favorites() {
  const { favorites, toggleFavorite, addToCart, formatsFor, isPro, catalog } = useStore();
  const toast = useToast();
  const navigate = useNavigate();
  const list = favorites.map((id) => catalog.byId[id]).filter(Boolean);

  const onAdd = (id: string) => {
    const product = catalog.byId[id];
    const formats = formatsFor(product);
    if (formats.length > 0 || (product.wholesale?.length ?? 0) > 0) {
      navigate(`/produit/${id}`);
      return;
    }
    addToCart(id);
    toast(`${product.name} ajouté ${isPro ? 'à votre demande' : 'au panier'}`, { icon: 'check' });
  };

  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-28 pt-6 lg:px-8 lg:pb-16">
        <h1 className="font-display text-3xl text-fg">
          Mes <span className="text-leaf">favoris</span>
        </h1>
        {list.length === 0 ? (
          <div className="mt-6">
            <EmptyState
              icon={<Heart size={40} />}
              title="Aucun favori pour l'instant"
              body="Touchez le cœur d'un produit pour le retrouver ici."
              cta="Parcourir l'étal"
              onPress={() => navigate('/')}
            />
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {list.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} fav onToggleFav={toggleFavorite} onAdd={onAdd} />
            ))}
          </div>
        )}
      </main>
    </>
  );
}
