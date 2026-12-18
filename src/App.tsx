import { I18nProvider, useT } from './i18n';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { BrowserRouter, Navigate, NavigationType, Route, Routes, useLocation, useNavigate, useNavigationType, type Location } from 'react-router-dom';
import { animate, AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { StoreProvider, useStore } from './store/StoreContext';
import { VisitorChoice } from './pages/VisitorChoice';
import { ToastProvider } from './store/ToastContext';
import { HomeDesktop } from './pages/HomeDesktop';
import { useDesktop } from './lib/useDesktop';
import { ProductPage } from './pages/Product';
import { Cart } from './pages/Cart';
import { Checkout } from './pages/Checkout';
import { OrdersLive } from './pages/orders/OrdersLive';
import { OrdersHistory } from './pages/orders/OrdersHistory';
import { BoxPage } from './pages/Box';
import { PromoPage } from './pages/Promo';
import { Favorites } from './pages/Favorites';
import { VideosPage } from './pages/Videos';
import { VideoTheatre } from './pages/VideoTheatre';
import { Profile } from './pages/Profile';
import { Auth } from './pages/Auth';
import { Success } from './pages/Success';
import { RequestPage } from './pages/RequestPage';
import { Page } from './components/stage/Page';
import { NavContext, SheetContext, setLogicalScroll, type NavMotion } from './components/stage/context';
import { CartDock } from './components/stage/CartDock';
import { cartRect, DOCK_FILL, hasTopTarget, type CartRect } from './lib/flight';
import { Curtain } from './components/stage/Curtain';
import { installPress } from './lib/press';
import { LiveSignals } from './components/LiveSignals';
import { usePageSwipe } from './lib/pageSwipe';

/** Toucher de l'application sur tout le site : bulle, enfoncement et rebond (lib/press.ts). */
function Press() {
  useEffect(() => installPress(), []);
  return null;
}

/** Pages qu'on traverse en glissant, dans l'ordre de la barre du haut (comme les onglets de l'application). */
const SWIPE = ['/', '/videos', '/favoris', '/commandes', '/profil'];

/** Pages présentées dans le rideau, au-dessus de la page où l'on était. */
const isSheet = (p: string) => p === '/panier' || p === '/demande' || p === '/commander' || p.startsWith('/commande/');
const isProduct = (p: string) => p.startsWith('/produit/');
/** Toutes les fiches produit sont une seule « page » : l'arc, le titre et la couleur s'animent d'un produit à l'autre. */
/** Commandes en cours : la page reste la même d'une commande à l'autre (seule la scène change). */
const isLiveOrders = (p: string) => p === '/commandes' || p.startsWith('/commandes/en-cours');
/** Salle de projection : on passe d'une vidéo à l'autre sans changer de page. */
const isTheatre = (p: string) => p.startsWith('/videos/');
const stageKeyOf = (p: string) => (isProduct(p) ? '/produit' : isTheatre(p) ? '/videos/lecture' : isLiveOrders(p) ? '/commandes' : p);
/** Place d'une adresse dans l'ordre du glisser : en cours et historique comptent pour « Commandes ». */
const swipeKeyOf = (p: string) => (p.startsWith('/commandes') ? '/commandes' : p);

/** Sens du rideau : en avant (la nouvelle page arrive par la droite) ou en arrière. */
function directionOf(from: string, to: string, type: NavigationType): 1 | -1 {
  if (isProduct(to) && !isProduct(from)) return 1;
  if (isProduct(from) && !isProduct(to)) return -1;
  if (isTheatre(to) && from === '/videos') return 1;
  if (isTheatre(from) && to === '/videos') return -1;
  const a = SWIPE.indexOf(swipeKeyOf(from));
  const b = SWIPE.indexOf(swipeKeyOf(to));
  if (a >= 0 && b >= 0 && a !== b) return b > a ? 1 : -1;
  return type === NavigationType.Pop ? -1 : 1;
}

const OPEN = [0.32, 0.72, 0, 1] as const;

/** Le Marché ; un ancien lien de vidéo (« /?video=… », partagé depuis un téléphone) mène à cette vidéo. */
function Home({ search }: { search: string }) {
  const video = new URLSearchParams(search).get('video');
  return video ? <Navigate to={`/videos/${encodeURIComponent(video)}`} replace /> : <Page><HomeDesktop /></Page>;
}

type RouteMemo = { key: string; stage: Location; sheetLoc: Location | null; depth: number; nav: NavMotion; prevStage: string; fromRect: CartRect | null };

/** Accueil derrière le rideau quand on arrive directement sur une page du rideau. */
const homeOf = (l: Location): Location => ({ ...l, pathname: '/', search: '', hash: '', key: 'accueil', state: null });

/** Décalage laissé par les doigts au moment où le geste passe la main au rideau (lib/pageSwipe.ts). */
let swipeHandoff = 0;

/** Suit chaque adresse : page de la scène, page du rideau, profondeur du rideau, sens du passage. */
function advance(s: RouteMemo, location: Location, navType: NavigationType, cartCount: number): RouteMemo {
  const sheet = isSheet(location.pathname);
  const wasSheet = !!s.sheetLoc;
  let { stage, sheetLoc, depth, nav, fromRect } = s;
  if (sheet) {
    depth = navType === NavigationType.Push ? (wasSheet ? depth + 1 : 1) : navType === NavigationType.Pop ? Math.max(0, depth - 1) : depth;
    // Le rideau part du panier sur lequel on a cliqué (barre du bas, ou panier du haut de la fiche).
    if (!wasSheet) fromRect = hasTopTarget() || cartCount > 0 ? cartRect() : null;
    sheetLoc = location;
  } else {
    stage = location;
    sheetLoc = null;
    depth = 0;
    fromRect = null;
  }
  if (stageKeyOf(stage.pathname) !== stageKeyOf(s.prevStage)) nav = { dir: directionOf(s.prevStage, stage.pathname, navType), fromX: swipeHandoff };
  swipeHandoff = 0;
  return { key: location.key, stage, sheetLoc, depth, nav, prevStage: stage.pathname, fromRect };
}

function AnimatedRoutes() {
  const location = useLocation();
  const navType = useNavigationType();
  const navigate = useNavigate();
  const { isPro, cartCount } = useStore();
  const { t } = useT();
  const sheet = isSheet(location.pathname);

  const [memo, setMemo] = useState<RouteMemo>(() => {
    const stage = sheet ? homeOf(location) : location;
    return { key: location.key, stage, sheetLoc: sheet ? location : null, depth: 0, nav: { dir: 1, fromX: 0 }, prevStage: stage.pathname, fromRect: null };
  });
  // Nouvelle adresse : état recalculé pendant le rendu (motif « ajuster l'état » de React).
  const m = memo.key === location.key ? memo : advance(memo, location, navType, cartCount);
  if (m !== memo) setMemo(m);
  const stage = m.stage;
  const stageKey = stageKeyOf(stage.pathname);

  const swipe = usePageSwipe(SWIPE, sheet ? '' : swipeKeyOf(location.pathname), (path, _step, fromX) => {
    swipeHandoff = fromX;
    navigate(path);
  });

  const depth = m.depth;
  const close = useCallback(() => {
    if (depth > 0) navigate(-depth);
    else navigate(stage.pathname + stage.search, { replace: true });
  }, [depth, navigate, stage.pathname, stage.search]);

  // Scène figée sous le rideau : elle garde sa position de défilement, recule (0,94) et s'arrondit.
  const inner = useRef<HTMLDivElement>(null);
  const frozen = useRef<{ y: number; key: string } | null>(null);
  const recede = useRef<{ stop: () => void } | null>(null);
  useEffect(() => setLogicalScroll(() => (frozen.current ? frozen.current.y : window.scrollY)), []);
  useLayoutEffect(() => {
    const outer = swipe.current;
    const body = inner.current;
    if (!outer || !body) return;
    if (sheet && !frozen.current) {
      const y = window.scrollY;
      frozen.current = { y, key: stageKey };
      Object.assign(outer.style, { position: 'fixed', inset: '0', overflow: 'hidden' });
      body.style.marginTop = `${-y}px`;
      recede.current?.stop();
      recede.current = animate(outer, { scale: 0.94, borderRadius: '28px' }, { duration: 0.7, ease: OPEN });
    } else if (!sheet && frozen.current) {
      const { y, key } = frozen.current;
      frozen.current = null;
      const same = key === stageKey;
      const thaw = () => {
        if (frozen.current) return; // rouvert entre-temps
        Object.assign(outer.style, { position: '', inset: '', overflow: '', transform: '', borderRadius: '' });
        body.style.marginTop = '';
        window.scrollTo({ top: same ? y : 0, behavior: 'instant' });
      };
      recede.current?.stop();
      if (same) {
        const ctl = animate(outer, { scale: 1, borderRadius: '0px' }, { duration: 0.38, ease: [0.4, 0, 0.2, 1] });
        recede.current = ctl;
        ctl.then(thaw);
      } else thaw();
    }
  }, [sheet, stageKey, swipe]);

  // Geste du pavé tactile repris par le rideau : le décalage des doigts est effacé dans la même
  // image que l'arrivée de la nouvelle page (la page qui sort l'a déjà repris à son compte).
  useLayoutEffect(() => {
    if (swipe.current) swipe.current.style.translate = '';
  }, [stageKey, swipe]);

  // Nouvelle page de la scène : on part de son haut (une fiche gère sa propre remontée douce).
  const lastStage = useRef(stage.pathname);
  useLayoutEffect(() => {
    const from = lastStage.current;
    lastStage.current = stage.pathname;
    if (from === stage.pathname || frozen.current || (isProduct(from) && isProduct(stage.pathname))) return;
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [stage.pathname]);

  // La barre du panier accompagne les achats (accueil, favoris, fiches) ; jamais sur le compte, le
  // profil ni les commandes, où elle recouvrait le contenu.
  const dockVisible = cartCount > 0 && !sheet && !['/compte', '/profil'].includes(stage.pathname) && !stage.pathname.startsWith('/commandes') && !stage.pathname.startsWith('/produit/') && !isTheatre(stage.pathname);
  const sheetLoc = m.sheetLoc;
  const fill = isPro ? DOCK_FILL.pro : DOCK_FILL.retail;

  return (
    <>
      <div ref={swipe} data-stage className="origin-center">
        <div ref={inner}>
          <NavContext.Provider value={m.nav}>
            <AnimatePresence initial={false}>
              <Routes location={stage} key={stageKey}>
                <Route path="/" element={<Home search={stage.search} />} />
                <Route path="/produit/:id" element={<ProductPage />} />
                <Route path="/promo/:id" element={<Page><PromoPage /></Page>} />
                <Route path="/box/:id" element={<Page><BoxPage /></Page>} />
                <Route path="/videos" element={<Page><VideosPage /></Page>} />
                <Route path="/videos/:id" element={<Page><VideoTheatre /></Page>} />
                <Route path="/favoris" element={<Page><Favorites /></Page>} />
                <Route path="/commandes" element={<Page><OrdersLive /></Page>} />
                <Route path="/commandes/en-cours/:id?" element={<Page><OrdersLive /></Page>} />
                <Route path="/commandes/historique" element={<Page><OrdersHistory /></Page>} />
                <Route path="/profil" element={<Page><Profile /></Page>} />
                <Route path="/compte" element={<Page><Auth /></Page>} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </AnimatePresence>
          </NavContext.Provider>
        </div>
      </div>

      <CartDock visible={dockVisible} onOpen={() => navigate(isPro ? '/demande' : '/panier')} />

      <AnimatePresence>
        {sheet && sheetLoc && (
          <Curtain
            key="rideau"
            fill={fill}
            startRect={m.fromRect}
            closeToCart={cartCount > 0 || hasTopTarget()}
            onClose={close}
            scrollKey={sheetLoc.pathname}
            label={isPro ? t.misc.app.myRequest : t.misc.app.myCart}
          >
            <SheetContext.Provider value={{ inSheet: true, close }}>
              <SheetRoutes location={sheetLoc} />
            </SheetContext.Provider>
          </Curtain>
        )}
      </AnimatePresence>
    </>
  );
}

/** Pages du rideau : d'une étape à l'autre (panier → commande → suivi), glissement court vers la gauche. */
function SheetRoutes({ location }: { location: Location }) {
  // Pendant la fermeture, le rideau garde sa dernière page (l'adresse a déjà changé).
  const [last, setLast] = useState(location);
  if (isSheet(location.pathname) && location.key !== last.key) setLast(location);
  const shown = isSheet(location.pathname) ? location : last;
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={shown.pathname}
        initial={{ opacity: 0, x: 56 }}
        animate={{ opacity: 1, x: 0, transition: { duration: 0.34, ease: [0.22, 1, 0.36, 1] } }}
        exit={{ opacity: 0, x: -56, transition: { duration: 0.18 } }}
      >
        <Routes location={shown}>
          <Route path="/panier" element={<Cart />} />
          <Route path="/demande" element={<RequestPage />} />
          <Route path="/commander" element={<Checkout />} />
          <Route path="/commande/:reference" element={<Success />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}

/** Le site entier suit la langue choisie (store : compte ou visiteur). */
function Translated({ children }: { children: React.ReactNode }) {
  const { lang } = useStore();
  return <I18nProvider lang={lang}>{children}</I18nProvider>;
}

/** Première visite : le visiteur dit qui il est. Le choix est mémorisé, modifiable dans le Profil. */
function VisitorGate({ children }: { children: React.ReactNode }) {
  const { visitor, account } = useStore();
  if (!visitor && !account) return <VisitorChoice />;
  return <>{children}</>;
}

/** Ouvre l'application à la même adresse (middleware.js) : le cookie la demande, la page se recharge. */
function openApp(e: React.MouseEvent) {
  e.preventDefault();
  document.cookie = 'tropicaura_vue=app; path=/; max-age=31536000; samesite=lax';
  window.location.assign('/');
}

/** Fenêtre réduite sous 1024 px après l'ouverture : le site propose l'application web. */
function PhoneFallback() {
  const { t } = useT();
  return (
    <main className="grid min-h-dvh place-items-center px-6 text-center">
      <div>
        <p className="font-label text-[28px] font-black tracking-[0.1em]">TROPICAURA</p>
        <p className="mt-3 text-[15px] text-fg-dim">{t.misc.app.phoneLead}</p>
        <a href="/" onClick={openApp} className="mt-6 inline-flex h-12 items-center rounded-full bg-leaf px-6 text-[15px] font-extrabold text-on-leaf">{t.misc.app.openApp}</a>
      </div>
    </main>
  );
}

function Screens() {
  const desktop = useDesktop();
  if (!desktop) return <PhoneFallback />;
  return (
    <>
      <AnimatedRoutes />
    </>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="never">
      <Press />
      <StoreProvider>
        <Translated>
        <ToastProvider>
          <BrowserRouter>
            <LiveSignals />
            <VisitorGate>
              <Screens />
            </VisitorGate>
          </BrowserRouter>
        </ToastProvider>
        </Translated>
      </StoreProvider>
    </MotionConfig>
  );
}
