import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { IoExpand, IoHeart, IoPause, IoPlay, IoVolumeHigh, IoVolumeMute } from 'react-icons/io5';
import { AnimatePresence, motion } from 'framer-motion';
import type { TeamVideo } from '../../lib/follow';

const SEEN_AFTER_SEC = 3;
const FLASH_MS = 520;
const DOUBLE_MS = 280;

/** Son choisi par le client : il suit d'une vidéo à l'autre. */
let soundOff = false;

/**
 * Lecteur de la salle de projection, à nos couleurs. Cliquer : pause ou lecture. Deux clics : J'aime.
 * Clavier : espace, M (son), F (plein écran). La ligne du bas se saisit pour avancer dans la vidéo.
 */
export function Player({ video, onSeen, onLike }: { video: TeamVideo; onSeen: () => void; onLike: () => void }) {
  const media = useRef<HTMLVideoElement>(null);
  const line = useRef<HTMLSpanElement>(null);
  const [muted, setMuted] = useState(soundOff);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const [flash, setFlash] = useState<'play' | 'pause' | 'love' | null>(null);
  const lastClick = useRef(0);
  const seen = useRef(false);

  // Départ avec le son ; si le navigateur le refuse (aucun clic encore), sans le son.
  useEffect(() => {
    const v = media.current;
    if (!v) return;
    v.play().catch((e: Error) => {
      if (e.name !== 'NotAllowedError') return;
      v.muted = true;
      setMuted(true);
      v.play().catch(() => setPlaying(false));
    });
  }, []);
  useEffect(() => {
    if (!flash) return;
    const id = window.setTimeout(() => setFlash(null), FLASH_MS);
    return () => window.clearTimeout(id);
  }, [flash]);

  const toggle = () => {
    const v = media.current;
    if (!v) return;
    setFlash(v.paused ? 'play' : 'pause');
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };
  const sound = () => {
    soundOff = !muted;
    setMuted(!muted);
  };
  const full = () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else media.current?.parentElement?.requestFullscreen?.().catch(() => {});
  };
  // La pause attend de savoir si un second clic arrive : un J'aime ne coupe jamais la vidéo.
  const pausing = useRef(0);
  useEffect(() => () => window.clearTimeout(pausing.current), []);
  const click = () => {
    const now = Date.now();
    const again = now - lastClick.current < DOUBLE_MS;
    lastClick.current = now;
    window.clearTimeout(pausing.current);
    if (again) {
      setFlash('love');
      onLike();
    } else if (media.current?.paused) toggle();
    else pausing.current = window.setTimeout(() => !media.current?.paused && toggle(), DOUBLE_MS);
  };

  const keys = useRef({ toggle, sound, full });
  useEffect(() => {
    keys.current = { toggle, sound, full };
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el?.closest('input, textarea, select') || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === ' ' && !el?.closest('button, a')) {
        e.preventDefault();
        keys.current.toggle();
      } else if (e.key === 'm' || e.key === 'M') keys.current.sound();
      else if (e.key === 'f' || e.key === 'F') keys.current.full();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const onTime = () => {
    const v = media.current;
    if (!v || !v.duration) return;
    if (line.current) line.current.style.transform = `scaleX(${v.currentTime / v.duration})`;
    if (!seen.current && v.currentTime >= Math.min(SEEN_AFTER_SEC, v.duration - 0.5)) {
      seen.current = true;
      onSeen();
    }
  };
  const seek = (e: PointerEvent<HTMLDivElement>) => {
    const v = media.current;
    if (!v?.duration || (e.type === 'pointermove' && e.buttons !== 1)) return;
    if (e.type === 'pointerdown') e.currentTarget.setPointerCapture(e.pointerId);
    const r = e.currentTarget.getBoundingClientRect();
    v.currentTime = Math.min(0.999, Math.max(0, (e.clientX - r.left) / r.width)) * v.duration;
    onTime();
  };
  const tool = 'grid h-11 w-11 place-items-center rounded-full text-fg transition-colors hover:bg-white/15';

  return (
    <div className="group relative h-full w-full overflow-hidden rounded-[26px] bg-black shadow-[0_50px_110px_-30px_rgba(0,0,0,0.9)] ring-1 ring-white/12">
      <video ref={media} src={video.videoUrl} poster={video.posterUrl || undefined} muted={muted} loop playsInline onTimeUpdate={onTime} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => setFailed(true)} className="h-full w-full object-cover" />
      <button type="button" data-press="none" onClick={click} aria-label={playing ? 'Mettre en pause' : 'Lire la vidéo'} className="absolute inset-0 cursor-pointer" />
      <AnimatePresence>
        {(flash || !playing) && !failed && (
          <motion.span key={flash === 'love' ? 'love' : 'etat'} initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.15 }} transition={{ duration: 0.18 }} className="pointer-events-none absolute inset-0 grid place-items-center">
            {flash === 'love' ? <IoHeart size={120} className="text-heart" /> : <span className="grid h-20 w-20 place-items-center rounded-full bg-black/50 text-fg">{playing ? <IoPlay size={34} /> : flash === 'pause' ? <IoPause size={34} /> : <IoPlay size={34} />}</span>}
          </motion.span>
        )}
      </AnimatePresence>
      {failed && <p role="alert" className="absolute inset-0 grid place-items-center bg-black/70 p-8 text-center text-[17px] font-bold text-fg">La vidéo ne s’est pas chargée. Vérifiez votre connexion, puis rechargez la page.</p>}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-5 pb-2.5 pt-16">
        <div role="presentation" onPointerDown={seek} onPointerMove={seek} className="pointer-events-auto relative -mx-1 cursor-pointer touch-none px-1 py-2.5">
          <span className="block h-1 overflow-hidden rounded-full bg-white/25 transition-[height] group-hover:h-1.5">
            <span ref={line} style={{ transform: 'scaleX(0)' }} className="block h-full w-full origin-left rounded-full bg-sun" />
          </span>
        </div>
        <div className="pointer-events-auto -mx-2.5 flex items-center justify-between">
          <button type="button" onClick={sound} aria-label={muted ? 'Activer le son' : 'Couper le son'} className={tool}>{muted ? <IoVolumeMute size={23} /> : <IoVolumeHigh size={23} />}</button>
          <button type="button" onClick={full} aria-label="Plein écran" className={tool}><IoExpand size={21} /></button>
        </div>
      </div>
    </div>
  );
}
