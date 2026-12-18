import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { IoCloudOfflineOutline } from 'react-icons/io5';
import type { Ware } from '../../lib/suivi/geometry';
import type { SceneSpec } from '../../lib/suivi/model';
import { CrateScene } from './CrateScene';
import { DoorScene } from './DoorScene';
import { asset, SCENE_BG } from '../../lib/suivi/assets';
import { useOnline, usePreload, useWidth } from './hooks';
import { useT } from '../../i18n';

/**
 * Scène de la commande en cours (§ 3) : scène composée (cagette, porte) ou vidéo en boucle selon
 * le statut. Fondu enchaîné de 450 ms quand le statut change, page ouverte. Tant que la vidéo
 * n'est pas prête, son image WebP ; jamais de fond noir. Hors connexion : l'image de la scène.
 * Les animations ne tiennent pas compte de « réduire les animations » (demande du cahier).
 */

export function VideoScene({ name, loop }: { name: string; loop: boolean }) {
  const [playing, setPlaying] = useState(false);
  return (
    <div className="absolute inset-0" style={SCENE_BG}>
      <img src={asset.video(name, 'webp')} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover" />
      <video
        key={name}
        className="absolute inset-0 h-full w-full object-cover transition-opacity duration-200"
        style={{ opacity: playing ? 1 : 0 }}
        autoPlay
        muted
        playsInline
        preload="metadata"
        loop={loop}
        poster={asset.video(name, 'webp')}
        onPlaying={() => setPlaying(true)}
        data-scene-video={name}
      >
        <source src={asset.video(name, 'webm')} type="video/webm" />
        <source src={asset.video(name, 'mp4')} type="video/mp4" />
      </video>
    </div>
  );
}

function Composed({ spec, wares, seed, fresh, width }: { spec: SceneSpec; wares: Ware[]; seed: string; fresh: boolean; width: number }) {
  const [failed, setFailed] = useState(false);
  const status = usePreload(spec.id === 'S4' ? [] : [asset.crateBack, asset.crateFront, ...(spec.id === 'S1' ? [asset.stamp] : []), ...wares.map((w) => w.src)]);
  // Une couche manquante : la vidéo de la scène prend le relais.
  if (failed || status === 'failed') return <VideoScene name={spec.video} loop={spec.loop} />;
  if (spec.id === 'S4') return <DoorScene wares={wares} seed={seed} fresh={fresh} width={width} onFail={() => setFailed(true)} />;
  if (status !== 'ready') return <div className="absolute inset-0" style={SCENE_BG} />;
  return <CrateScene mode={spec.id as 'S0' | 'S1' | 'S2'} wares={wares} seed={seed} fresh={fresh} width={width} />;
}

export function OrderScene({ spec, wares, seed, fresh, className = '' }: { spec: SceneSpec; wares: Ware[]; seed: string; fresh: boolean; className?: string }) {
  const { t } = useT();
  const [ref, width] = useWidth<HTMLDivElement>();
  const isOnline = useOnline();
  const shownKey = `${seed}:${spec.id}`;
  return (
    <div ref={ref} className={`relative aspect-[4/5] overflow-hidden ${className}`} style={SCENE_BG} data-scene={spec.id}>
      <AnimatePresence initial={false}>
        <motion.div key={shownKey} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.45, ease: 'easeInOut' }}>
          {width > 0 &&
            (!isOnline ? (
              <img src={asset.video(spec.video, 'webp')} alt="" className="absolute inset-0 h-full w-full object-cover" />
            ) : spec.composed ? (
              <Composed spec={spec} wares={wares} seed={seed} fresh={fresh} width={width} />
            ) : (
              <VideoScene name={spec.video} loop={spec.loop} />
            ))}
        </motion.div>
      </AnimatePresence>
      {!isOnline && (
        <span className="absolute start-4 top-4 inline-flex items-center gap-2 rounded-full bg-black/60 px-3.5 py-1.5 text-[14px] font-bold text-white backdrop-blur">
          <IoCloudOfflineOutline size={17} /> {t.suivi.offline}
        </span>
      )}
    </div>
  );
}

/** Aucune commande en cours : la cagette vide sur le fond de scène. */
export function EmptyCrate({ className = '' }: { className?: string }) {
  return (
    <div className={`relative aspect-[4/5] overflow-hidden ${className}`} style={SCENE_BG}>
      <img src={asset.crateBack} alt="" draggable={false} className="absolute left-[6%] w-[88%]" style={{ top: `calc(62% - ${(0.88 * 1024) / 1536 / 1.25 / 2 * 100}%)` }} />
    </div>
  );
}
