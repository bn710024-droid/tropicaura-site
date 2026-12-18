import { useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { IoClose, IoPlay } from 'react-icons/io5';
import { BuyCard } from '../components/desktop/BuyCard';
import { Campaign, Certificates, ProFacts } from '../components/pro/ProSheet';
import { campaignOf } from '../lib/proTrack';
import type { ProDoc } from '../lib/tower';
import type { Product } from '../lib/types';
import { useT } from '../i18n';

type Media = ProDoc['media'][number];
const pictureOf = (m: Media) => (m.kind === 'photo' ? m.url : m.poster);

function VideoDialog({ media, onClose }: { media: Media; onClose: () => void }) {
  const { t } = useT();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={media.caption || t.pro.media.productVideo} className="fixed inset-0 z-[90] grid place-items-center bg-black/90 p-10 backdrop-blur-md">
      <video src={media.url} poster={media.poster} controls autoPlay playsInline className="max-h-full max-w-full rounded-2xl" />
      <button type="button" autoFocus onClick={onClose} aria-label={t.pro.media.closeVideo} title={t.pro.media.closeEsc} className="absolute end-8 top-8 grid h-12 w-12 place-items-center rounded-full bg-white/[0.14] text-white hover:bg-white/[0.24]"><IoClose size={22} /></button>
    </div>,
    document.body,
  );
}

/**
 * Fiche pro avec photos et vidéos (ordinateur) : la première en grand, l'offre à droite, puis la
 * campagne agricole, le produit et ses certificats. Tout vient de la tour ; un bloc vide ne s'affiche pas.
 */
export function ProProduct({ product, pro, bar, ring }: { product: Product; pro: ProDoc; bar: ReactNode; ring: Product[] }) {
  const navigate = useNavigate();
  const { t } = useT();
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const media = pro.media;
  const current = media[Math.min(index, media.length - 1)];
  const hero = pictureOf(current);
  const others = ring.filter((p) => p.id !== product.id).slice(0, 8);
  return (
    <div data-pro-fiche className="relative min-h-dvh overflow-x-clip bg-bg text-fg">
      {/* Grande photo, bord à bord ; assombrie sous l'offre et fondue dans la page. */}
      <div className="absolute inset-x-0 top-0 h-[clamp(560px,82vh,860px)] bg-raised">
        {hero ? (
          <img key={hero} src={hero} alt={current.caption || product.name} className="h-full w-full animate-[fade-in_0.4s_ease-out] object-cover" style={{ objectPosition: '30% 40%' }} />
        ) : (
          <video src={current.url} muted preload="metadata" className="h-full w-full object-cover" />
        )}
        <div aria-hidden className="absolute inset-0" style={{ background: 'linear-gradient(90deg, rgba(8,10,6,0.35) 0%, rgba(8,10,6,0.05) 45%, rgba(8,10,6,0.75) 86%), linear-gradient(180deg, rgba(8,10,6,0.45) 0%, rgba(8,10,6,0) 28%, rgba(11,14,9,0.1) 52%, #0b0e09 98%)' }} />
      </div>
      {bar}
      <div className="relative z-10 mx-auto grid max-w-[1440px] grid-cols-[minmax(0,1fr)_440px] items-start gap-16 px-12 pb-24 xl:grid-cols-[minmax(0,1fr)_468px] xl:px-20">
        <div className="min-w-0">
          <div className="flex min-h-[clamp(300px,56vh,560px)] flex-col justify-end pt-[84px]">
            {current.kind === 'video' && (
              <button type="button" onClick={() => setPlaying(true)} className="mb-8 flex h-14 w-fit items-center gap-3 rounded-full bg-star ps-5 pe-7 text-[17px] font-extrabold text-bg-deep transition hover:brightness-110"><IoPlay size={20} /> {t.pro.media.play}</button>
            )}
            <h1 className="font-label font-black uppercase text-fg" style={{ fontSize: `clamp(60px, min(${Math.min(10.5, 62 / Math.max(5, ...product.name.split(' ').map((w) => w.length)))}vw, 19vh), 148px)`, lineHeight: 0.9, letterSpacing: '-0.01em', textShadow: '0 4px 40px rgba(0,0,0,0.35)' }}>{product.name}</h1>
            <div className="mt-3 flex items-center gap-4">
              {/* Le fruit détouré : c'est lui qui vole jusqu'à la demande. */}
              <img src={product.image} alt="" data-fly-source={product.image} className="h-14 w-14 shrink-0 object-contain drop-shadow-[0_8px_14px_rgba(0,0,0,0.5)]" />
              <p className="font-display text-[24px] text-fg" style={{ textShadow: '0 2px 16px rgba(0,0,0,0.7)' }}>{[product.variety, product.origin].filter(Boolean).join(' · ')}</p>
            </div>
          </div>
          {media.length > 1 && (
            <div className="-mx-1.5 mt-5 flex gap-3 overflow-x-auto px-1.5 py-1.5 [scrollbar-width:none]" aria-label={t.pro.media.gallery}>
              {media.map((m, i) => (
                <button key={`${i}-${m.url}`} type="button" onClick={() => { setIndex(i); if (m.kind === 'video' && i === index) setPlaying(true); }} aria-pressed={i === index} aria-label={((label) => (m.caption ? t.pro.media.withCaption(label, m.caption) : label))(m.kind === 'video' ? t.pro.media.videoOf(i + 1, media.length) : t.pro.media.photoOf(i + 1, media.length))} className={`relative h-[92px] w-[140px] shrink-0 overflow-hidden rounded-2xl bg-raised transition ${i === index ? 'ring-[3px] ring-star ring-offset-[3px] ring-offset-bg' : 'opacity-80 hover:opacity-100'}`}>
                  {pictureOf(m) ? <img src={pictureOf(m)} alt="" className="h-full w-full object-cover" /> : <video src={m.url} muted preload="metadata" className="h-full w-full object-cover" />}
                  {m.kind === 'video' && <IoPlay size={26} className="absolute inset-0 m-auto text-white drop-shadow-[0_1px_6px_rgba(0,0,0,0.8)]" />}
                </button>
              ))}
            </div>
          )}
          {campaignOf(pro.campaign) && <div className="mt-10"><Campaign campaign={pro.campaign} /></div>}
          <div className="mt-10"><ProFacts pro={pro} /></div>
          {product.description && (
            <section className="mt-10">
              <h2 className="font-display text-[28px] text-fg">{t.product.about}</h2>
              <p className="mt-3 max-w-[640px] text-[17px] leading-[1.65] text-fg-dim">{product.description}</p>
            </section>
          )}
        </div>
        <div className="space-y-10 pt-[clamp(84px,11vh,120px)]">
          <div className="[&>div]:border-line-strong [&>div]:bg-[#10130c]/90"><BuyCard product={product} format={null} formats={[]} onFormat={() => {}} /></div>
          <Certificates pro={pro} />
          {pro.terms && (
            <section>
              <h2 className="font-display text-[28px] text-fg">{t.pro.paymentTerms}</h2>
              <p className="mt-3 text-[17px] leading-[1.6] text-fg-dim">{pro.terms}</p>
            </section>
          )}
        </div>
      </div>
      {others.length > 0 && (
        <nav aria-label={t.product.otherProducts} className="relative z-10 mx-auto max-w-[1440px] border-t border-line px-12 py-10 xl:px-20">
          <h2 className="font-display text-[28px] text-fg">{t.product.otherProducts}</h2>
          <div className="mt-5 grid grid-cols-8 gap-4">
            {others.map((p) => (
              <button key={p.id} type="button" onClick={() => { navigate(`/produit/${p.id}`, { replace: true }); window.scrollTo(0, 0); }} className="press flex flex-col items-center gap-3 rounded-2xl py-4 text-[15px] font-bold text-fg-dim transition hover:bg-white/[0.05] hover:text-fg">
                <img src={p.image} alt="" className="h-16 w-16 object-contain" />
                {p.name}
              </button>
            ))}
          </div>
        </nav>
      )}
      {playing && current.kind === 'video' && <VideoDialog media={current} onClose={() => setPlaying(false)} />}
    </div>
  );
}
