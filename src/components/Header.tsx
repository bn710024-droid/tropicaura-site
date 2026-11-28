import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, Receipt, Search, ShoppingBag, User, FileText } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useStore } from '../store/StoreContext';
import { useDesktop } from '../lib/useDesktop';

export function Header({ onSearch }: { onSearch?: (q: string) => void }) {
  const desktop = useDesktop();
  const { cartCount, isPro, account } = useStore();
  const navigate = useNavigate();
  const [q, setQ] = useState('');

  const navItems = [
    { to: '/', label: 'Marché', icon: Search },
    { to: '/favoris', label: 'Favoris', icon: Heart },
    isPro
      ? { to: '/commandes', label: 'Demandes', icon: FileText }
      : { to: '/panier', label: 'Panier', icon: ShoppingBag },
    { to: '/commandes', label: 'Commandes', icon: Receipt },
    { to: '/profil', label: 'Profil', icon: User },
  ];

  // Téléphone : comme l'application, aucune barre du haut (navigation en bas).
  if (!desktop) return null;
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 lg:px-8">
        <Link to="/" className="shrink-0" aria-label="Accueil Tropicaura">
          <BrandLogo />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Navigation principale">
          {navItems.slice(1).map((item) => (
            <Link
              key={item.label}
              to={item.to}
              className="rounded-full px-3 py-2 text-sm font-semibold text-fg-dim hover:bg-surface hover:text-fg"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            navigate('/');
            onSearch?.(q);
          }}
          className="ml-auto flex h-11 min-w-0 flex-1 max-w-md items-center gap-2 rounded-full border border-line bg-surface px-4 focus-within:border-leaf"
        >
          <Search size={17} className="shrink-0 text-fg-faint" />
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              onSearch?.(e.target.value);
            }}
            type="search"
            placeholder="Mangue, melon, Sénégal…"
            aria-label="Rechercher un fruit ou un légume"
            className="min-w-0 flex-1 bg-transparent text-sm font-semibold text-fg placeholder:text-fg-faint focus:outline-none"
          />
        </form>

        <Link
          to={isPro ? '/commandes' : '/panier'}
          aria-label={isPro ? 'Voir mes demandes' : `Voir le panier, ${cartCount} article${cartCount > 1 ? 's' : ''}`}
          className="press relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-fg"
        >
          {isPro ? <FileText size={19} /> : <ShoppingBag size={19} />}
          {!isPro && cartCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-leaf px-1 text-[11px] font-bold text-on-leaf">
              {cartCount}
            </span>
          )}
        </Link>
        <Link
          to="/profil"
          aria-label="Profil"
          className="press hidden h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-fg lg:flex"
        >
          <User size={19} />
        </Link>
        {!account && (
          <Link
            to="/compte"
            className="press hidden shrink-0 rounded-full bg-leaf px-4 py-2.5 text-sm font-extrabold text-on-leaf lg:inline-flex"
          >
            Se connecter
          </Link>
        )}
      </div>
    </header>
  );
}
