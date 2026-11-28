import { useMemo, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { IoBagHandleOutline, IoDocumentTextOutline, IoHeartOutline, IoPersonOutline, IoReceiptOutline, IoSearch } from 'react-icons/io5';
import { useStore } from '../store/StoreContext';
import { useDesktop } from '../lib/useDesktop';
import { normalize } from '../lib/rules';
import { priceText } from '../lib/format';
import type { Lang } from '../lib/tower';

const spring = { type: 'spring', stiffness: 420, damping: 34 } as const;
const LANGS: Lang[] = ['fr', 'en', 'nl', 'ar'];

/**
 * Barre du haut, ordinateur (≥ 1024 px) — dans l'esprit de la tour de contrôle : marque en
 * capitales étroites, navigation avec trait animé sous la page ouverte, pastille d'action à
 * droite. Fond légèrement transparent + flou. Recherche au centre (560 px au plus), avec des
 * suggestions à vignettes. Au téléphone : rien (comme l'application, navigation en bas).
 */
export function Header({ onSearch }: { onSearch?: (q: string) => void }) {
  const desktop = useDesktop();
  const { cartCount, isPro, account, catalog, lang, setLang } = useStore();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [focus, setFocus] = useState(false);
  const found = useMemo(() => {
    const n = normalize(q.trim());
    return n ? catalog.products.filter((p) => normalize(`${p.name} ${p.variety} ${p.origin}`).includes(n)).slice(0, 6) : [];
  }, [q, catalog]);
  if (!desktop) return null;

  const nav = [
    { to: '/favoris', label: 'Favoris', icon: IoHeartOutline, badge: 0 },
    isPro ? { to: '/panier', label: 'Demandes', icon: IoDocumentTextOutline, badge: cartCount } : { to: '/panier', label: 'Panier', icon: IoBagHandleOutline, badge: cartCount },
    { to: '/commandes', label: 'Commandes', icon: IoReceiptOutline, badge: 0 },
    { to: '/profil', label: 'Profil', icon: IoPersonOutline, badge: 0 },
  ];

  return (
    <header className="sticky top-0 z-40 h-[76px] border-b border-line bg-[rgba(11,14,9,0.72)] backdrop-blur-xl">
      <div className="mx-auto flex h-full max-w-[1440px] items-center gap-6 px-8">
        <NavLink to="/" className="flex shrink-0 items-center gap-3" aria-label="TROPICAURA, accueil">
          <span className="font-label text-[30px] font-black leading-none tracking-[0.1em] text-fg">TROPICAURA</span>
          <span className="hidden h-px w-[22px] bg-line-strong xl:block" />
          <span className="hidden font-label text-[13.5px] font-bold uppercase tracking-[0.08em] text-leaf xl:block">{isPro ? 'Grossistes et importateurs' : 'Marché'}</span>
        </NavLink>

        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            if (found[0]) navigate(`/produit/${found[0].id}`);
            else onSearch?.(q);
          }}
          className="relative mx-auto w-full max-w-[560px]"
        >
          <label className={`flex h-12 items-center gap-2.5 rounded-full border px-4 transition-colors ${focus ? 'border-leaf bg-white/[0.08]' : 'border-line bg-surface'}`}>
            <IoSearch size={19} className="shrink-0 text-fg-faint" />
            <input
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                onSearch?.(e.target.value);
              }}
              onFocus={() => setFocus(true)}
              onBlur={() => window.setTimeout(() => setFocus(false), 150)}
              type="search"
              placeholder="Mangue, melon, Sénégal…"
              aria-label="Rechercher un fruit ou un légume"
              className="h-full min-w-0 flex-1 bg-transparent text-[15px] font-semibold text-fg outline-none placeholder:font-medium placeholder:text-fg-faint [&::-webkit-search-cancel-button]:hidden"
            />
          </label>
          <AnimatePresence>
            {focus && found.length > 0 && (
              <motion.ul initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.18 }} className="absolute inset-x-0 top-[56px] overflow-hidden rounded-[22px] border border-line-strong bg-sheet/95 p-1.5 shadow-[0_24px_60px_rgba(0,0,0,0.55)] backdrop-blur-xl">
                {found.map((p) => (
                  <li key={p.id}>
                    <Link to={`/produit/${p.id}`} className="flex items-center gap-3 rounded-2xl px-2.5 py-2 transition-colors hover:bg-white/[0.07]">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl" style={{ background: `${p.tint}33` }}>
                        <img src={p.image} alt="" className="h-9 w-9 object-contain" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[14.5px] font-bold text-fg">{p.name}</span>
                        <span className="block truncate text-[12.5px] text-fg-faint">{[p.variety, p.origin].filter(Boolean).join(' · ')}</span>
                      </span>
                      <span className="shrink-0 text-[13.5px] font-extrabold tabular-nums text-fg">{priceText(p)}</span>
                    </Link>
                  </li>
                ))}
              </motion.ul>
            )}
          </AnimatePresence>
        </form>

        <nav aria-label="Navigation principale" className="flex shrink-0 items-center gap-1">
          {nav.map((item) => (
            <NavLink key={item.to} to={item.to} className="relative flex h-11 items-center gap-2 rounded-full px-3">
              {({ isActive }) => (
                <>
                  <span className="relative">
                    <item.icon size={19} className={isActive ? 'text-fg' : 'text-fg-dim'} />
                    {item.badge > 0 && <span className="absolute -right-2 -top-1.5 grid h-[17px] min-w-[17px] place-items-center rounded-full bg-leaf px-1 text-[10px] font-extrabold text-on-leaf">{item.badge > 9 ? '9+' : item.badge}</span>}
                  </span>
                  <span className={`hidden text-[14px] 2xl:inline ${isActive ? 'font-bold text-fg' : 'font-semibold text-fg-dim'}`}>{item.label}</span>
                  {isActive && <motion.span layoutId="trait-actif" className="absolute inset-x-3 bottom-[3px] h-0.5 rounded-full bg-leaf" transition={spring} />}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <label className="flex shrink-0 items-center">
          <span className="sr-only">Langue</span>
          <select value={lang} onChange={(e) => setLang(e.target.value as Lang)} className="h-11 rounded-full border border-line bg-surface px-3 text-[13px] font-extrabold uppercase text-fg outline-none focus:border-leaf">
            {LANGS.map((l) => <option key={l} value={l}>{l.toUpperCase()}</option>)}
          </select>
        </label>

        {!account ? (
          <Link to="/compte" className="press flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-star px-4 text-[13.5px] font-extrabold text-bg-deep">
            Se connecter <span aria-hidden>→</span>
          </Link>
        ) : (
          <Link to="/panier" className="press flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-star px-4 text-[13.5px] font-extrabold text-bg-deep">
            {isPro ? 'Ma demande' : 'Mon panier'} <span aria-hidden>→</span>
          </Link>
        )}
      </div>
    </header>
  );
}
