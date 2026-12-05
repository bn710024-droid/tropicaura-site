import { useNavigate } from 'react-router-dom';
import { useStore } from '../../store/StoreContext';
import { resolveOffer } from '../../lib/rules';
import { flyToCart, OPEN_AFTER_PRESS_MS } from '../../lib/flight';
import type { Product } from '../../lib/types';

/**
 * « + » d'une carte : ajoute tout de suite ce que la fiche proposerait d'office, sans l'ouvrir.
 * - Particuliers : l'emballage par défaut (le premier, celui marqué par défaut dans la tour) pour un
 *   produit emballé, sinon le produit à l'unité ou au kilo ; quantité minimale.
 * - Pros : la première offre (mode de transport) à l'incoterm choisi ; quantité minimale.
 * La fiche ne s'ouvre que s'il n'y a rien à ajouter sans choix ni prix (prix à confirmer, aucune offre).
 */
export function useQuickAdd() {
  const { isPro, catalog, incoterm, addToCart, addToRequest } = useStore();
  const navigate = useNavigate();

  const addPro = (p: Product) => {
    const offer = p.wholesale?.[0];
    if (!offer) return false;
    const line = resolveOffer(offer, catalog.rules, incoterm);
    if (!(line.min > 0)) return false;
    addToRequest(p.id, line.mode ?? 'standard', line.min);
    return true;
  };

  const addRetail = (p: Product) => {
    const format = p.packed ? (p.formats?.[0] ?? null) : null;
    const price = format ? format.price : p.noPrice ? null : p.price;
    if (price === null || price === undefined) return false;
    addToCart(format ? `${p.id}:${format.id}` : p.id);
    return true;
  };

  return (p: Product, source: Element | null) => {
    if (isPro ? addPro(p) : addRetail(p)) {
      flyToCart(source, p.image);
      return;
    }
    window.setTimeout(() => navigate(`/produit/${p.id}`), OPEN_AFTER_PRESS_MS);
  };
}
