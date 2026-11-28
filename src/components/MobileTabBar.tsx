import { NavLink, useLocation } from 'react-router-dom';
import { FileText, Heart, Receipt, ShoppingBag, Store, User } from 'lucide-react';
import { useStore } from '../store/StoreContext';

export function MobileTabBar() {
  const { cartCount, isPro } = useStore();
  const { pathname } = useLocation();
  // Comme l'application : la fiche produit est une page pleine, sans barre d'onglets.
  const hidden = pathname.startsWith('/produit/');
  const items = [
    { to: '/', label: 'Marché', icon: Store, end: true },
    { to: '/favoris', label: 'Favoris', icon: Heart },
    isPro
      ? { to: '/commandes', label: 'Demandes', icon: FileText }
      : { to: '/panier', label: 'Panier', icon: ShoppingBag, badge: cartCount },
    { to: '/commandes', label: 'Commandes', icon: Receipt },
    { to: '/profil', label: 'Profil', icon: User },
  ];
  if (hidden) return null;
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bar/95 backdrop-blur lg:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      aria-label="Navigation"
    >
      <div className="flex items-stretch justify-between px-1">
        {items.map((item) => (
          <NavLink
            key={item.label}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `relative flex flex-1 flex-col items-center gap-1 py-2.5 text-[11px] font-bold ${
                isActive ? 'text-leaf' : 'text-fg-faint'
              }`
            }
          >
            <item.icon size={21} />
            {item.label}
            {!!item.badge && (
              <span className="absolute right-4 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-leaf px-1 text-[10px] font-bold text-on-leaf">
                {item.badge}
              </span>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
