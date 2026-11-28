import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { StoreProvider, useStore } from './store/StoreContext';
import { VisitorChoice } from './pages/VisitorChoice';
import { ToastProvider } from './store/ToastContext';
import { MobileTabBar } from './components/MobileTabBar';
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
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Page><Home /></Page>} />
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

export default function App() {
  return (
    <MotionConfig reducedMotion="never">
      <StoreProvider>
        <ToastProvider>
          <BrowserRouter>
            <VisitorGate>
              <ScrollToTop />
              <AnimatedRoutes />
              <MobileTabBar />
            </VisitorGate>
          </BrowserRouter>
        </ToastProvider>
      </StoreProvider>
    </MotionConfig>
  );
}
