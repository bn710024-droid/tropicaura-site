import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useSpring } from 'framer-motion';
import { ChevronLeft, ChevronRight, Play, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Header } from '../components/Header';
import { ArcStage } from '../components/desktop/ArcStage';
import { SplitTitle } from '../components/desktop/SplitTitle';
import { BuyCard } from '../components/desktop/BuyCard';
import { SeasonCalendar } from '../components/SeasonCalendar';
import { useStore } from '../store/StoreContext';
import { money } from '../lib/format';
import { tintGradient, tintInk } from '../lib/tint';
import type { Product } from '../lib/types';

// Grain léger (bruit à 3 % d'opacité) par-dessus le dégradé.
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")`;

function Leaves() {
  // Feuilles du décor qui suivent la souris en parallaxe (12 px au plus).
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
    <motion.div aria-hidden className="pointer-events-none absolute inset-0" style={{ x: sx, y: sy }}>
      <img src="/decor/leaf-blur.webp" alt="" className="absolute left-[46%] top-[10%] w-[90px] rotate-[-24deg] opacity-50" />
      <img src="/decor/leaf.webp" alt="" className="absolute right-[6%] top-[14%] w-[70px] rotate-[38deg] opacity-80" />
      <img src="/decor/leaf-soft.webp" alt="" className="absolute bottom-[18%] left-[50%] w-[56px] rotate-[140deg] opacity-60" />
    </motion.div>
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
      <div className="grid grid-cols-3 gap-4">
        {media.map((item, i) => (
          <button key={i} type="button" onClick={() => setOpen(i)} className="group relative aspect-[4/3] overflow-hidden rounded-[22px] bg-black/30" aria-label={`${item.kind === 'video' ? 'Vidéo' : 'Photo'}${item.caption ? ` : ${item.caption}` : ''}, ouvrir en grand`}>
            {item.kind === 'video' ? (
              <video src={item.url} muted preload="metadata" className="h-full w-full object-cover" />
            ) : (
              <img src={item.url} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
            )}
            {item.kind === 'video' && <span className="absolute inset-0 grid place-items-center"><span className="grid h-16 w-16 place-items-center rounded-full bg-white/85 text-black"><Play size={26} /></span></span>}
            {item.caption && <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3 text-left text-[13.5px] font-bold">{item.caption}</span>}
          </button>
        ))}
      </div>
      <AnimatePresence>
        {m && (
          <motion.div className="fixed inset-0 z-[90] grid place-items-center bg-black/90 p-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="dialog" aria-modal="true">
            <button type="button" onClick={() => setOpen(null)} aria-label="Fermer" className="absolute right-6 top-6 grid h-12 w-12 place-items-center rounded-full bg-white/15"><X size={22} /></button>
            {m.kind === 'video' ? <video src={m.url} controls autoPlay className="max-h-full max-w-full rounded-2xl" /> : <img src={m.url} alt={m.caption} className="max-h-full max-w-full rounded-2xl object-contain" />}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/** Fiche produit, ordinateur (≥ 1024 px). Voir la spécification 4.3. */
export function ProductDesktop({ productId }: { productId: string }) {
  const { catalog, isPro } = useStore();
  const navigate = useNavigate();
  const product = catalog.byId[productId];
  const ring = useMemo(() => {
    const same = product ? catalog.products.filter((p) => p.category === product.category) : [];
    return same.length > 1 ? same : catalog.products;
  }, [catalog, product]);
  const idx = Math.max(0, ring.findIndex((p) => p.id === productId));
  const [dir, setDir] = useState<1 | -1>(1);
  const [formatId, setFormatId] = useState<string | null>(null);
  const last = useRef(0);
  useEffect(() => setFormatId(null), [productId]);

  if (!product) return null;
  const formats = product.formats ?? [];
  const format = formats.find((f) => f.id === formatId) ?? (product.packed ? (formats[0] ?? null) : null);
  const image = format?.preview || format?.image || product.image;
  const prev = ring.length > 1 ? ring[(idx - 1 + ring.length) % ring.length] : null;
  const next = ring.length > 1 ? ring[(idx + 1) % ring.length] : null;
  const go = (d: 1 | -1) => {
    if (ring.length < 2) return;
    const now = Date.now();
    if (now - last.current < 450) return;
    last.current = now;
    setDir(d);
    navigate(`/produit/${ring[(idx + d + ring.length) % ring.length].id}`, { replace: true });
  };
  const kicker = [product.variety, product.origin].filter(Boolean).join(' · ');
  const pro = product.pro;

  return (
    <div className="relative min-h-dvh overflow-x-clip text-white">
      {/* Dégradé de la teinte (OKLCH, 4 arrêts), qui glisse vers la nouvelle teinte en 700 ms. */}
      {/* z-index 0 (pas négatif) : le fond du body ne le recouvre pas. */}
      <div aria-hidden className="pointer-events-none fixed inset-0 z-0">
        <AnimatePresence initial={false}>
          <motion.div key={product.tint} className="absolute inset-0" style={{ backgroundImage: tintGradient(product.tint) }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.7, ease: 'easeInOut' }} />
        </AnimatePresence>
        <div className="absolute inset-0 opacity-[0.03] mix-blend-overlay" style={{ backgroundImage: GRAIN }} />
      </div>

      <Header />

      <section className="relative z-10 mx-auto grid h-[calc(100dvh-76px)] min-h-[640px] max-w-[1440px] grid-cols-[55%_45%] px-8">
        <Leaves />
        <div className="relative">
          <ArcStage product={product} image={image} prev={prev} next={next} dir={dir} onStep={go} />
        </div>
        <div className="relative flex flex-col justify-center gap-7 py-10 pr-6">
          <SplitTitle id={product.id} kicker={kicker} name={product.name} ink={tintInk(product.tint)} />
          <BuyCard product={product} format={format} formats={formats} onFormat={setFormatId} />
        </div>

        {/* Vignettes rondes du même rayon, avec flèches ; l'active est entourée de sa teinte. */}
        <nav aria-label="Produits du même rayon" className="absolute inset-x-8 bottom-6 flex items-center justify-center gap-4">
          <button type="button" onClick={() => go(-1)} aria-label="Produit précédent" className="grid h-11 w-11 place-items-center rounded-full bg-white/15 backdrop-blur transition hover:bg-white/25"><ChevronLeft size={20} /></button>
          <div className="no-scrollbar flex max-w-[70%] gap-3 overflow-x-auto px-1 py-1">
            {ring.map((p, k) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setDir(k >= idx ? 1 : -1);
                  navigate(`/produit/${p.id}`, { replace: true });
                }}
                aria-current={p.id === product.id ? 'true' : undefined}
                aria-label={p.name}
                className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-black/25 transition hover:-translate-y-0.5"
                style={p.id === product.id ? { boxShadow: `0 0 0 3px ${p.tint}, 0 0 0 5px rgba(255,255,255,0.7)` } : undefined}
              >
                <img src={p.image} alt="" className="h-10 w-10 object-contain" />
              </button>
            ))}
          </div>
          <button type="button" onClick={() => go(1)} aria-label="Produit suivant" className="grid h-11 w-11 place-items-center rounded-full bg-white/15 backdrop-blur transition hover:bg-white/25"><ChevronRight size={20} /></button>
        </nav>
      </section>

      {/* En descendant : particulier (description, emballages, saison) ou pro (puces, logistique, galerie). */}
      <section className="relative z-10 mx-auto max-w-[1280px] px-8 pb-24 pt-10">
        <div className="grid grid-cols-[1.2fr_1fr] gap-10">
          <div>
            <h2 className="font-display text-[30px]">À propos</h2>
            <p className="mt-3 max-w-[62ch] text-[17px] leading-[1.65] text-white/85">{format?.description || product.description}</p>
            {isPro && pro && (
              <div className="mt-8 space-y-6">
                {(pro.varieties.length > 0 || pro.calibres.length > 0) && (
                  <div className="flex flex-wrap gap-2">
                    {pro.varieties.map((v) => <span key={v} className="rounded-full border border-white/25 px-4 py-1.5 text-[14px] font-bold">{v}</span>)}
                    {pro.calibres.map((c) => <span key={c} className="rounded-full bg-white/12 px-4 py-1.5 text-[14px] font-bold">Calibre {c}</span>)}
                  </div>
                )}
                {pro.packaging && <p className="text-[16px]"><span className="text-white/60">Conditionnement export · </span>{pro.packaging}</p>}
                {pro.quality && <p className="text-[16px]"><span className="text-white/60">Qualité · </span>{pro.quality}</p>}
              </div>
            )}
          </div>
          <div className="space-y-6">
            {!isPro && <div className="rounded-[24px] bg-black/25 p-5 backdrop-blur"><SeasonCalendar season={product.season} tint={product.tint} /></div>}
            {isPro && pro && (
              <div className="rounded-[24px] bg-black/25 p-6 backdrop-blur">
                <h3 className="font-display text-[22px]">Logistique</h3>
                <dl className="mt-3 space-y-2 text-[15px]">
                  {[['Port de départ', pro.logistics.port], ['Aéroport de départ', pro.logistics.airport], ['Station de conditionnement', pro.logistics.station]].filter(([, v]) => v).map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-4"><dt className="text-white/60">{k}</dt><dd className="text-right font-bold">{v}</dd></div>
                  ))}
                </dl>
                {pro.terms && <><h3 className="mt-6 font-display text-[22px]">Conditions de paiement</h3><p className="mt-2 text-[15px] leading-[1.6] text-white/85">{pro.terms}</p></>}
              </div>
            )}
          </div>
        </div>

        {!isPro && formats.length > 0 && (
          <div className="mt-14">
            <h2 className="font-display text-[30px]">Emballages</h2>
            <div className="mt-5 grid grid-cols-3 gap-5">
              {formats.map((f) => (
                <button key={f.id} type="button" onClick={() => { setFormatId(f.id); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className={`rounded-[26px] border p-6 text-left backdrop-blur transition hover:-translate-y-1.5 ${f.id === format?.id ? 'border-white/70 bg-white/15' : 'border-white/15 bg-black/25 hover:border-white/40'}`}>
                  <img src={f.preview || f.image || product.image} alt="" loading="lazy" className="mx-auto h-40 w-40 object-contain" />
                  <p className="mt-4 font-display text-[22px]">{f.label}</p>
                  {f.description && <p className="mt-1 text-[14px] text-white/75">{f.description}</p>}
                  <p className="mt-3 text-[18px] font-extrabold">{f.price === null ? 'Prix à confirmer' : money(f.price, f.currency ?? product.currency)}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {isPro && pro && pro.media.length > 0 && (
          <div className="mt-14">
            <h2 className="font-display text-[30px]">Galerie</h2>
            <div className="mt-5"><Gallery media={pro.media} /></div>
          </div>
        )}
      </section>
    </div>
  );
}
