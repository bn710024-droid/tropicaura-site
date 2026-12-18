import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { IoChevronBack, IoChevronForward, IoClose, IoPlay } from 'react-icons/io5';
import type { TowerPro } from '../../lib/tower';
import { useT } from '../../i18n';

type Media = TowerPro['media'][number];

/** Courbe de l'application (Easing.out(Easing.cubic)) et ressort de son pager (260 / 30). */
const EASE_OUT_CUBIC = [0.215, 0.61, 0.355, 1] as const;
const SETTLE = { type: 'spring' as const, stiffness: 260, damping: 30 };

/**
 * Galerie d'une fiche pro (photos et vidéos envoyées depuis la tour).
 *  - Vignettes : la photo, ou l'image d'aperçu de la vidéo avec un bouton lecture ; elles
 *    apparaissent en fondu une fois chargées (jamais un cadre noir).
 *  - Visionneuse : plein écran, rien autour (fond presque noir et flou), le média seul au
 *    centre, qui flotte doucement ; il grandit depuis sa vignette à l'ouverture et y revient à
 *    la fermeture. ← → ou glisser pour passer d'un média à l'autre, Échap pour fermer.
 */
export function MediaGallery({ media: all }: { media: Media[] }) {
  const { t } = useT();
  const [open, setOpen] = useState<number | null>(null);
  // Un média introuvable (lien cassé) est retiré : jamais une case vide.
  const [broken, setBroken] = useState<string[]>([]);
  const media = all.filter((m) => !broken.includes(m.url));
  if (media.length === 0) return null;
  return (
    <LayoutGroup>
      <div className="grid grid-cols-3 gap-5">
        {media.map((m, i) => (
          <button
            key={i}
            type="button"
            data-press="card"
            onClick={() => setOpen(i)}
            className="group relative aspect-[4/3] overflow-hidden rounded-[22px] bg-white/[0.04]"
            aria-label={t.pro.media.enlarge(((label) => (m.caption ? t.pro.media.withCaption(label, m.caption) : label))(m.kind === 'video' ? t.pro.media.video : t.pro.media.photo))}
          >
            <motion.div layoutId={`media-${i}`} className="absolute inset-0" transition={{ duration: 0.42, ease: EASE_OUT_CUBIC }}>
              <Still media={m} onBroken={() => setBroken((b) => [...b, m.url])} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
            </motion.div>
            {m.kind === 'video' && (
              <span className="absolute inset-0 grid place-items-center">
                <span className="grid h-16 w-16 place-items-center rounded-full bg-white/90 text-black shadow-[0_10px_30px_rgba(0,0,0,0.35)]"><IoPlay size={26} className="translate-x-[2px]" /></span>
              </span>
            )}
            {m.caption && <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4 pt-10 text-start text-[15px] font-bold text-white">{m.caption}</span>}
          </button>
        ))}
      </div>
      <Viewer media={media} index={open} onIndex={setOpen} />
    </LayoutGroup>
  );
}

/** Image fixe d'un média : la photo, ou l'aperçu de la vidéo ; fondu à l'arrivée. */
function Still({ media, className, onBroken }: { media: Media; className: string; onBroken: () => void }) {
  const [ready, setReady] = useState(false);
  const src = media.kind === 'video' ? media.poster : media.url;
  if (!src) return <video src={media.url} muted preload="metadata" className={className} onLoadedData={() => setReady(true)} onError={onBroken} style={{ opacity: ready ? 1 : 0, transition: 'opacity 0.4s' }} />;
  return <img src={src} alt="" draggable={false} onLoad={() => setReady(true)} onError={onBroken} className={className} style={{ opacity: ready ? 1 : 0, transition: 'opacity 0.4s' }} />;
}

function Viewer({ media, index, onIndex }: { media: Media[]; index: number | null; onIndex: (i: number | null) => void }) {
  const { t } = useT();
  const [dir, setDir] = useState(0);
  const go = (d: 1 | -1) => {
    if (index === null || media.length < 2) return;
    setDir(d);
    onIndex((index + d + media.length) % media.length);
  };

  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onIndex(null);
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    // Rien ne défile derrière la visionneuse.
    const before = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.documentElement.style.overflow = before;
      window.removeEventListener('keydown', onKey);
    };
  });

  const m = index === null ? null : media[index];
  return createPortal(
    <AnimatePresence>
      {m && index !== null && (
        <motion.div key="viewer" className="fixed inset-0 z-[200] grid place-items-center" role="dialog" aria-modal="true" aria-label={m.caption || (m.kind === 'video' ? t.pro.media.video : t.pro.media.photo)}>
          {/* Fond : rien autour du média. */}
          <motion.button
            type="button"
            data-press="none"
            aria-label={t.common.close}
            onClick={() => onIndex(null)}
            className="absolute inset-0 cursor-zoom-out bg-[rgba(4,5,3,0.94)] backdrop-blur-2xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.32, ease: EASE_OUT_CUBIC } }}
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
          />
          <AnimatePresence initial={false} custom={dir} mode="popLayout">
            <motion.figure
              key={index}
              custom={dir}
              className="pointer-events-none relative flex max-h-[86dvh] max-w-[84vw] flex-col items-center"
              initial={dir ? { x: dir * 140, opacity: 0 } : false}
              animate={{ x: 0, opacity: 1, transition: SETTLE }}
              exit={{ x: -dir * 140, opacity: 0, transition: { duration: 0.2 } }}
            >
              {/* Le média flotte : ± 6 px en 6 s, comme les photos de l'application. */}
              <motion.div
                layoutId={`media-${index}`}
                transition={{ duration: 0.42, ease: EASE_OUT_CUBIC }}
                className="pointer-events-auto overflow-hidden rounded-[26px] shadow-[0_50px_120px_rgba(0,0,0,0.65)]"
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.35}
                onDragEnd={(_, i) => {
                  if (Math.abs(i.offset.x) > 90 || Math.abs(i.velocity.x) > 500) go(i.offset.x < 0 ? 1 : -1);
                }}
              >
                <motion.div animate={{ y: [0, -6, 0] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}>
                  {m.kind === 'video' ? (
                    <Video key={m.url} media={m} />
                  ) : (
                    <img src={m.url} alt={m.caption} draggable={false} className="block max-h-[78dvh] max-w-[84vw] object-contain" />
                  )}
                </motion.div>
              </motion.div>
              {(m.caption || media.length > 1) && (
                <figcaption className="mt-5 flex items-center gap-3 text-[15px] text-white/70">
                  {m.caption && <span className="font-semibold text-white/90">{m.caption}</span>}
                  {media.length > 1 && <span className="tabular-nums">{index + 1} / {media.length}</span>}
                </figcaption>
              )}
            </motion.figure>
          </AnimatePresence>
          <motion.div className="pointer-events-none absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.15 } }} exit={{ opacity: 0, transition: { duration: 0.12 } }}>
            <button type="button" onClick={() => onIndex(null)} aria-label={t.common.close} className="pointer-events-auto absolute end-8 top-8 grid h-12 w-12 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20"><IoClose size={22} /></button>
            {media.length > 1 && (
              <>
                <button type="button" onClick={() => go(-1)} aria-label={t.pro.media.prev} className="pointer-events-auto absolute start-8 top-1/2 grid h-14 w-14 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20"><IoChevronBack size={24} className="rtl:-scale-x-100" /></button>
                <button type="button" onClick={() => go(1)} aria-label={t.pro.media.next} className="pointer-events-auto absolute end-8 top-1/2 grid h-14 w-14 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20"><IoChevronForward size={24} className="rtl:-scale-x-100" /></button>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

/**
 * Vidéo de la visionneuse : cadre 16:9 tant qu'elle n'est pas chargée (elle n'a pas encore de
 * taille), puis cadre à sa forme réelle (une vidéo de téléphone reste verticale, sans bandes noires).
 */
function Video({ media }: { media: Media }) {
  const [ratio, setRatio] = useState(16 / 9);
  return (
    <video
      src={media.url}
      poster={media.poster}
      controls
      autoPlay
      playsInline
      onLoadedMetadata={(e) => e.currentTarget.videoWidth > 0 && setRatio(e.currentTarget.videoWidth / e.currentTarget.videoHeight)}
      className="block bg-black object-contain"
      style={{ aspectRatio: ratio, width: `min(84vw, calc(78dvh * ${ratio}))` }}
    />
  );
}
