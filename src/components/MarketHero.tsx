import { useEffect, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { IoChevronBack, IoChevronForward } from 'react-icons/io5';
import { money } from '../lib/format';
import { kickerOf, promoProducts } from '../lib/promos';
import { promoRule, promoTag, themeOf, type Promo } from '../lib/promotions';
import { photoUrl, type TowerCampaign } from '../lib/tower';
import type { Product } from '../lib/types';
import { Countdown } from './PromoBits';

const AUTO_MS = 7000;
const SCRIM = 'linear-gradient(90deg, rgba(10,13,8,0.94) 0%, rgba(10,13,8,0.7) 38%, rgba(10,13,8,0.06) 78%)';
const CTA = 'press mt-6 inline-flex h-[52px] items-center rounded-full px-7 text-[16px] font-extrabold text-on-leaf';

function Frame({ background, photo, scrim = true, art, children, onClick, label }: { background: string; photo?: string; scrim?: boolean; art?: ReactNode; children?: ReactNode; onClick?: () => void; label?: string }) {
  const inner = (
    <>
      {photo && <img src={photo} alt={children ? '' : (label ?? '')} className="absolute inset-0 h-full w-full object-cover" />}
      {photo && scrim && <span className="absolute inset-0" style={{ background: SCRIM }} />}
      {art}
      {children && <div className="relative z-10 flex h-full max-w-[600px] flex-col items-start justify-center px-12">{children}</div>}
    </>
  );
  const cls = 'absolute inset-0 block h-full w-full overflow-hidden text-left';
  return onClick ? (
    <button type="button" data-press="card" onClick={onClick} aria-label={label} className={cls} style={{ background }}>{inner}</button>
  ) : (
    <div className={cls} style={{ background }}>{inner}</div>
  );
}

/** Affiche d'une promotion : titre « affiche », règle, compte à rebours. */
function PromoSlide({ promo, products, currency, onOpen }: { promo: Promo; products: Product[]; currency: string; onOpen: () => void }) {
  const t = themeOf(promo.theme);
  const stars = promoProducts(promo, products).slice(0, 3);
  const art = promo.imageUrl ? undefined : promo.kind === 'remise' ? (
    <div aria-hidden className="absolute inset-y-0 right-0 w-[52%]">
      {stars.map((p, i) => (
        <img key={p.id} src={p.image} alt="" className="absolute object-contain drop-shadow-[0_26px_34px_rgba(0,0,0,0.5)]" style={[{ right: '5%', bottom: 20, height: 190, width: 220 }, { right: '31%', bottom: 14, height: 148, width: 170 }, { right: '51%', bottom: 28, height: 108, width: 124 }][i]} />
      ))}
      <span className="absolute right-10 top-5 font-label text-[104px] font-black leading-none" style={{ color: t.accent, letterSpacing: '-0.01em' }}>{promoTag(promo)}</span>
    </div>
  ) : (
    <img aria-hidden src={promo.kind === 'livraison' ? '/suivi/v2/moto.webp' : '/suivi/v2/boite-fermee.webp'} alt="" className={`absolute object-contain drop-shadow-[0_26px_34px_rgba(0,0,0,0.5)] ${promo.kind === 'livraison' ? 'right-[12%] top-4 h-[310px] w-[190px]' : 'bottom-8 right-[8%] h-[250px] w-[350px]'}`} />
  );
  return (
    <Frame background={`radial-gradient(90% 140% at 88% 20%, ${t.accent}40, transparent 62%), linear-gradient(120deg, ${t.deep}, #12160e 58%, #0b0e09)`} photo={promo.imageUrl ?? undefined} art={art}>
      <p className="font-label text-[16px] font-bold uppercase" style={{ color: t.accent, letterSpacing: '0.1em' }}>{kickerOf(promo)}</p>
      <h2 className="mt-2 font-label text-[60px] font-black uppercase leading-[0.95] text-fg" style={{ letterSpacing: '-0.01em' }}>{promo.name}</h2>
      <p className="mt-3 max-w-[480px] text-[18px] font-semibold leading-[1.45] text-[#E6E3D8]">{promo.body || promoRule(promo, currency, money)}</p>
      <div className="mt-3"><Countdown endsAt={promo.endsAt} color={t.accent} /></div>
      <button type="button" onClick={onOpen} className={`${CTA} !mt-5`} style={{ background: t.accent }}>Voir l’offre</button>
    </Frame>
  );
}

/** Annonce de l'équipe : mêmes règles que l'application (image seule, toucher l'image, ou texte et bouton). */
function CampaignSlide({ c, product, onOpen }: { c: TowerCampaign; product?: Product; onOpen: () => void }) {
  const photo = c.photo ? photoUrl(c.photo) : undefined;
  const bare = !!photo && c.link !== 'button';
  if (bare) return <Frame background="#151910" photo={photo} scrim={false} label={c.link === 'tap' ? (c.cta ?? `Voir ${product?.name ?? ''}`) : c.body || 'Annonce'} onClick={c.link === 'tap' && product ? onOpen : undefined} />;
  // Le dernier mot de l'accroche passe en or : « du » crème, « Sénégal » doré (comme l'application).
  const cut = c.accent.lastIndexOf(' ') + 1;
  return (
    <Frame
      background={`radial-gradient(90% 150% at 86% 40%, ${product?.tint ?? '#7AAA2C'}66, transparent 62%), linear-gradient(120deg, #222a16, #141910 55%, #0e120b)`}
      photo={photo}
      art={!photo && product ? <img aria-hidden src={product.image} alt="" className="absolute right-[6%] top-1/2 h-[290px] w-[380px] -translate-y-1/2 object-contain drop-shadow-[0_40px_60px_rgba(0,0,0,0.45)]" /> : undefined}
    >
      {c.kicker && <p className="font-label text-[16px] font-bold uppercase text-leaf" style={{ letterSpacing: '0.1em' }}>{c.kicker}</p>}
      <h2 className="mt-2 font-display text-[50px] leading-[1.06] text-fg">
        {c.title || product?.name}
        {c.accent && <span className="block font-light italic text-[#DDD9C9]">{c.accent.slice(0, cut)}<span className="text-[#F0B429]">{c.accent.slice(cut)}</span></span>}
      </h2>
      {c.body && <p className="mt-3 max-w-[460px] text-[17px] font-medium leading-[1.5] text-[#E6E3D8]">{c.body}</p>}
      {product && <button type="button" onClick={onOpen} className={`${CTA} bg-leaf`}>{c.cta || 'Voir le produit'}</button>}
    </Frame>
  );
}

/** Bandeau du Marché : les promotions d'abord, puis toutes les annonces en cours, l'une après l'autre. */
export function MarketHero({ promos, campaigns, products, byId, currency }: { promos: Promo[]; campaigns: TowerCampaign[]; products: Product[]; byId: Record<string, Product>; currency: string }) {
  const navigate = useNavigate();
  const slides = [
    ...promos.map((promo) => ({ key: promo.id, node: <PromoSlide promo={promo} products={products} currency={currency} onOpen={() => navigate(`/promo/${promo.id}`)} /> })),
    ...campaigns.filter((c) => (c.id ? byId[c.id] : c.photo)).map((c, i) => ({ key: c.key ?? `${c.id}-${i}`, node: <CampaignSlide c={c} product={c.id ? byId[c.id] : undefined} onOpen={() => navigate(`/produit/${c.id}`)} /> })),
  ];
  const count = slides.length;
  const [at, setAt] = useState(0);
  const [held, setHeld] = useState(false);
  const index = count > 0 ? at % count : 0;
  useEffect(() => {
    if (count < 2 || held) return;
    const id = window.setTimeout(() => setAt(index + 1), AUTO_MS);
    return () => window.clearTimeout(id);
  }, [count, held, index]);
  // Photos de toutes les affiches chargées d'avance : aucune n'arrive après son texte.
  const photos = [...promos.flatMap((p) => (p.imageUrl ? [p.imageUrl] : p.kind === 'remise' ? promoProducts(p, products).slice(0, 3).map((x) => x.image) : ['/suivi/v2/moto.webp', '/suivi/v2/boite-fermee.webp'])), ...campaigns.map((c) => (c.photo ? photoUrl(c.photo) : c.id ? (byId[c.id]?.image ?? '') : ''))].join('|');
  useEffect(() => {
    photos.split('|').filter(Boolean).forEach((src) => { new Image().src = src; });
  }, [photos]);
  if (count === 0) return null;
  const arrow = 'grid h-11 w-11 place-items-center rounded-full bg-black/45 text-fg backdrop-blur-md transition-colors hover:bg-black/70';
  return (
    <section aria-label="À la une" onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)} className="relative mt-8 h-[340px] overflow-hidden rounded-[34px] border border-line bg-raised shadow-[0_24px_60px_rgba(0,0,0,0.4)]">
      <AnimatePresence initial={false}>
        <motion.div key={slides[index].key} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }}>
          {slides[index].node}
        </motion.div>
      </AnimatePresence>
      {count > 1 && (
        <div className="absolute bottom-5 right-6 z-20 flex items-center gap-2">
          <button type="button" aria-label="Précédent" onClick={() => setAt(index + count - 1)} className={arrow}><IoChevronBack size={20} /></button>
          <span className="flex gap-1.5 rounded-full bg-black/45 px-3 py-2 backdrop-blur-md" aria-hidden>
            {slides.map((s, i) => <span key={s.key} className={`h-1.5 rounded-full transition-all ${i === index ? 'w-5 bg-leaf' : 'w-1.5 bg-white/50'}`} />)}
          </span>
          <button type="button" aria-label="Suivant" onClick={() => setAt(index + 1)} className={arrow}><IoChevronForward size={20} /></button>
        </div>
      )}
    </section>
  );
}
