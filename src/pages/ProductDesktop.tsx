import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useAnimation, useMotionValue, useSpring } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { IoBagHandleOutline, IoChevronBack, IoChevronForward, IoDocumentTextOutline, IoHeart, IoHeartOutline } from 'react-icons/io5';
import { setTopCartTarget } from '../lib/flight';
import { readLogicalScroll } from '../components/stage/context';
import { Totals } from '../components/stage/Rolling';
import { useShownCart } from '../components/stage/useShownCart';
import { SplitTitle } from '../components/desktop/SplitTitle';
import { BoundedImage } from '../components/desktop/BoundedImage';
import { MediaGallery } from '../components/desktop/MediaGallery';
import { BuyCard } from '../components/desktop/BuyCard';
import { SeasonCalendar } from '../components/SeasonCalendar';
import { useStore } from '../store/StoreContext';
import { useToast } from '../store/ToastContext';
import { boxAmount } from '../lib/box';
import { pageTheme } from '../lib/tint';
import type { Product } from '../lib/types';

/**
 * Fiche produit, ordinateur (≥ 1024 px). Mise en page fixe :
 *  - barre de fiche de 72 px, transparente et fixe (retour, TROPICAURA, cœur, panier), pas de
 *    barre globale ni de recherche ;
 *  - premier écran = 100 vh, sans défilement interne : grille de 12 colonnes (1440 px max,
 *    marges de 48 px) — scène en colonnes 1 à 7, titre et carte d'achat en colonnes 8 à 12,
 *    vignettes en bas de la scène ;
 *  - fond : dégradé de la teinte sur toute la hauteur de la page, qui s'assombrit vers le bas ;
 *  - transition entre produits séquencée, sans aucun chevauchement (voir `go`).
 */

const EASE = [0.22, 1, 0.36, 1] as const;
const BAR = 72;
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")`;

function useSize<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    setSize({ w: el.clientWidth, h: el.clientHeight });
    return () => ro.disconnect();
  }, []);
  return [ref, size] as const;
}

/** Feuilles du décor : dans la scène seulement, sous le produit, hors des vignettes ; parallaxe 12 px. */
function Leaves() {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 60, damping: 18 });
  const sy = useSpring(y, { stiffness: 60, damping: 18 });
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      x.set(((e.clientX / window.innerWidth) * 2 - 1) * 12);
      y.set(((e.clientY / window.innerHeight) * 2 - 1) * 12);
    };
    window.addEventListener('mousemove', onMove);
    return () => window.removeEventListener('mousemove', onMove);
  }, [x, y]);
  return (
    <motion.div aria-hidden className="pointer-events-none absolute inset-0 z-0" style={{ x: sx, y: sy }}>
      <img src="/decor/leaf-blur.webp" alt="" className="absolute left-[3%] top-[40%] w-[96px] rotate-[-24deg] opacity-45" />
      <img src="/decor/leaf-soft.webp" alt="" className="absolute left-[1%] top-[60%] w-[64px] rotate-[140deg] opacity-55" />
      <img src="/decor/leaf.webp" alt="" className="absolute right-[6%] top-[50%] w-[54px] rotate-[38deg] opacity-70" />
    </motion.div>
  );
}

/**
 * Panier du haut de la fiche : en haut de page, la barre du bas recouvrirait les vignettes ; le
 * panier se range ici, à côté du cœur (sac, compteur, total qui défile). C'est lui qui reçoit les
 * produits qui volent et d'où part le rideau. Dès qu'on descend, la barre du bas reprend.
 */
function TopCart({ top }: { top: boolean }) {
  const navigate = useNavigate();
  const { shown, bag, isPro, label } = useShownCart();
  const ref = useRef<HTMLButtonElement>(null);
  // Toujours là en haut de la fiche (même vide) : le premier produit ajouté sait où tomber.
  useEffect(() => {
    setTopCartTarget(top ? ref.current : null);
    return () => setTopCartTarget(null);
  }, [top]);
  const Icon = isPro ? IoDocumentTextOutline : IoBagHandleOutline;
  const full = shown.count > 0;
  return (
    <button
      ref={ref}
      type="button"
      tabIndex={top ? 0 : -1}
      onClick={() => navigate(isPro ? '/demande' : '/panier')}
      aria-label={full ? `${label}, ${shown.count} article${shown.count > 1 ? 's' : ''}` : label}
      title={label}
      className="flex h-11 min-w-11 items-center justify-center rounded-full border transition-[padding] duration-300"
      style={{ borderColor: 'color-mix(in oklch, currentColor 22%, transparent)', background: 'color-mix(in oklch, currentColor 8%, transparent)', paddingLeft: full ? 6 : 0, paddingRight: full ? 16 : 0 }}
    >
      <span ref={bag} data-cart-icon className="relative grid h-8 w-8 place-items-center">
        <Icon size={20} />
        {full && <span className="absolute -right-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-leaf px-1 text-[10px] font-extrabold text-on-leaf">{shown.count}</span>}
      </span>
      <AnimatePresence initial={false}>
        {full && (
          <motion.span
            key="total"
            className="overflow-hidden whitespace-nowrap text-[15px] font-extrabold"
            initial={{ opacity: 0, width: 0, marginLeft: 0 }}
            animate={{ opacity: 1, width: 'auto', marginLeft: 8, transition: { type: 'spring', stiffness: 380, damping: 32 } }}
            exit={{ opacity: 0, width: 0, marginLeft: 0, transition: { duration: 0.18 } }}
          >
            <Totals totals={shown.totals} count={shown.count} />
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}

/**
 * Boutons de la fiche (retour, favori, panier) : sans bande, posés sur la scène, et
 * seulement en haut de la page. Dès qu'on descend, ils s'effacent (fondu 200 ms) et ne
 * captent plus le clic : rien ne passe par-dessus les panneaux.
 */
function ProductBar({ ink, fav, onFav, readOnly }: { ink: string; fav: boolean; onFav: () => void; readOnly: boolean }) {
  const navigate = useNavigate();
  const [top, setTop] = useState(true);
  useEffect(() => {
    // Défilement « logique » : sous le rideau, la page est figée (son défilement vaut alors 0).
    const on = () => setTop(readLogicalScroll() <= 24);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  const back = () => {
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0;
    if (idx > 0) navigate(-1);
    else navigate('/');
  };
  const button = 'relative grid h-11 w-11 place-items-center rounded-full border transition-colors';
  const glass = { borderColor: 'color-mix(in oklch, currentColor 22%, transparent)', background: 'color-mix(in oklch, currentColor 8%, transparent)' };
  return (
    <header
      aria-hidden={!top}
      className="pointer-events-none fixed inset-x-0 top-0 z-40 transition-opacity duration-200"
      style={{ height: BAR, color: ink, opacity: top ? 1 : 0 }}
    >
      <div className="mx-auto grid h-full max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center px-12">
        <div className={top ? 'pointer-events-auto' : ''}>
          <button type="button" tabIndex={top ? 0 : -1} onClick={back} aria-label="Retour" title="Retour" className={button} style={glass}><IoChevronBack size={21} /></button>
        </div>
        <div />
        <div className={`flex justify-end gap-2.5 ${top ? 'pointer-events-auto' : ''}`}>
          {!readOnly && <>
          <button type="button" tabIndex={top ? 0 : -1} data-press="heart" onClick={onFav} aria-pressed={fav} aria-label={fav ? 'Retirer des favoris' : 'Ajouter aux favoris'} title="Favoris" className={button} style={glass}>
            {fav ? <IoHeart size={20} color="#FF5D62" /> : <IoHeartOutline size={20} />}
          </button>
          <TopCart top={top} />
          </>}
        </div>
      </div>
    </header>
  );
}

function Panel({ title, children, className = '' }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`rounded-[28px] border border-white/12 bg-black/30 p-8 text-white backdrop-blur-xl ${className}`}>
      <h2 className="font-display text-[30px] leading-tight">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

/**
 * Voisin de l'arc : flou et à moitié transparent ; au survol il devient net, s'entoure d'un halo
 * de sa teinte et fait un petit saut (ressort 500 / 15, puis retour 300 / 20). Il apparaît après
 * le produit principal (650 ms), une seule fois.
 */
function Neighbor({ p, side, box, scene, onGo }: {
  p: Product;
  side: 1 | -1;
  box: { left: number; top: number; width: number; height: number };
  scene: { targetArea: number; maxW: number; maxH: number };
  onGo: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  const [appeared, setAppeared] = useState(false);
  const hop = useAnimation();
  const enter = async () => {
    setHovered(true);
    await hop.start({ y: -14, scale: 1.08, transition: { type: 'spring', stiffness: 500, damping: 15 } });
    hop.start({ y: 0, scale: 1, transition: { type: 'spring', stiffness: 300, damping: 20 } });
  };
  const leave = () => {
    setHovered(false);
    hop.start({ y: 0, scale: 1, transition: { duration: 0.2 } });
  };
  return (
    <motion.button
      type="button"
      onClick={onGo}
      aria-label={`${side > 0 ? 'Produit suivant' : 'Produit précédent'} : ${p.name}`}
      className="absolute z-[1] grid place-items-center rounded-full"
      style={box}
      initial={{ opacity: 0, filter: 'blur(2px)', boxShadow: '0 0 0px rgba(0,0,0,0)' }}
      animate={{
        opacity: hovered ? 1 : 0.5,
        filter: hovered ? 'blur(0px)' : 'blur(2px)',
        boxShadow: hovered ? `0 0 24px ${p.tint}66` : '0 0 0px rgba(0,0,0,0)',
        transition: { delay: appeared ? 0 : 0.65, duration: 0.3, ease: EASE },
      }}
      onAnimationComplete={() => setAppeared(true)}
      exit={{ opacity: 0, transition: { duration: 0.2 } }}
      onMouseEnter={enter}
      onMouseLeave={leave}
    >
      <motion.div animate={hop} initial={{ y: 0, scale: 1 }} className="h-full w-full">
        <BoundedImage src={p.image} width={box.width} height={box.height} {...scene} />
      </motion.div>
    </motion.button>
  );
}

export function ProductDesktop({ productId, boxId }: { productId: string; /** Ouverte depuis cette box : ses produits seulement, rien à acheter ici. */ boxId?: string }) {
  const { catalog, isPro, favorites, toggleFavorite } = useStore();
  const toast = useToast();
  const navigate = useNavigate();
  // Produit affiché : il change dès le début de la séquence ; l'adresse, à la fin (900 ms).
  const [shownId, setShownId] = useState(productId);
  const [dir, setDir] = useState<1 | -1>(1);
  const [formatId, setFormatId] = useState<string | null>(null);
  const busy = useRef(false);
  useEffect(() => {
    if (!busy.current && productId !== shownId) {
      setShownId(productId);
      setFormatId(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId]);

  const product = catalog.byId[shownId] ?? catalog.byId[productId];
  // Anneau : tout l'étal de l'espace, dans l'ordre du catalogue (le même partout, pour que les
  // vignettes et les voisins ne changent pas d'ensemble d'un produit à l'autre).
  const box = boxId ? catalog.byId[boxId]?.box : undefined;
  const ring = useMemo(() => (box ? box.items.map((i) => catalog.byId[i.productId]).filter((p): p is Product => !!p) : catalog.products), [box, catalog]);
  const idx = Math.max(0, ring.findIndex((p) => p.id === product?.id));
  const [stageRef, stage] = useSize<HTMLDivElement>();
  const [infoRef, info] = useSize<HTMLDivElement>();

  /**
   * Changement de produit, séquence stricte :
   *  0 ms ancien titre, ancienne carte et ancien produit sortent ; 300 ms le fond passe à la
   *  nouvelle teinte ; 380 ms le nouveau produit entre ; 450 ms le nouveau titre ; 650 ms la
   *  nouvelle carte. Navigation bloquée 900 ms, adresse changée à la fin.
   */
  const go = (target: Product | undefined, d: 1 | -1) => {
    if (!target || !product || busy.current || target.id === product.id) return;
    busy.current = true;
    setDir(d);
    setShownId(target.id);
    setFormatId(null);
    window.setTimeout(() => {
      navigate(`/produit/${target.id}${boxId ? `?box=${boxId}` : ''}`, { replace: true });
      busy.current = false;
    }, 900);
  };
  const step = (d: 1 | -1) => ring.length > 1 && go(ring[(idx + d + ring.length) % ring.length], d);
  const stepRef = useRef(step);
  stepRef.current = step;

  // Préchargement : photos de l'étal et aperçus d'emballage, pour qu'un produit entre sans attendre.
  useEffect(() => {
    for (const p of ring) {
      for (const src of [p.image, p.formats?.[0]?.preview]) if (src) new Image().src = src;
    }
  }, [ring]);

  // Clavier ← → et molette horizontale sur la scène.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (document.activeElement?.tagName ?? '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.key === 'ArrowRight') stepRef.current(1);
      if (e.key === 'ArrowLeft') stepRef.current(-1);
    };
    // Écoute sur la fenêtre, filtrée sur la scène : la scène n'existe pas encore au premier rendu
    // (catalogue en chargement), un écouteur posé dessus à ce moment n'était jamais attaché.
    const onWheel = (e: WheelEvent) => {
      if (!stageRef.current?.contains(e.target as Node)) return;
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 12) return;
      e.preventDefault();
      stepRef.current(e.deltaX > 0 ? 1 : -1);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('wheel', onWheel);
    };
  }, [stageRef]);

  if (!product) return null;
  const theme = pageTheme(product.tint);
  const formats = product.formats ?? [];
  const format = formats.find((f) => f.id === formatId) ?? (product.packed ? (formats[0] ?? null) : null);
  const inBox = box?.items.find((i) => i.productId === product.id);
  const image = (!boxId && format?.preview) || product.image;
  const fav = favorites.includes(product.id);
  const kicker = [product.variety, product.origin].filter(Boolean).join(' · ');
  const pro = product.pro;
  const hasAbout = !!(product.description || (pro && (pro.varieties.length || pro.calibres.length || pro.packaging || pro.quality)));
  const hasLogistics = !!(pro && (pro.logistics.port || pro.logistics.airport || pro.logistics.station));
  const proPanels = [hasAbout, hasLogistics, !!pro?.terms].filter(Boolean).length;

  /**
   * Scène, proportions relevées sur la maquette en 1440 × 900 et suivies par la taille de la scène :
   *  - produit posé sur le sol à 70 % de la hauteur, surface visible 120 000 px² (460 × 420 au plus) ;
   *  - quatre voisins à des places fixes (34 % / 66 % à 15 % de haut, 12 % / 88 % à 26 %), surface
   *    18 000 px² (160 × 150 au plus) ; le produit reste à 56 px sous la rangée des voisins.
   */
  const area = (stage.w * stage.h) / (1440 * 900);
  const linear = Math.sqrt(area);
  const floor = stage.h * 0.7;
  const prodW = 460 * linear;
  const prodH = Math.max(0, Math.min(420 * linear, floor - stage.h * 0.3 - 56 * linear));
  const prodBox = { left: stage.w / 2 - prodW / 2, top: floor - prodH, width: prodW, height: prodH };
  const prodScene = { targetArea: 120000 * area, maxW: prodW, maxH: prodH };
  const nW = 160 * linear;
  const nH = 150 * linear;
  const neighborScene = { targetArea: 18000 * area, maxW: nW, maxH: nH };
  const slots = [
    { k: -1, x: 0.34, y: 0.15 },
    { k: 1, x: 0.66, y: 0.15 },
    { k: -2, x: 0.12, y: 0.26 },
    { k: 2, x: 0.88, y: 0.26 },
  ] as const;

  // Vignettes : 7 au plus, centrées sur le produit affiché (aucune n'est coupée).
  const MAX_THUMBS = 7;
  const thumbs =
    ring.length <= MAX_THUMBS
      ? ring.map((p, i) => ({ p, k: i - idx }))
      : Array.from({ length: MAX_THUMBS }, (_, j) => {
          const k = j - Math.floor(MAX_THUMBS / 2);
          return { p: ring[(idx + k + ring.length * 4) % ring.length], k };
        });
  const seen = new Set([product.id]);
  const neighbors = slots
    .map(({ k, x, y }) => ({ p: ring[(idx + k + ring.length * 4) % ring.length], k, box: { left: stage.w * x - nW / 2, top: stage.h * y - nH / 2, width: nW, height: nH } }))
    .filter(({ p }) => p && !seen.has(p.id) && !!seen.add(p.id));

  return (
    <div className="relative min-h-dvh overflow-x-clip text-white">
      {/* Fond sur toute la hauteur de la page ; nouvelle teinte à 300 ms, en 600 ms. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <AnimatePresence initial={false}>
          <motion.div
            key={product.tint}
            className="absolute inset-0"
            style={{ backgroundImage: theme.background }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { delay: 0.3, duration: 0.6, ease: 'easeInOut' } }}
            exit={{ opacity: 0, transition: { delay: 0.9, duration: 0 } }}
          />
        </AnimatePresence>
        <div className="absolute inset-0 opacity-[0.03] mix-blend-overlay" style={{ backgroundImage: GRAIN }} />
      </div>

      <ProductBar
        ink={theme.ink}
        readOnly={!!boxId}
        fav={fav}
        onFav={() => {
          const on = toggleFavorite(product.id);
          toast(on ? 'Ajouté à vos favoris' : 'Retiré de vos favoris', { icon: 'heart' });
        }}
      />

      {/* Premier écran : 100 vh, sous la barre de fiche ; rien ne déborde ni ne défile. */}
      <section className="relative z-10 mx-auto grid min-h-dvh max-w-[1440px] grid-cols-12 gap-x-6 px-12 pt-8">
        <div ref={stageRef} className="relative col-span-7">
          <Leaves />
          {/* Voisins de l'arc */}
          <AnimatePresence initial={false}>
            {stage.w > 0 &&
              neighbors.map(({ p, k, box }) => (
                <Neighbor key={`${p.id}@${k}`} p={p} side={k > 0 ? 1 : -1} box={box} scene={neighborScene} onGo={() => go(p, k > 0 ? 1 : -1)} />
              ))}
          </AnimatePresence>

          {/* Produit actif : boîte fixe en bas. Le nouveau entre sans changer la boîte. */}
          {stage.w > 0 && (
            <div className="absolute z-[2]" style={prodBox}>
              {/* Ombre au sol fixe, commune à tous */}
              <div className="absolute left-1/2 bottom-[-16px] h-8 w-[60%] -translate-x-1/2 rounded-[50%] bg-black/40 blur-[12px]" />
              <AnimatePresence mode="wait" initial={false} custom={dir}>
                <motion.div
                  key={product.id}
                  className="absolute inset-0 cursor-grab active:cursor-grabbing"
                  style={{ transformOrigin: '50% 100%' }}
                  initial={{ rotate: 90 * dir, opacity: 0 }}
                  animate={{ rotate: 0, scale: 1, opacity: 1, transition: { duration: 0.65, ease: EASE } }}
                  exit={{ rotate: -90 * dir, opacity: 0, transition: { duration: 0.38, ease: [0.4, 0, 1, 1] } }}
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.3}
                  onDragEnd={(_, i) => {
                    if (Math.abs(i.offset.x) > 80 || Math.abs(i.velocity.x) > 500) step(i.offset.x < 0 ? 1 : -1);
                  }}
                >
                  {/* Emballage choisi : la photo « produit dans l'emballage » remplace le produit (fondu 300 ms). */}
                  <AnimatePresence initial={false}>
                    <motion.div
                      key={image}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="absolute inset-0"
                      data-fly-source={image}
                    >
                      <BoundedImage src={image} alt={product.name} width={prodW} height={prodH} {...prodScene} anchor="bottom" priority />
                    </motion.div>
                  </AnimatePresence>
                </motion.div>
              </AnimatePresence>
            </div>
          )}

          {/* Vignettes de l'étal, en bas de la scène, à 32 px du bas de l'écran. */}
          {ring.length > 1 && (
            <nav aria-label="Autres produits" className="absolute inset-x-0 bottom-8 z-[3] flex h-16 items-center justify-center gap-3">
              <button type="button" onClick={() => step(-1)} aria-label="Produit précédent" title="Produit précédent" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-black/25 text-white backdrop-blur transition hover:bg-black/40"><IoChevronBack size={20} /></button>
              <div className="flex gap-2.5 p-1.5">
                {thumbs.map(({ p, k }) => (
                  <motion.button
                    layout
                    transition={{ duration: 0.4, ease: EASE }}
                    key={p.id}
                    type="button"
                    onClick={() => go(p, k >= 0 ? 1 : -1)}
                    aria-current={p.id === product.id ? 'true' : undefined}
                    aria-label={p.name}
                    title={p.name}
                    className="grid h-[52px] w-[52px] shrink-0 place-items-center rounded-full bg-black/25 backdrop-blur transition hover:-translate-y-0.5"
                    style={p.id === product.id ? { boxShadow: `0 0 0 2px ${theme.accent}, 0 0 0 5px rgba(255,255,255,0.75)` } : undefined}
                  >
                    <img src={p.image} alt="" className="h-9 w-9 object-contain" />
                  </motion.button>
                ))}
              </div>
              <button type="button" onClick={() => step(1)} aria-label="Produit suivant" title="Produit suivant" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-black/25 text-white backdrop-blur transition hover:bg-black/40"><IoChevronForward size={20} /></button>
            </nav>
          )}
        </div>

        {/* Colonnes 8 à 12 : variété · origine, NOM, puis la carte d'achat 32 px dessous. */}
        {/* Jamais sous la barre fixe (retour, cœur, panier) : 72 px réservés en haut, même en 768 px de haut. */}
        <div ref={infoRef} className="relative col-span-5 flex flex-col justify-center pb-8" style={{ paddingTop: BAR - 20 }}>
          <SplitTitle id={product.id} kicker={kicker} name={product.name} ink={theme.ink} contrast={theme.contrast} width={info.w} />
          {/* Écran bas (< 860 px) : espacements resserrés pour garder le bouton d'ajout à l'écran. */}
          <div className="mt-8 [@media(max-height:860px)]:mt-5">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={product.id} initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.45, duration: 0.25 } }} exit={{ opacity: 0, transition: { duration: 0.2 } }}>
                {boxId ? (
                  <div className="rounded-[28px] border border-white/12 bg-black/30 p-7 text-white backdrop-blur-xl">
                    {inBox && (
                      <>
                        <p className="text-[15px] font-semibold text-white/70">Dans la box</p>
                        <p className="mt-1 text-[40px] font-extrabold leading-tight tabular-nums">{boxAmount(inBox)}</p>
                      </>
                    )}
                    <button type="button" onClick={() => (((window.history.state as { idx?: number } | null)?.idx ?? 0) > 0 ? navigate(-1) : navigate(`/box/${boxId}`))} className="press mt-5 h-[52px] w-full rounded-full border border-white/25 text-[16px] font-extrabold hover:bg-white/10">Revenir à la box</button>
                  </div>
                ) : (
                  <BuyCard product={product} format={format} formats={formats} onFormat={setFormatId} />
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* Sous le premier écran : cartes de verre sombre ; un bloc vide n'est pas affiché. */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={product.id} initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.45, duration: 0.3 } }} exit={{ opacity: 0, transition: { duration: 0.2 } }} className="relative z-10 mx-auto max-w-[1440px] px-12 pb-28 pt-6">
          {!isPro ? (
            <div className="grid grid-cols-2 gap-6">
              {((!boxId && format?.description) || product.description) && (
                <Panel title="À propos">
                  {!boxId && format?.description && <p className="mb-3 text-[17px] leading-[1.65] text-white">{format.description}</p>}
                  <p className="text-[17px] leading-[1.65] text-white/85">{product.description}</p>
                </Panel>
              )}
              <Panel title="Saison"><SeasonCalendar season={product.season} tint={product.tint} bare /></Panel>
            </div>
          ) : (
            <>
              <div className="grid gap-6" style={{ gridTemplateColumns: `repeat(${Math.max(2, proPanels)}, minmax(0, 1fr))` }}>
                {hasAbout && (
                  <Panel title="À propos">
                    {product.description && <p className="text-[17px] leading-[1.65] text-white/85">{product.description}</p>}
                    {pro && (pro.varieties.length > 0 || pro.calibres.length > 0) && (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {pro.varieties.map((v) => <span key={v} className="rounded-full border border-white/25 px-3.5 py-1.5 text-[15px] font-bold">{v}</span>)}
                        {pro.calibres.map((c) => <span key={c} className="rounded-full bg-white/12 px-3.5 py-1.5 text-[15px] font-bold">Calibre {c}</span>)}
                      </div>
                    )}
                    {pro?.packaging && <p className="mt-4 text-[16px]"><span className="text-white/60">Conditionnement export · </span>{pro.packaging}</p>}
                    {pro?.quality && <p className="mt-1.5 text-[16px]"><span className="text-white/60">Qualité · </span>{pro.quality}</p>}
                  </Panel>
                )}
                {pro && hasLogistics && (
                  <Panel title="Logistique">
                    <dl className="space-y-3 text-[16px]">
                      {([['Port de départ', pro.logistics.port], ['Aéroport de départ', pro.logistics.airport], ['Station de conditionnement', pro.logistics.station]] as const).filter(([, v]) => v).map(([k, v]) => (
                        <div key={k} className="flex justify-between gap-4"><dt className="text-white/60">{k}</dt><dd className="text-right font-bold">{v}</dd></div>
                      ))}
                    </dl>
                  </Panel>
                )}
                {pro?.terms && (
                  <Panel title="Conditions de paiement"><p className="text-[16px] leading-[1.6] text-white/85">{pro.terms}</p></Panel>
                )}
              </div>
              {pro && pro.media.length > 0 && (
                <Panel title="Galerie" className="mt-6"><MediaGallery media={pro.media} /></Panel>
              )}
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
