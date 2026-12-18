import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { IoChevronBack, IoChevronForward } from 'react-icons/io5';
import { heroSlides, type HeroSlide } from '../lib/heroSlides';
import { CONTAINER } from '../lib/layout';
import { type Promo } from '../lib/promotions';
import { remaining } from '../lib/sharedWords';
import type { TowerCampaign } from '../lib/tower';
import type { Product } from '../lib/types';
import { useT } from '../i18n';

const AUTO_MS = 7000;
const DOWN = 'linear-gradient(180deg, #000 0%, #000 64%, transparent 100%)';
const LEFT = 'linear-gradient(90deg, transparent 0%, #000 44%)';
const mask = (m: string) => ({ WebkitMaskImage: m, maskImage: m });
/** Au-delà, la photo est un panorama : elle remplit toute la largeur. */
const PANORAMA = 2.1;
/** En dessous, elle est verticale (photo du téléphone) : elle prend la moitié droite. */
const TALL = 1.15;

/** Photo et voiles, fondus ensemble dans la page. Le sujet reste entier à droite, et se fond vers le texte à gauche. */
function Photo({ slide, bare }: { slide: HeroSlide; bare: boolean }) {
  const [ratio, setRatio] = useState(16 / 9);
  const full = ratio >= PANORAMA;
  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden" style={mask(DOWN)}>
      <div className={`absolute inset-y-0 right-0 ${full ? 'left-0' : ratio < TALL ? 'w-1/2' : 'w-[72%]'}`} style={full ? undefined : mask(LEFT)}>
        <img src={slide.photo} alt="" onLoad={(e) => setRatio(e.currentTarget.naturalWidth / Math.max(1, e.currentTarget.naturalHeight))} className="h-full w-full object-cover" style={{ objectPosition: ratio < TALL ? '50% 28%' : '50% 46%' }} />
      </div>
      {!bare && <div className="absolute inset-0" style={{ background: 'linear-gradient(90deg, rgba(11,14,9,0.8), rgba(11,14,9,0.34) 46%, rgba(11,14,9,0) 66%)' }} />}
      {/* La barre du haut reste lisible, même sur une photo claire. */}
      <div className="absolute inset-x-0 top-0 h-[150px] bg-[linear-gradient(180deg,rgba(11,14,9,0.86),rgba(11,14,9,0.62)_45%,rgba(11,14,9,0))]" />
    </div>
  );
}

function Poster({ slide, now, onOpen }: { slide: HeroSlide; now: number; onOpen?: () => void }) {
  const bare = !slide.title && !slide.cta;
  const time = slide.endsAt ? remaining({ endsAt: slide.endsAt }, now) : null;
  const { t } = useT();
  return (
    <div className="absolute inset-0">
      <Photo slide={slide} bare={bare} />
      {/* Toucher l'affiche fait comme le bouton ; le clavier passe par le bouton. */}
      {onOpen && <button type="button" tabIndex={slide.cta ? -1 : 0} aria-hidden={!!slide.cta} aria-label={slide.cta ? undefined : slide.title || slide.body || t.home.hero.seeAnnouncement} onClick={onOpen} className="absolute inset-0 z-[1] cursor-pointer" />}
      {bare ? (
        <p className="sr-only">{slide.body || t.home.hero.announcement}</p>
      ) : (
        <div className={`${CONTAINER} pointer-events-none relative z-[2] hero-copy flex h-full flex-col justify-center pt-[76px]`}>
          <div className="flex max-w-[600px] flex-col items-start">
            {(slide.tag || slide.kicker || time) && (
              <p className="mb-3 flex items-center gap-3 text-[16px] font-bold">
                {slide.tag && <span className="rounded-full px-3.5 py-1.5 font-label text-[24px] font-black leading-none text-on-leaf" style={{ background: slide.accent }}>{slide.tag}</span>}
                {slide.kicker && <span style={{ color: slide.accent }}>{slide.kicker}</span>}
                {time && <span className="tabular-nums text-fg">{time}</span>}
              </p>
            )}
            <h2 className="line-clamp-2 font-label font-black uppercase leading-[0.94] text-fg" style={{ letterSpacing: '-0.01em' }}>{slide.title}</h2>
            {slide.body && <p className="mt-3 line-clamp-2 max-w-[520px] text-[20px] font-semibold leading-[1.4] text-[#E6E3D8]">{slide.body}</p>}
            {slide.cta && <button type="button" onClick={onOpen} className="hero-cta press pointer-events-auto mt-6 inline-flex h-14 items-center rounded-full px-9 text-[17px] font-extrabold text-on-leaf" style={{ background: slide.accent }}>{slide.cta}</button>}
          </div>
        </div>
      )}
    </div>
  );
}

/** Haut du Marché : les promotions, puis les annonces, en grand et bord à bord, sous la barre du haut. */
export function MarketHero({ promos, campaigns, byId, currency }: { promos: Promo[]; campaigns: TowerCampaign[]; byId: Record<string, Product>; currency: string }) {
  const navigate = useNavigate();
  const { t } = useT();
  const h = t.home.hero;
  const slides = heroSlides(promos, campaigns, byId, currency);
  const count = slides.length;
  const [at, setAt] = useState(0);
  const [held, setHeld] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const index = count > 0 ? at % count : 0;
  useEffect(() => {
    if (count < 2 || held) return;
    const id = window.setTimeout(() => setAt(index + 1), AUTO_MS);
    return () => window.clearTimeout(id);
  }, [count, held, index]);
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(id);
  }, []);
  // Photos de toutes les affiches chargées d'avance : aucune n'arrive après son texte.
  const photos = slides.map((s) => s.photo).join('|');
  useEffect(() => {
    photos.split('|').filter(Boolean).forEach((src) => { new Image().src = src; });
  }, [photos]);
  if (count === 0) return null;
  const slide = slides[index];
  const arrow = 'grid h-11 w-11 place-items-center rounded-full border border-white/10 bg-black/45 text-fg backdrop-blur-md transition-colors hover:bg-black/70';
  return (
    <section aria-label={h.label} onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)} className="market-hero relative -mt-[76px] overflow-hidden">
      <AnimatePresence initial={false}>
        <motion.div key={slide.key} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.7 }}>
          <Poster slide={slide} now={now} onOpen={slide.to ? () => navigate(slide.to as string) : undefined} />
        </motion.div>
      </AnimatePresence>
      {count > 1 && (
        <div className={`${CONTAINER} pointer-events-none absolute inset-x-0 bottom-5 z-[3] flex items-center justify-between`}>
          <span className="pointer-events-auto flex">
            {slides.map((s, i) => (
              <button key={s.key} type="button" aria-label={h.showPoster(i + 1, count)} aria-current={i === index} onClick={() => setAt(i)} className="grid h-8 place-items-center pe-2.5">
                <span className={`block h-1.5 w-11 rounded-full transition-colors duration-300 ${i === index ? 'bg-leaf' : 'bg-white/25'}`} />
              </button>
            ))}
          </span>
          <span className="pointer-events-auto flex gap-2">
            <button type="button" aria-label={h.previous} onClick={() => setAt(index + count - 1)} className={arrow}><IoChevronBack size={20} className="rtl:-scale-x-100" /></button>
            <button type="button" aria-label={h.next} onClick={() => setAt(index + 1)} className={arrow}><IoChevronForward size={20} className="rtl:-scale-x-100" /></button>
          </span>
        </div>
      )}
    </section>
  );
}
