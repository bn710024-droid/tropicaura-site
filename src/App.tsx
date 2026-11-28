import { useEffect } from 'react';
import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { StoreProvider, useStore } from './store/StoreContext';
import { VisitorChoice } from './pages/VisitorChoice';
import { ToastProvider } from './store/ToastContext';
import { Pager } from './mobile/Pager';
import { MobileHome } from './mobile/Home';
import { HomeDesktop } from './pages/HomeDesktop';
import { MobileProductScreen } from './mobile/ProductScreen';
import { Backdrop } from './mobile/kit';
import type { TabId } from './mobile/TabBar';
import { useDesktop } from './lib/useDesktop';
import { Home } from './pages/Home';
import { ProductPage } from './pages/Product';
import { Cart } from './pages/Cart';
import { Checkout } from './pages/Checkout';
import { Orders } from './pages/Orders';
import { Favorites } from './pages/Favorites';
import { Profile } from './pages/Profile';
import { Auth } from './pages/Auth';
import { Success } from './pages/Success';
import { pageVariants } from './lib/motion';

/** Remonte en haut à chaque navigation, sauf vers une fiche produit qui gère sa propre
 * remontée douce au choix d'un format (évite un double saut). */
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

/** Fondu + léger glissement entre les écrans. Animations toujours actives (voir index.css). */
function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait" initial={false}>
      {/* Fiches produit : une seule « page », pour que l'arc, le titre et la couleur s'animent d'un produit à l'autre. */}
      <Routes location={location} key={location.pathname.startsWith('/produit/') ? '/produit' : location.pathname}>
        <Route path="/" element={<Page><HomeDesktop /></Page>} />
        <Route path="/produit/:id" element={<ProductPage />} />
        <Route path="/favoris" element={<Page><Favorites /></Page>} />
        <Route path="/panier" element={<Page><Cart /></Page>} />
        <Route path="/commander" element={<Page><Checkout /></Page>} />
        <Route path="/commande/:reference" element={<Page><Success /></Page>} />
        <Route path="/commandes" element={<Page><Orders /></Page>} />
        <Route path="/profil" element={<Page><Profile /></Page>} />
        <Route path="/compte" element={<Page><Auth /></Page>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );
}

function Page({ children }: { children: React.ReactNode }) {
  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit">
      {children}
    </motion.div>
  );
}

/** Première visite : le visiteur dit qui il est. Le choix est mémorisé, modifiable dans le Profil. */
function VisitorGate({ children }: { children: React.ReactNode }) {
  const { visitor, account } = useStore();
  if (!visitor && !account) return <VisitorChoice />;
  return <>{children}</>;
}

const TAB_PATH: Record<TabId, string> = { home: '/', favorites: '/favoris', cart: '/panier', orders: '/commandes', profile: '/profil' };
const tabOf = (path: string) => (Object.entries(TAB_PATH).find(([, p]) => p === path)?.[0] as TabId | undefined) ?? null;

/**
 * Téléphone (< 1024 px) : l'application à l'identique. Les cinq onglets sont des pages côte à
 * côte (glisser au doigt), la barre flottante suit le geste ; fiche, validation et compte
 * s'empilent par-dessus, en glissant depuis la droite, comme les écrans de l'application.
 */
function MobileShell() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isPro, cartCount } = useStore();
  const here = tabOf(location.pathname);
  const [tab, setTab] = useState<TabId>(here ?? 'home');
  if (here && here !== tab) setTab(here);
  const onTab = (t: TabId) => {
    setTab(t);
    if (location.pathname !== TAB_PATH[t]) navigate(TAB_PATH[t], { replace: !!here });
  };
  const overlay = !here;
  return (
    <>
      <Backdrop />
      <div style={overlay ? { visibility: 'hidden', pointerEvents: 'none' } : undefined} aria-hidden={overlay}>
        <Pager
          tab={tab}
          onTab={onTab}
          pro={isPro}
          badges={{ cart: cartCount, favorites: 0 }}
          pages={{ home: <MobileHome onCart={() => onTab('cart')} />, favorites: <Favorites />, cart: <Cart />, orders: <Orders />, profile: <Profile /> }}
        />
      </div>
      <AnimatePresence>
        {overlay && (
          <motion.div
            key={location.pathname.startsWith('/produit/') ? '/produit' : location.pathname}
            className="relative z-50 min-h-dvh"
            style={{ background: '#0B0E09' }}
            initial={{ x: '100%' }}
            animate={{ x: 0, transition: { type: 'spring', stiffness: 260, damping: 30 } }}
            exit={{ x: '100%', transition: { duration: 0.25, ease: [0.4, 0, 1, 1] } }}
          >
            <Routes location={location}>
              <Route path="/produit/:id" element={<MobileProductScreen />} />
              <Route path="/commander" element={<Checkout />} />
              <Route path="/commande/:reference" element={<Success />} />
              <Route path="/compte" element={<Auth />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function Screens() {
  const desktop = useDesktop();
  if (!desktop) return <MobileShell />;
  return (
    <>
      <ScrollToTop />
      <AnimatedRoutes />
    </>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="never">
      <StoreProvider>
        <ToastProvider>
          <BrowserRouter>
            <VisitorGate>
              <Screens />
            </VisitorGate>
          </BrowserRouter>
        </ToastProvider>
      </StoreProvider>
    </MotionConfig>
  );
}
