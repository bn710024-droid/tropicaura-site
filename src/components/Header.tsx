import { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { IoSwapHorizontal, IoHeartOutline, IoPersonOutline, IoReceiptOutline, IoSearch } from 'react-icons/io5';
import { useStore } from '../store/StoreContext';
import { useDesktop } from '../lib/useDesktop';
import { normalize } from '../lib/rules';
import { priceText } from '../lib/format';
import { CONTAINER } from '../lib/layout';
import { CountryPicker } from './CountryPicker';
import { InboxBell } from './InboxBell';

const spring = { type: 'spring', stiffness: 420, damping: 34 } as const;

/**
 * Barre du haut, ordinateur (≥ 1024 px) — dans l'esprit de la tour de contrôle : marque en
 * capitales étroites, navigation avec trait animé sous la page ouverte, pastille d'action à
 * droite. Fond légèrement transparent + flou. Recherche au centre (560 px au plus), avec des
 * suggestions à vignettes. Au téléphone : rien (comme l'application, navigation en bas).
 */
export function Header({ onSearch, overHero = false, wide = false }: { /** Salle de projection : la barre s'aligne sur sa grille, plus large. */ wide?: boolean; onSearch?: (q: string) => void; /** Posée sur l'affiche du Marché : en verre tant qu'on n'a pas défilé. */ overHero?: boolean }) {
  const desktop = useDesktop();
  const { isPro, account, catalog, setVisitor, orders, proRequests } = useStore();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [focus, setFocus] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    if (!overHero) return;
    const read = () => setScrolled(window.scrollY > 60);
    read();
    window.addEventListener('scroll', read, { passive: true });
    return () => window.removeEventListener('scroll', read);
  }, [overHero]);
  const glass = overHero && !scrolled;
  const found = useMemo(() => {
    const n = normalize(q.trim());
    return n ? catalog.products.filter((p) => normalize(`${p.name} ${p.variety} ${p.origin}`).includes(n)).slice(0, 6) : [];
  }, [q, catalog]);
  if (!desktop) return null;

  // Le panier (particuliers) et « Ma demande » (pros) sont dans la barre du bas, qui apparaît dès
  // qu'il y a un article et s'ouvre en rideau (components/stage/CartDock.tsx) : pas de doublon ici.
  const links = isPro
    ? [
        { to: '/favoris', label: 'Favoris', icon: IoHeartOutline, badge: 0 },
        { to: '/commandes', label: 'Mes demandes envoyées', icon: IoReceiptOutline, badge: 0 },
        { to: '/profil', label: 'Profil', icon: IoPersonOutline, badge: 0 },
      ]
    : [
        { to: '/favoris', label: 'Favoris', icon: IoHeartOutline, badge: 0 },
        { to: '/commandes', label: 'Commandes', icon: IoReceiptOutline, badge: 0 },
        { to: '/profil', label: 'Profil', icon: IoPersonOutline, badge: 0 },
      ];
  // Visiteur qui n'a encore rien commandé : pas d'icône Commandes, la barre reste aérée.
  const nav = account || orders.length + proRequests.length > 0 ? links : links.filter((l) => l.to !== '/commandes');

  return (
    <header className={`sticky top-0 z-40 h-[76px] border-b transition-colors duration-300 ${glass ? 'border-transparent' : 'border-line bg-[rgba(11,14,9,0.94)] backdrop-blur-xl'}`}>
      <div className={`${wide ? 'mx-auto w-full max-w-[1640px] px-12' : CONTAINER} flex h-full items-center gap-3 xl:gap-5`}>
        <div className="flex shrink-0 items-center gap-3">
          <NavLink to="/" aria-label="TROPICAURA, accueil" className="font-label text-[30px] font-black leading-none tracking-[0.1em] text-fg transition-[color,text-shadow] duration-300 hover:text-white hover:[text-shadow:0_0_18px_rgba(168,213,79,0.45)]">TROPICAURA</NavLink>
          <span className="hidden h-px w-[22px] bg-line-strong min-[1400px]:block" />
          {/* Nom de l'espace (jamais « Marché »), masqué sous 1280 px pour laisser la place à la recherche.
              Sans compte, c'est aussi le bouton pour changer d'espace ; avec un compte, son type décide. */}
          {account ? (
            <span className={`hidden font-label text-[15px] font-bold uppercase tracking-[0.08em] min-[1400px]:inline ${isPro ? 'text-star' : 'text-leaf'}`}>{isPro ? 'Grossistes et importateurs' : 'Particuliers'}</span>
          ) : (
            <button
              type="button"
              onClick={() => {
                setVisitor(isPro ? 'b2c' : 'b2b');
                navigate('/');
              }}
              title={isPro ? "Passer à l'espace particuliers" : "Passer à l'espace grossistes et importateurs"}
              aria-label={`${isPro ? 'Grossistes et importateurs' : 'Particuliers'} — passer à l'espace ${isPro ? 'particuliers' : 'grossistes et importateurs'}`}
              className={`hidden items-center gap-1.5 rounded-full px-2 py-1 font-label text-[15px] font-bold uppercase tracking-[0.08em] transition hover:bg-white/[0.06] min-[1400px]:inline-flex ${isPro ? 'text-star' : 'text-leaf'}`}
            >
              {isPro ? 'Professionnels' : 'Particuliers'}
              <IoSwapHorizontal size={15} className="opacity-70" />
            </button>
          )}
        </div>


        <nav aria-label="Rayons du site" className="flex shrink-0 items-center gap-1">
          {[{ to: '/', label: 'Marché', line: 'bg-leaf' }, { to: '/videos', label: 'Vidéos', line: 'bg-sun' }].map((item) => (
            <NavLink key={item.to} to={item.to} end={item.to === '/'} className={({ isActive }) => `relative grid h-11 place-items-center rounded-full px-3 text-[16px] font-bold transition-colors hover:text-fg ${isActive ? 'text-fg' : 'text-fg-dim'}`}>
              {({ isActive }) => (
                <>
                  {item.label}
                  {isActive && <motion.span layoutId="trait-rayon" className={`absolute inset-x-3 bottom-[3px] h-[3px] rounded-full ${item.line}`} transition={spring} />}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            if (found[0]) navigate(`/produit/${found[0].id}`);
            else onSearch?.(q);
          }}
          className="relative mx-auto w-full min-w-[108px] max-w-[560px]"
        >
          <label className={`flex h-12 items-center gap-2.5 rounded-full border px-4 transition-colors ${glass ? 'bg-[rgba(17,21,14,0.6)] backdrop-blur-md' : focus ? 'bg-white/[0.08]' : 'bg-surface'} ${focus ? 'border-leaf' : 'border-line'}`}>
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
              placeholder="Rechercher"
              aria-label="Rechercher un fruit ou un légume"
              className="text-ellipsis h-full min-w-0 flex-1 bg-transparent text-[16px] font-semibold text-fg outline-none! placeholder:font-medium placeholder:text-fg-faint [&::-webkit-search-cancel-button]:hidden"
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
                        <span className="block truncate text-[16px] font-bold text-fg">{p.name}</span>
                        <span className="block truncate text-[14px] text-fg-faint">{[p.variety, p.origin].filter(Boolean).join(' · ')}</span>
                      </span>
                      <span className="shrink-0 text-[15px] font-extrabold tabular-nums text-fg">{priceText(p)}</span>
                    </Link>
                  </li>
                ))}
              </motion.ul>
            )}
          </AnimatePresence>
        </form>

        <nav aria-label="Navigation principale" className="flex shrink-0 items-center gap-1">
          <InboxBell />
          {nav.map((item) => (
            <NavLink key={item.to} to={item.to} aria-label={item.badge > 0 ? `${item.label}, ${item.badge}` : item.label} className="group relative grid h-11 w-11 place-items-center rounded-full transition-colors hover:bg-white/[0.06] focus-visible:bg-white/[0.06]">
              {({ isActive }) => (
                <>
                  <span className="relative">
                    <item.icon size={21} className={isActive ? 'text-fg' : 'text-fg-dim transition-colors group-hover:text-fg'} />
                    {item.badge > 0 && <span className="absolute -right-2 -top-1.5 grid h-[17px] min-w-[17px] place-items-center rounded-full bg-leaf px-1 text-[10px] font-extrabold text-on-leaf">{item.badge > 9 ? '9+' : item.badge}</span>}
                  </span>
                  {/* Infobulle au survol et au focus clavier. */}
                  <span role="tooltip" className="pointer-events-none absolute left-1/2 top-[calc(100%+8px)] z-50 -translate-x-1/2 translate-y-1 whitespace-nowrap rounded-lg border border-line-strong bg-sheet px-2.5 py-1.5 text-[14px] font-bold text-fg opacity-0 shadow-[0_12px_30px_rgba(0,0,0,0.45)] transition duration-150 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">{item.label}</span>
                  {isActive && <motion.span layoutId="trait-actif" className="absolute inset-x-2.5 bottom-[2px] h-0.5 rounded-full bg-leaf" transition={spring} />}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <CountryPicker />

        {/* Choix de la langue : masqué tant que les langues ne sont pas faites (rien qui ne marche pas). */}

        {/* Sans compte : l'invitation à en créer un. Avec un compte, rien. */}
        {!account && (
          <Link to="/compte" className="press flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-star px-4 text-[15px] font-extrabold text-bg-deep">
            Créer mon compte <span aria-hidden className="hidden min-[1400px]:inline">→</span>
          </Link>
        )}
      </div>
    </header>
  );
}
