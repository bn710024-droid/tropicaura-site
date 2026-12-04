import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { StoreProvider, useStore } from './store/StoreContext';
import { VisitorChoice } from './pages/VisitorChoice';
import { ToastProvider } from './store/ToastContext';
import { HomeDesktop } from './pages/HomeDesktop';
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
import { RequestPage } from './pages/RequestPage';
import { pageVariants } from './lib/motion';
import { installPress } from './lib/press';
import { usePageSwipe } from './lib/pageSwipe';

/** Remonte en haut à chaque navigation, sauf vers une fiche produit qui gère sa propre
 * remontée douce au choix d'un format (évite un double saut). */
/** Toucher de l'application sur tout le site : bulle, enfoncement et rebond (lib/press.ts). */
function Press() {
  useEffect(() => installPress(), []);
  return null;
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

/** Fondu + léger glissement entre les écrans. Animations toujours actives (voir index.css). */
/** Pages qu'on traverse en glissant, dans l'ordre de la barre du haut (comme les onglets de l'application). */
const SWIPE_RETAIL = ['/', '/favoris', '/panier', '/commandes', '/profil'];
const SWIPE_PRO = ['/', '/favoris', '/demande', '/commandes', '/profil'];

function AnimatedRoutes() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isPro } = useStore();
  const swipe = usePageSwipe(isPro ? SWIPE_PRO : SWIPE_RETAIL, location.pathname, (path) => navigate(path));
  return (
    <div ref={swipe}>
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
        <Route path="/demande" element={<Page><RequestPage /></Page>} />
        <Route path="/profil" element={<Page><Profile /></Page>} />
        <Route path="/compte" element={<Page><Auth /></Page>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
    </div>
  );
}

function Page({ children }: { children: React.ReactNode }) {
  return (
    <motion.div data-page variants={pageVariants} initial="initial" animate="animate" exit="exit">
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

const APP_URL = 'https://tropicaura-app.vercel.app/';

/** Fenêtre réduite sous 1024 px après l'ouverture : le site renvoie vers l'application web. */
function PhoneFallback() {
  return (
    <main className="grid min-h-dvh place-items-center px-6 text-center">
      <div>
        <p className="font-label text-[28px] font-black tracking-[0.1em]">TROPICAURA</p>
        <p className="mt-3 text-[15px] text-fg-dim">Sur téléphone, TROPICAURA s’ouvre dans son application.</p>
        <a href={APP_URL} className="mt-6 inline-flex h-12 items-center rounded-full bg-leaf px-6 text-[15px] font-extrabold text-on-leaf">Ouvrir l’application</a>
      </div>
    </main>
  );
}

function Screens() {
  const desktop = useDesktop();
  if (!desktop) return <PhoneFallback />;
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
      <Press />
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
