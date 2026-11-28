import { useEffect, useMemo, useRef, useState } from 'react';
import { animate, motion, useMotionValue, useScroll, useTransform } from 'framer-motion';
import { useNavigate, useParams } from 'react-router-dom';
import { IoAdd, IoBagHandleOutline, IoCheckmark, IoChevronBack, IoDocumentTextOutline, IoHeart, IoHeartOutline, IoLeafOutline, IoRemove } from 'react-icons/io5';
import { ArcRing, REST_ANGLE } from '../components/ArcRing';
import { FormatPicker } from '../components/FormatPicker';
import { SeasonCalendar } from '../components/SeasonCalendar';
import { OfferPicker } from '../components/OfferPicker';
import { ProgrammeModal } from '../components/desktop/ProgrammeModal';
import { useStore } from '../store/StoreContext';
import { useToast } from '../store/ToastContext';
import { money, qtyLabel, unitTiny } from '../lib/format';
import { quantityText, resolveOffer } from '../lib/rules';
import type { Product } from '../lib/types';
import { C, Glow, PAD, PRESS, RoundButton, SETTLE } from './kit';

const STATUS: Record<string, string> = { disponible: 'Disponible', bientot: 'Bientôt', programme: 'Sur programme', hors_saison: 'Hors saison' };

function Leaf({ src, size, rotate, style, duration }: { src: string; size: number; rotate: number; style: React.CSSProperties; duration: number }) {
  return (
    <motion.img
      src={src}
      alt=""
      aria-hidden
      className="pointer-events-none absolute"
      style={{ width: size, rotate, ...style }}
      initial={{ opacity: 0, scale: 0.7 }}
      animate={{ opacity: 1, scale: 1, y: [0, -10, 0] }}
      transition={{ opacity: { duration: 0.7 }, scale: { duration: 0.7 }, y: { duration: duration / 1000, repeat: Infinity, ease: 'easeInOut' } }}
    />
  );
}

/** Fiche produit de l'application (screens/ProductScreen.tsx), au téléphone. */
export function MobileProductScreen() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { catalog, isPro, favorites, toggleFavorite, addToCart, cartCount, incoterm, setIncoterm, sendProRequest, account } = useStore();
  const ring = catalog.products;
  const n = ring.length;
  const index = Math.max(0, ring.findIndex((p) => p.id === id));
  const p: Product | undefined = ring[index];
  const progress = useMotionValue(index);
  const settling = useRef<ReturnType<typeof animate> | null>(null);
  const width = Math.min(typeof window === 'undefined' ? 390 : window.innerWidth, 1023);
  const size = Math.round(Math.min(width * 0.82, 300));
  const radius = Math.min(width / 2 - 45, (size / 2 + 6) / (1 - Math.cos(REST_ANGLE)));
  const top = 0;
  const [formatId, setFormatId] = useState<string | null>(null);
  const [offerIndex, setOfferIndex] = useState(0);
  const [proQty, setProQty] = useState(0);
  const [programme, setProgramme] = useState(false);
  const [qty, setQty] = useState(0);
  const { scrollY } = useScroll();
  const titleOpacity = useTransform(scrollY, [size - 80, size], [0, 1]);

  // Le produit affiché a changé (glisser, adresse) : l'arc se cale sur lui.
  useEffect(() => {
    if (Math.abs(progress.get() - index) < 0.001) return;
    settling.current?.stop();
    settling.current = animate(progress, index, SETTLE);
    setFormatId(null);
    setOfferIndex(0);
    setProQty(0);
  }, [index, progress]);

  const go = (target: number) => {
    const t = ((target % n) + n) % n;
    if (ring[t]) navigate(`/produit/${ring[t].id}`, { replace: true });
  };

  // Glisser sur la scène : un produit par geste, prolongé par la vitesse (comme l'application).
  const drag = useRef<{ x: number; y: number; start: number; lastX: number; lastT: number; on: boolean } | null>(null);
  const dragW = width * 0.5;
  const down = (e: React.PointerEvent) => {
    settling.current?.stop();
    drag.current = { x: e.clientX, y: e.clientY, start: progress.get(), lastX: e.clientX, lastT: e.timeStamp, on: false };
  };
  const move = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (!d.on) {
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(e.clientY - d.y)) {
        d.on = true;
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      } else return;
    }
    progress.set(d.start - dx / dragW);
    d.lastX = e.clientX;
    d.lastT = e.timeStamp;
  };
  const up = (e: React.PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d?.on) return;
    const vx = (e.clientX - d.lastX) / Math.max(16, e.timeStamp - d.lastT);
    const near = Math.round(progress.get());
    const aimed = Math.round(progress.get() - (vx * 160) / dragW);
    const target = Math.min(near + 1, Math.max(near - 1, aimed));
    settling.current = animate(progress, target, { ...SETTLE, velocity: (-vx * 1000) / dragW });
    go(target);
  };

  const formats = p?.formats ?? [];
  const format = formats.find((f) => f.id === formatId) ?? (p?.packed ? (formats[0] ?? null) : null);
  const min = format ? (format.min ?? 1) : (p?.min ?? p?.step ?? 1);
  const step = format ? (format.step ?? 1) : (p?.step ?? 1);
  const max = format ? (format.max ?? 999) : (p?.max ?? 200);
  useEffect(() => setQty(min), [p?.id, format?.id, min]);
  const imageOf = useMemo(() => (x: Product) => (x.id === p?.id && format ? format.preview || format.image || x.image : x.image), [p?.id, format]);

  if (!p) return null;
  const price = format ? format.price : p.noPrice ? null : p.price;
  const currency = format?.currency ?? p.currency;
  const total = price === null ? null : Math.round(price * qty * 100) / 100;
  const fav = favorites.includes(p.id);
  const offer = (p.wholesale ?? [])[offerIndex];
  const line = isPro && offer ? resolveOffer(offer, catalog.rules, incoterm) : null;
  const shownProQty = proQty || line?.min || 0;

  const add = () => {
    if (isPro) {
      if (!line) return;
      if (!account) return navigate('/compte');
      sendProRequest({ productId: p.id, mode: line.mode, incoterm, qty: shownProQty, qtyText: quantityText(line, shownProQty), note: '' });
      return toast(`${p.name} : demande envoyée à notre équipe`, { icon: 'check' });
    }
    if (price === null) return;
    addToCart(format ? `${p.id}:${format.id}` : p.id, qty);
    toast(`${p.name}${format ? ` · ${format.label}` : ''} ajouté au panier`, { icon: 'check', action: { label: 'Voir le panier', onPress: () => navigate('/panier') } });
  };
  const proTotal = line && !line.noPrice ? Math.round(line.price * shownProQty * 100) / 100 : null;

  return (
    <div className="relative min-h-dvh overflow-x-clip pb-[170px]">
      {/* Halo de la teinte du produit derrière la scène. */}
      <Glow color={p.tint} width={width * 1.6} height={size + 220} opacity={0.42} style={{ left: -width * 0.3, top: -40 }} />

      {/* Barre haute : retour, nom (au défilement), panier. */}
      <div className="fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-3 px-[18px]" style={{ paddingTop: 'calc(env(safe-area-inset-top) + 4px)' }}>
        <motion.span aria-hidden className="absolute inset-x-0 top-0 -bottom-[30px]" style={{ opacity: titleOpacity, background: `linear-gradient(${C.bg}, ${C.bg} 72%, rgba(11,14,9,0))` }} />
        <RoundButton label="Retour" onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/'))}><IoChevronBack size={22} /></RoundButton>
        <motion.p className="relative min-w-0 flex-1 truncate text-center font-display text-[17px]" style={{ opacity: titleOpacity, color: C.text }}>{p.name}</motion.p>
        <RoundButton label={isPro ? 'Ouvrir ma demande en cours' : 'Ouvrir le panier'} badge={cartCount} onClick={() => navigate('/panier')}>{isPro ? <IoDocumentTextOutline size={21} /> : <IoBagHandleOutline size={21} />}</RoundButton>
      </div>

      {/* Scène : l'arc, glissable au doigt ou à la souris. */}
      <div className="relative select-none overflow-hidden" style={{ height: size + 150, touchAction: 'pan-y' }} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <Leaf src="/decor/leaf-blur.webp" size={170} rotate={118} duration={5200} style={{ left: -66, top: size * 0.44 }} />
        <Leaf src="/decor/leaf-soft.webp" size={96} rotate={-42} duration={4300} style={{ right: -20, top: size * 0.36 }} />
        <Leaf src="/decor/leaf.webp" size={40} rotate={28} duration={3600} style={{ left: 34, top: size * 0.2 + 40 }} />
        <div className="absolute" style={{ left: width / 2, top: top + 52 + size / 2 }}>
          <ArcRing ring={ring} progress={progress} size={size} radius={radius} active={index} imageOf={imageOf} />
        </div>
        {n > 1 && ([-1, 1] as const).map((dir) => (
          <button key={dir} type="button" onClick={() => go(index + dir)} aria-label={`${dir < 0 ? 'Produit précédent' : 'Produit suivant'} : ${ring[(index + dir + n) % n].name}`} className="absolute h-20 w-20" style={{ left: width / 2 + dir * radius * Math.sin(REST_ANGLE) - 40, top: top + 52 + size / 2 + radius * (1 - Math.cos(REST_ANGLE)) - 40 }} />
        ))}
        <motion.button type="button" whileTap={{ scale: 0.85 }} transition={PRESS} onClick={() => { const on = toggleFavorite(p.id); if (on) toast('Ajouté à vos favoris', { icon: 'heart' }); }} aria-pressed={fav} aria-label={fav ? `Retirer ${p.name} des favoris` : `Ajouter ${p.name} aux favoris`} className="absolute right-[19px] top-[66px] grid h-12 w-12 place-items-center rounded-full border backdrop-blur" style={{ background: 'rgba(255,255,255,0.12)', borderColor: C.lineStrong }}>
          {fav ? <IoHeart size={22} color="#FF5D62" /> : <IoHeartOutline size={22} color={C.text} />}
        </motion.button>
        {n > 1 && <p className="absolute inset-x-0 bottom-2 text-center text-[12.5px] font-bold tabular-nums" style={{ color: C.textDim }}>{index + 1} / {n}</p>}
      </div>

      <div style={{ padding: `0 ${PAD + 4}px` }}>
        <motion.div key={p.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.46, ease: [0.22, 1, 0.36, 1] }}>
          <div className="flex flex-wrap gap-1.5">
            {p.bio && <span className="flex items-center gap-1 rounded-full border px-2.5 py-1 text-[12px] font-bold" style={{ borderColor: C.line, color: C.textDim }}><IoLeafOutline size={13} /> Bio</span>}
            {isPro && p.pro && <span className="rounded-full px-2.5 py-1 text-[12px] font-extrabold" style={{ background: 'rgba(245,195,68,0.15)', color: '#F5C344' }}>{STATUS[p.pro.status]}</span>}
            {isPro && p.pro?.globalgap && <span className="rounded-full px-2.5 py-1 text-[12px] font-extrabold" style={{ background: 'rgba(95,176,74,0.18)', color: '#9FDC84' }}>Certifié GlobalG.A.P</span>}
            {!isPro && <span className="rounded-full border px-2.5 py-1 text-[12px] font-bold" style={{ borderColor: C.line, color: C.textDim }}>{catalog.categories.find((c) => c.id === p.category)?.label}</span>}
          </div>
          <h1 className="mt-3 font-display text-[32px] leading-[38px]" style={{ color: C.text }}>{p.name}</h1>
          <p className="mt-0.5 text-[14px]" style={{ color: C.textDim }}>{format ? `${format.label}${format.grams ? ` · contient ${format.grams} g` : ''} · ${p.origin}` : [p.variety, p.origin].filter(Boolean).join(' · ')}</p>
          {!isPro && (
            <p className="mt-3 flex items-baseline gap-2">
              <span className="font-display text-[28px] tabular-nums" style={{ color: C.text }}>{price === null ? 'Prix à confirmer' : money(price, currency)}</span>
              {price !== null && <span className="text-[14px]" style={{ color: C.textFaint }}>{format ? format.noun[0] : unitTiny(p)}</span>}
            </p>
          )}
          {isPro && (p.wholesale?.length ?? 0) > 0 && (
            <div className="mt-4">
              <OfferPicker product={p} incoterm={incoterm} onIncoterm={setIncoterm} qty={shownProQty} onQty={setProQty} offerIndex={offerIndex} onOfferIndex={(i) => { setOfferIndex(i); setProQty(0); }} />
            </div>
          )}
          {format?.description && <p className="mt-4 text-[15px] leading-[23px]" style={{ color: C.text }}>{format.description}</p>}
          <p className="mt-3 text-[15px] leading-[23px]" style={{ color: C.textDim }}>{p.description}</p>
        </motion.div>

        {!isPro && formats.length > 0 && (
          <div className="mt-6" data-own-swipe>
            <FormatPicker product={p} formats={formats} selected={format} onSelect={(fid) => { setFormatId(fid); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />
          </div>
        )}

        {isPro && p.pro && (
          <div className="mt-6 space-y-3">
            {(p.pro.varieties.length + p.pro.calibres.length > 0) && (
              <div className="flex flex-wrap gap-1.5">{[...p.pro.varieties, ...p.pro.calibres.map((c) => `Calibre ${c}`)].map((t) => <span key={t} className="rounded-full border px-3 py-1 text-[12.5px] font-bold" style={{ borderColor: C.lineStrong, color: C.textDim }}>{t}</span>)}</div>
            )}
            {p.pro.programmes && <motion.button type="button" whileTap={{ scale: 0.97 }} onClick={() => (account ? setProgramme(true) : navigate('/compte'))} className="h-12 w-full rounded-full border text-[15px] font-extrabold" style={{ borderColor: C.lineStrong, color: C.text }}>Faire un programme</motion.button>}
          </div>
        )}

        <div className="mt-6"><SeasonCalendar season={p.season} tint={p.tint} /></div>
      </div>

      {/* Quai de l'application : quantité, total, Ajouter. */}
      <div className="fixed inset-x-0 bottom-0 z-30">
        <span aria-hidden className="pointer-events-none absolute inset-x-0 -top-12 bottom-0" style={{ background: `linear-gradient(rgba(11,14,9,0), rgba(11,14,9,0.93) 30%, ${C.bg} 50%)` }} />
        <div className="relative flex items-center gap-2 px-4" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 8px)' }}>
          <div className="shrink-0">
            <p className="mb-1 text-[11.5px] font-bold uppercase tracking-[0.06em]" style={{ color: C.textFaint }}>{isPro && line ? `Quantité · ${line.mode ?? 'standard'}` : 'Quantité'}</p>
            <div className="flex items-center gap-1 rounded-full border p-1" style={{ borderColor: C.line, background: C.surface }}>
              <motion.button type="button" whileTap={{ scale: 0.85 }} aria-label="Diminuer" onClick={() => (isPro && line ? setProQty(Math.max(line.min, shownProQty - line.step)) : setQty((q) => Math.max(min, q - step)))} className="grid h-9 w-9 place-items-center rounded-full" style={{ background: 'rgba(255,255,255,0.08)' }}><IoRemove size={18} /></motion.button>
              <span className="min-w-[50px] text-center text-[13px] font-extrabold tabular-nums" style={{ color: C.text }}>{isPro && line ? quantityText(line, shownProQty) : qtyLabel({ unit: format ? 'unit' : p.unit, noun: format?.noun ?? p.noun }, qty)}</span>
              <motion.button type="button" whileTap={{ scale: 0.85 }} aria-label="Augmenter" onClick={() => (isPro && line ? setProQty(Math.min(line.max, shownProQty + line.step)) : setQty((q) => Math.min(max, q + step)))} className="grid h-9 w-9 place-items-center rounded-full" style={{ background: C.leaf, color: C.onLeaf }}><IoAdd size={18} /></motion.button>
            </div>
          </div>
          <div className="min-w-0 flex-1 rounded-2xl px-2.5 py-2 text-right" style={{ background: C.surface }}>
            <p className="text-[11.5px] font-bold uppercase tracking-[0.06em]" style={{ color: C.textFaint }}>Total</p>
            <p className="whitespace-nowrap font-display tabular-nums" style={{ color: C.text, fontSize: width < 380 ? 15 : 17 }}>{isPro ? (proTotal === null ? 'Sur demande' : money(proTotal, p.currency)) : total === null ? '—' : money(total, currency)}</p>
          </div>
          <motion.button type="button" whileTap={{ scale: 0.94 }} onClick={add} aria-label={`Ajouter ${p.name} ${isPro ? 'à la demande' : 'au panier'}`} className="flex h-[56px] shrink-0 items-center gap-1.5 rounded-[22px] pl-1.5 pr-3.5" style={{ background: 'linear-gradient(#BDE365, #86B833)', color: C.onLeaf, boxShadow: '0 10px 28px rgba(0,0,0,0.5)' }}>
            <span className="grid h-10 w-10 place-items-center rounded-full" style={{ background: 'rgba(0,0,0,0.12)' }}>{isPro ? <IoCheckmark size={22} /> : <IoAdd size={24} />}</span>
            <span className="text-[14.5px] font-extrabold">Ajouter</span>
          </motion.button>
        </div>
      </div>
      {isPro && <ProgrammeModal open={programme} onClose={() => setProgramme(false)} product={p} />}
    </div>
  );
}
