import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { IoArrowDown, IoArrowUp, IoChatbubbleOutline, IoHeart, IoHeartOutline, IoShareSocialOutline } from 'react-icons/io5';
import { EmptyState } from '../components/EmptyState';
import { Header } from '../components/Header';
import { CommentsPanel } from '../components/videos/CommentsPanel';
import { Player } from '../components/videos/Player';
import type { TeamVideo } from '../lib/follow';
import { useReactions } from '../lib/reactions';
import { play } from '../lib/sounds';
import { clock, topicFilter, topicName, usePublications, useVideoProducts } from '../lib/videos';
import { useToast } from '../store/ToastContext';
import { useT } from '../i18n';

/** Entre deux vidéos à la molette : un geste, une vidéo. */
const WHEEL_LOCK_MS = 750;

function UpNext({ list, current, to }: { list: TeamVideo[]; current: string; to: (id: string) => string }) {
  const here = useRef<HTMLAnchorElement>(null);
  const { t } = useT();
  useEffect(() => {
    // Accolades voulues : Chrome renvoie une promesse, que React prendrait pour un nettoyage.
    here.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [current]);
  return (
    <aside aria-label={t.videos.upNext} className="hidden min-h-0 flex-col xl:flex">
      <h2 className="font-display text-[26px] font-semibold leading-none text-fg">{t.videos.upNext}</h2>
      <ul className="no-scrollbar -mx-2 mt-5 min-h-0 flex-1 space-y-2 overflow-y-auto p-2">
        {list.map((v) => {
          const on = v.id === current;
          return (
            <li key={v.id}>
              <Link ref={on ? here : undefined} to={to(v.id)} replace aria-current={on} className={`flex items-center gap-4 rounded-[20px] p-2 transition-colors ${on ? 'bg-sun-wash ring-2 ring-sun' : 'hover:bg-white/[0.06]'}`}>
                <span className="relative block h-[112px] w-[84px] shrink-0 overflow-hidden rounded-[14px] bg-white/[0.06]">
                  {v.posterUrl && <img src={v.posterUrl} alt="" loading="lazy" className="h-full w-full object-cover" />}
                  {v.durationSec > 0 && <span className="absolute bottom-1.5 end-1.5 rounded-full bg-black/65 px-1.5 text-[12px] font-bold tabular-nums">{clock(v.durationSec)}</span>}
                </span>
                <span className="min-w-0">
                  <span className="line-clamp-3 text-[16px] font-bold leading-[1.35] text-fg">{v.title}</span>
                  {v.topic && <span className="mt-1.5 block text-[14px] text-fg-faint">{topicName(v.topic)}</span>}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}

function Story({ video }: { video: TeamVideo }) {
  const { likes, toggleLike, comments } = useReactions();
  const products = useVideoProducts(video);
  const toast = useToast();
  const { t } = useT();
  const v = t.videos;
  const liked = likes.includes(video.id);
  const count = new Set([...(comments[video.id] ?? []), ...video.comments].map((c) => c.id)).size;
  const panel = useRef<HTMLElement>(null);
  const share = async () => {
    play('send');
    const url = `${window.location.origin}/videos/${video.id}`;
    try {
      await navigator.clipboard.writeText(url);
      toast(v.linkCopied);
    } catch {
      toast(url, { durationMs: 9000 });
    }
  };
  const pill = 'press flex h-12 items-center gap-2 rounded-full bg-white/[0.07] px-4 text-[16px] font-bold text-fg transition-colors hover:bg-white/[0.13]';
  return (
    <section ref={panel} aria-label={v.about} className="no-scrollbar -mx-1 flex min-h-0 flex-col overflow-y-auto px-1 pb-1">
      {video.topic && <p className="mb-4 inline-flex h-8 shrink-0 items-center self-start rounded-full bg-sun-wash px-3.5 text-[14px] font-extrabold uppercase tracking-[0.07em] text-sun">{topicName(video.topic)}</p>}
      <h1 className="font-display text-[clamp(32px,2.9vw,46px)] font-semibold leading-[1.08] tracking-[-0.015em] text-fg [text-wrap:balance]">{video.title}</h1>
      {video.description && <p className="mt-3.5 text-[17px] leading-[1.55] text-fg-dim">{video.description}</p>}
      <div className="mt-5 flex flex-wrap gap-2.5">
        <button type="button" aria-pressed={liked} onClick={() => { play(liked ? 'close' : 'pop'); toggleLike(video.id); }} className={pill}>
          {liked ? <IoHeart size={21} className="text-heart" /> : <IoHeartOutline size={21} />} {v.like}
        </button>
        <button type="button" onClick={() => panel.current?.querySelector('input')?.focus()} className={pill}>
          <IoChatbubbleOutline size={20} /> {v.comment}{count > 0 && <span className="tabular-nums text-fg-dim">{count}</span>}
        </button>
        <button type="button" onClick={share} className={pill}>
          <IoShareSocialOutline size={20} /> {v.share}
        </button>
      </div>
      {products.length > 0 && (
        <div className="mt-6">
          <h2 className="text-[19px] font-extrabold text-fg">{v.inThisVideo}</h2>
          <ul className="mt-3.5 grid grid-cols-2 gap-3.5">
            {products.map((p) => (
              <li key={p.id}>
                <Link to={`/produit/${p.id}`} data-press="card" aria-label={v.seeProduct(p.name)} className="group flex h-full flex-col rounded-[20px] bg-sun-sheet p-4 ring-1 ring-sun-line transition-colors hover:ring-sun">
                  <span className="grid h-[72px] place-items-center"><img src={p.image} alt="" className="max-h-[72px] max-w-[80%] object-contain transition-transform duration-300 group-hover:scale-105" /></span>
                  <span className="mt-2.5 truncate text-[17px] font-bold text-fg">{p.name}</span>
                  <span className="mt-2.5 grid h-11 place-items-center rounded-full bg-sun text-[16px] font-extrabold text-on-sun">{v.see}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
      <h2 className="mb-3.5 mt-6 text-[19px] font-extrabold text-fg">{v.comments}</h2>
      <CommentsPanel id={video.id} others={video.comments} fill />
    </section>
  );
}

/** Salle de projection : à gauche les vidéos à suivre, au centre la vidéo, à droite son histoire et ses produits. */
export function VideoTheatre() {
  const { id = '' } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const pubs = usePublications();
  const { see, likes, toggleLike } = useReactions();
  const { t } = useT();
  const v = t.videos;
  const topic = topicFilter(params.get('categorie'));
  const videos = pubs === 'loading' || pubs === null ? [] : pubs.videos;
  const inTopic = videos.filter((v) => topic === 'tout' || v.topic === topic);
  // Lien d'une vidéo hors de la catégorie : on montre toutes les vidéos.
  const list = inTopic.some((v) => v.id === id) ? inTopic : videos;
  const at = list.findIndex((v) => v.id === id);
  const video = list[at];
  const to = useCallback((next: string) => `/videos/${next}${topic === 'tout' ? '' : `?categorie=${topic}`}`, [topic]);

  const [way, setWay] = useState(1);
  const step = (by: 1 | -1) => {
    const next = list[at + by];
    if (!next) return;
    setWay(by);
    play('swipe');
    navigate(to(next.id), { replace: true });
  };
  const go = useRef(step);
  useEffect(() => {
    go.current = step;
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement | null)?.closest('input, textarea, select')) return;
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      e.preventDefault();
      go.current(e.key === 'ArrowDown' ? 1 : -1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  // Molette sur la vidéo : la suivante ou la précédente.
  const stage = useRef<HTMLDivElement>(null);
  const found = !!video;
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    let until = 0;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      e.preventDefault();
      if (Math.abs(e.deltaY) < 12 || Date.now() < until) return;
      until = Date.now() + WHEEL_LOCK_MS;
      go.current(e.deltaY > 0 ? 1 : -1);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [found]);

  if (!video) {
    return (
      <div data-night className="min-h-dvh bg-night">
        <Header />
        <main className="mx-auto max-w-[720px] px-12 pt-24" style={{ '--color-leaf': 'var(--color-sun)', '--color-leaf-wash': 'var(--color-sun-wash)', '--color-on-leaf': 'var(--color-on-sun)' } as CSSProperties}>
          {pubs === 'loading' ? <p aria-busy="true" className="text-center text-[16px] text-fg-dim">{v.loadingVideo}</p> : <EmptyState icon={<IoHeartOutline size={40} />} title={v.notFoundTitle} body={v.notFoundBody} cta={v.seeVideos} onPress={() => navigate('/videos')} />}
        </main>
      </div>
    );
  }
  const arrow = 'grid h-14 w-14 place-items-center rounded-full bg-white/[0.08] text-fg transition-colors hover:bg-sun hover:text-on-sun disabled:opacity-25 disabled:hover:bg-white/[0.08] disabled:hover:text-fg';
  return (
    <div data-night className="relative flex h-dvh min-h-[600px] flex-col overflow-hidden bg-night">
      {/* La lumière de la pièce vient de la vidéo. */}
      <AnimatePresence initial={false}>
        {video.posterUrl && <motion.img key={video.id} src={video.posterUrl} alt="" aria-hidden initial={{ opacity: 0 }} animate={{ opacity: 0.3 }} exit={{ opacity: 0 }} transition={{ duration: 0.8 }} className="pointer-events-none absolute inset-0 h-full w-full scale-125 object-cover blur-[80px] saturate-150" />}
      </AnimatePresence>
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-night/55" />
      <Header wide />
      <main className="relative mx-auto grid min-h-0 w-full max-w-[1640px] flex-1 grid-cols-[auto_56px_minmax(0,1fr)] gap-7 px-12 py-7 xl:grid-cols-[minmax(230px,300px)_auto_56px_minmax(0,1fr)]">
        <UpNext list={list} current={video.id} to={to} />
        <div ref={stage} className="relative h-full min-h-0" style={{ aspectRatio: '9 / 16', maxWidth: '40vw' }}>
          <AnimatePresence initial={false}>
            <motion.div key={video.id} className="absolute inset-0" initial={{ y: way * 90, opacity: 0, scale: 0.97 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.97 }} transition={{ type: 'spring', stiffness: 260, damping: 30 }}>
              <Player video={video} onSeen={() => see(video.id)} onLike={() => { play('pop'); if (!likes.includes(video.id)) toggleLike(video.id); }} />
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="flex flex-col justify-center gap-3.5">
          <button type="button" aria-label={v.prevVideo} disabled={at === 0} onClick={() => step(-1)} className={arrow}><IoArrowUp size={24} /></button>
          <button type="button" aria-label={v.nextVideo} disabled={at === list.length - 1} onClick={() => step(1)} className={arrow}><IoArrowDown size={24} /></button>
        </div>
        <Story key={video.id} video={video} />
      </main>
    </div>
  );
}
