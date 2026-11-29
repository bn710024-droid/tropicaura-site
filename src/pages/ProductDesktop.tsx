import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useSpring } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { IoBagHandleOutline, IoChevronBack, IoChevronForward, IoClose, IoDocumentTextOutline, IoHeart, IoHeartOutline, IoPlay } from 'react-icons/io5';
import { SplitTitle } from '../components/desktop/SplitTitle';
import { BuyCard } from '../components/desktop/BuyCard';
import { SeasonCalendar } from '../components/SeasonCalendar';
import { useStore } from '../store/StoreContext';
import { useToast } from '../store/ToastContext';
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
const THUMBS = 32 + 64 + 24; // marge basse + rangée de vignettes + respiration au-dessus
const NEIGHBOR = 140;
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")`;
const rad = (d: number) => (d * Math.PI) / 180;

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
    <motion.div aria-hidden className="pointer-events-none absolute inset-0 z-0" style={{ x: sx, y: sy, bottom: THUMBS }}>
      <img src="/decor/leaf-blur.webp" alt="" className="absolute left-[3%] top-[10%] w-[96px] rotate-[-24deg] opacity-45" />
      <img src="/decor/leaf-soft.webp" alt="" className="absolute left-[1%] top-[52%] w-[64px] rotate-[140deg] opacity-55" />
      <img src="/decor/leaf.webp" alt="" className="absolute right-[6%] top-[58%] w-[54px] rotate-[38deg] opacity-70" />
    </motion.div>
  );
}

/** Barre de fiche : transparente en haut de page, en verre sombre une fois la page défilée. */
function ProductBar({ ink, fav, onFav }: { ink: string; fav: boolean; onFav: () => void }) {
  const navigate = useNavigate();
  const { cartCount, isPro } = useStore();
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  const color = scrolled ? '#ffffff' : ink;
  const back = () => {
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0;
    if (idx > 0) navigate(-1);
    else navigate('/');
  };
  const button = 'relative grid h-11 w-11 place-items-center rounded-full border transition-colors';
  const glass = { borderColor: scrolled ? 'rgba(255,255,255,0.16)' : 'color-mix(in oklch, currentColor 22%, transparent)', background: scrolled ? 'rgba(255,255,255,0.08)' : 'color-mix(in oklch, currentColor 8%, transparent)' };
  return (
    <header className="fixed inset-x-0 top-0 z-40 transition-[background-color,backdrop-filter] duration-300" style={{ height: BAR, color, backgroundColor: scrolled ? 'rgba(10,12,8,0.55)' : 'transparent', backdropFilter: scrolled ? 'blur(18px)' : 'none' }}>
      <div className="mx-auto grid h-full max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center px-12">
        <div>
          <button type="button" onClick={back} aria-label="Retour" title="Retour" className={button} style={glass}><IoChevronBack size={21} /></button>
        </div>
        <button type="button" onClick={() => navigate('/')} className="font-label text-[22px] font-black tracking-[0.12em]" aria-label="TROPICAURA, Marché">TROPICAURA</button>
        <div className="flex justify-end gap-2.5">
          <button type="button" onClick={onFav} aria-pressed={fav} aria-label={fav ? 'Retirer des favoris' : 'Ajouter aux favoris'} title="Favoris" className={button} style={glass}>
            {fav ? <IoHeart size={20} color="#FF5D62" /> : <IoHeartOutline size={20} />}
          </button>
          <button type="button" onClick={() => navigate(isPro ? '/commandes' : '/panier')} aria-label={isPro ? 'Mes demandes' : 'Mon panier'} title={isPro ? 'Mes demandes' : 'Mon panier'} className={button} style={glass}>
            {isPro ? <IoDocumentTextOutline size={20} /> : <IoBagHandleOutline size={20} />}
            {cartCount > 0 && <span className="absolute -right-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-leaf px-1 text-[10px] font-extrabold text-on-leaf">{cartCount}</span>}
          </button>
        </div>
      </div>
    </header>
  );
}

function Gallery({ media }: { media: NonNullable<Product['pro']>['media'] }) {
  const [open, setOpen] = useState<number | null>(null);
  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);
  const m = open === null ? null : media[open];
  return (
    <>
      <div className="grid grid-cols-3 gap-5">
        {media.map((item, i) => (
          <button key={i} type="button" onClick={() => setOpen(i)} className="group relative aspect-[4/3] overflow-hidden rounded-[22px] bg-black/30" aria-label={`${item.kind === 'video' ? 'Vidéo' : 'Photo'}${item.caption ? ` : ${item.caption}` : ''}, ouvrir en grand`}>
            {item.kind === 'video' ? <video src={item.url} muted preload="metadata" className="h-full w-full object-cover" /> : <img src={item.url} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />}
            {item.kind === 'video' && <span className="absolute inset-0 grid place-items-center"><span className="grid h-16 w-16 place-items-center rounded-full bg-white/85 text-black"><IoPlay size={26} /></span></span>}
            {item.caption && <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4 text-left text-[15px] font-bold">{item.caption}</span>}
          </button>
        ))}
      </div>
      <AnimatePresence>
        {m && (
          <motion.div className="fixed inset-0 z-[90] grid place-items-center bg-black/90 p-10" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="dialog" aria-modal="true" aria-label={m.caption || 'Média'}>
            <button type="button" onClick={() => setOpen(null)} aria-label="Fermer" className="absolute right-8 top-8 grid h-12 w-12 place-items-center rounded-full bg-white/15"><IoClose size={22} /></button>
            {m.kind === 'video' ? <video src={m.url} controls autoPlay className="max-h-full max-w-full rounded-2xl" /> : <img src={m.url} alt={m.caption} className="max-h-full max-w-full rounded-2xl object-contain" />}
          </motion.div>
        )}
      </AnimatePresence>
    </>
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

export function ProductDesktop({ productId }: { productId: string }) {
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
  const ring = catalog.products;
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
      navigate(`/produit/${target.id}`, { replace: true });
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
    const el = stageRef.current;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 12) return;
      e.preventDefault();
      stepRef.current(e.deltaX > 0 ? 1 : -1);
    };
    window.addEventListener('keydown', onKey);
    el?.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      window.removeEventListener('keydown', onKey);
      el?.removeEventListener('wheel', onWheel);
    };
  }, [stageRef]);

  if (!product) return null;
  const theme = pageTheme(product.tint);
  const formats = product.formats ?? [];
  const format = formats.find((f) => f.id === formatId) ?? (product.packed ? (formats[0] ?? null) : null);
  const image = format?.preview || product.image;
  const fav = favorites.includes(product.id);
  const kicker = [product.variety, product.origin].filter(Boolean).join(' · ');
  const pro = product.pro;
  const hasAbout = !!(product.description || (pro && (pro.varieties.length || pro.calibres.length || pro.packaging || pro.quality)));
  const hasLogistics = !!(pro && (pro.logistics.port || pro.logistics.airport || pro.logistics.station));
  const proPanels = [hasAbout, hasLogistics, !!pro?.terms].filter(Boolean).length;

  // Scène : produit de 480 à 520 px ; voisins sur un arc autour de lui (±35° et ±60° depuis la
  // verticale), à distance fixe du produit pour ne jamais le toucher, et tout entiers sous la barre.
  const usable = Math.max(0, stage.h - THUMBS);
  const cx = stage.w / 2;
  const cy = usable / 2 + 8;
  const GAP = 16;
  const TOP = 8; // marge entre le haut de la scène et le voisin le plus haut
  const fitS = 2 * ((cy - NEIGHBOR / 2 - TOP) / Math.cos(rad(35)) - NEIGHBOR / 2 - GAP);
  const S = Math.round(Math.max(480, Math.min(520, fitS, usable - 24)));
  const R = S / 2 + NEIGHBOR / 2 + GAP;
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
  const neighbors = ([[-1, -35], [1, 35], [-2, -60], [2, 60]] as const)
    .map(([k, angle]) => ({ p: ring[(idx + k + ring.length * 4) % ring.length], k, angle }))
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
        fav={fav}
        onFav={() => {
          const on = toggleFavorite(product.id);
          toast(on ? 'Ajouté à vos favoris' : 'Retiré de vos favoris', { icon: 'heart' });
        }}
      />

      {/* Premier écran : 100 vh, sous la barre de fiche ; rien ne déborde ni ne défile. */}
      <section className="relative z-10 mx-auto grid h-dvh min-h-[700px] max-w-[1440px] grid-cols-12 gap-x-6 px-12" style={{ paddingTop: BAR }}>
        <div ref={stageRef} className="relative col-span-7 overflow-hidden">
          <Leaves />
          {/* Voisins : 140 px, opacité 0,5, flou 2 px, rognés dans la scène. */}
          <AnimatePresence initial={false}>
            {stage.w > 0 &&
              neighbors.map(({ p, k, angle }) => (
                <motion.button
                  key={`${p.id}@${k}`}
                  type="button"
                  onClick={() => go(p, k > 0 ? 1 : -1)}
                  aria-label={`${k > 0 ? 'Produit suivant' : 'Produit précédent'} : ${p.name}`}
                  className="absolute z-[1] grid place-items-center"
                  style={{ width: NEIGHBOR, height: NEIGHBOR, left: cx + R * Math.sin(rad(angle)) - NEIGHBOR / 2, top: cy - R * Math.cos(rad(angle)) - NEIGHBOR / 2, filter: 'blur(2px)' }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.5, transition: { delay: 0.38, duration: 0.4 } }}
                  exit={{ opacity: 0, transition: { duration: 0.2 } }}
                  whileHover={{ opacity: 0.8 }}
                >
                  <img src={p.image} alt="" draggable={false} className="h-full w-full object-contain" />
                </motion.button>
              ))}
          </AnimatePresence>

          {/* Produit actif : sort en tournant (0° → +90°, 380 ms), le nouveau entre (−90° → 0°, 650 ms). */}
          {stage.w > 0 && (
            <div className="absolute z-[2]" style={{ left: cx - S / 2, top: cy - S / 2, width: S, height: S }}>
              <AnimatePresence mode="wait" initial={false} custom={dir}>
                <motion.div
                  key={product.id}
                  className="absolute inset-0 cursor-grab active:cursor-grabbing"
                  style={{ transformOrigin: '50% 160%' }}
                  initial={{ rotate: -90 * dir, scale: 0.85, opacity: 0 }}
                  animate={{ rotate: 0, scale: 1, opacity: 1, transition: { duration: 0.65, ease: EASE } }}
                  exit={{ rotate: 90 * dir, opacity: 0, transition: { duration: 0.38, ease: [0.4, 0, 1, 1] } }}
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.3}
                  onDragEnd={(_, i) => {
                    if (Math.abs(i.offset.x) > 80 || Math.abs(i.velocity.x) > 500) step(i.offset.x < 0 ? 1 : -1);
                  }}
                >
                  {/* Emballage choisi : la photo « produit dans l'emballage » remplace le produit (fondu 300 ms). */}
                  <AnimatePresence initial={false}>
                    <motion.img
                      key={image}
                      src={image}
                      alt={product.name}
                      draggable={false}
                      fetchPriority="high"
                      className="absolute inset-0 h-full w-full object-contain drop-shadow-[0_40px_60px_rgba(0,0,0,0.4)]"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.3 }}
                    />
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
        <div ref={infoRef} className="relative col-span-5 flex flex-col justify-center pb-8">
          <SplitTitle id={product.id} kicker={kicker} name={product.name} ink={theme.ink} contrast={theme.contrast} width={info.w} />
          <div className="mt-8">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={product.id} initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.45, duration: 0.25 } }} exit={{ opacity: 0, transition: { duration: 0.2 } }}>
                <BuyCard product={product} format={format} formats={formats} onFormat={setFormatId} />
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
              {(format?.description || product.description) && (
                <Panel title="À propos">
                  {format?.description && <p className="mb-3 text-[17px] leading-[1.65] text-white">{format.description}</p>}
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
                <Panel title="Galerie" className="mt-6"><Gallery media={pro.media} /></Panel>
              )}
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
