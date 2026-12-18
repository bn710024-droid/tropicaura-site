import { useRef, useState, type CSSProperties } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { IoChatbubbleOutline, IoChevronBack, IoChevronForward, IoHeart, IoHeartOutline, IoPlay } from 'react-icons/io5';
import { EmptyState } from '../components/EmptyState';
import { Header } from '../components/Header';
import { CommentsPanel } from '../components/videos/CommentsPanel';
import type { TeamPhotoPost, TeamVideo } from '../lib/follow';
import { CONTAINER } from '../lib/layout';
import { useReactions } from '../lib/reactions';
import { play } from '../lib/sounds';
import { clock, dateText, filterLabel, FILTERS, topicFilter, topicName, usePublications } from '../lib/videos';
import { useT } from '../i18n';

/** Vignette qui s'anime sous la souris : la vidéo démarre, muette, et s'arrête quand on la quitte. */
function Moving({ video, on }: { video: TeamVideo; on: boolean }) {
  return (
    <>
      {video.posterUrl ? <img src={video.posterUrl} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" /> : <video src={`${video.videoUrl}#t=0.1`} muted preload="metadata" className="absolute inset-0 h-full w-full object-cover" />}
      {on && <video src={video.videoUrl} muted loop playsInline autoPlay className="absolute inset-0 h-full w-full object-cover" />}
    </>
  );
}

function Card({ video, index, to }: { video: TeamVideo; index: number; to: string }) {
  const [on, setOn] = useState(false);
  const { t } = useT();
  return (
    <motion.li layout initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ type: 'spring', stiffness: 260, damping: 28, delay: Math.min(index, 6) * 0.04 }}>
      <Link to={to} data-press="card" onMouseEnter={() => setOn(true)} onMouseLeave={() => setOn(false)} onFocus={() => setOn(true)} onBlur={() => setOn(false)} aria-label={t.videos.watchTitle(video.title)} className="group block outline-none">
        <span className="relative block aspect-[4/5] overflow-hidden rounded-[20px] bg-white/[0.05] ring-1 ring-sun-line transition-[transform,box-shadow] duration-300 group-hover:-translate-y-1.5 group-hover:shadow-[0_26px_50px_-18px_rgba(255,150,40,0.45)] group-hover:ring-2 group-hover:ring-sun group-focus-visible:ring-2 group-focus-visible:ring-sun">
          <Moving video={video} on={on} />
          <span className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/70 to-transparent" />
          {video.durationSec > 0 && <span className="absolute bottom-3 end-3.5 text-[14px] font-bold tabular-nums text-fg">{clock(video.durationSec)}</span>}
        </span>
        <span className="mt-3.5 line-clamp-2 block text-[17px] font-bold leading-[1.35] text-fg">{video.title}</span>
        <span className="mt-1 block text-[14px] text-fg-faint">{[topicName(video.topic), dateText(video.publishedAt)].filter(Boolean).join(' · ')}</span>
      </Link>
    </motion.li>
  );
}

/** Hauteur de la une. La largeur de la vidéo s'en déduit : Safari ne la calcule pas dans une colonne automatique. */
const FEATURED_H = 'max(500px, min(78vh, 680px))';
const FEATURED_W = `calc((${FEATURED_H} - 128px) * 9 / 16)`;

/** À la une : la dernière vidéo. Son image donne sa lumière à la page, la vidéo joue en vertical à droite. */
function Featured({ video }: { video: TeamVideo }) {
  const name = topicName(video.topic);
  const { t } = useT();
  const v = t.videos;
  return (
    <section aria-label={v.featured} className="relative -mt-[76px] overflow-hidden">
      <div aria-hidden className="absolute inset-0 [mask-image:linear-gradient(180deg,#000_55%,transparent)]">
        {video.posterUrl && <img src={video.posterUrl} alt="" className="h-full w-full scale-110 object-cover opacity-60 blur-[34px] saturate-[1.25]" />}
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(18,13,8,0.9),rgba(18,13,8,0.45)_55%,rgba(18,13,8,0.2))]" />
      </div>
      <div className={`${CONTAINER} relative grid items-center gap-14 pb-6 pt-[104px]`} style={{ height: FEATURED_H, gridTemplateColumns: `minmax(0, 1fr) ${FEATURED_W}` }}>
        <div className="max-w-[620px]">
          <p className="inline-flex h-9 items-center rounded-full bg-sun-wash px-4 text-[14px] font-extrabold uppercase tracking-[0.08em] text-sun">{name ? v.featuredTopic(name) : v.featured}</p>
          <h1 className="mt-5 line-clamp-3 font-display text-[clamp(44px,4.8vw,72px)] font-semibold leading-[1.06] tracking-[-0.02em] pb-2 [text-wrap:balance] text-fg">{video.title}</h1>
          {video.description && <p className="mt-5 line-clamp-2 max-w-[520px] text-[19px] leading-[1.5] text-fg/85">{video.description}</p>}
          <Link to={`/videos/${video.id}`} className="press mt-8 inline-flex h-14 items-center gap-3 rounded-full bg-sun px-8 text-[17px] font-extrabold text-on-sun">
            <IoPlay size={20} /> {v.watch}
          </Link>
        </div>
        <Link to={`/videos/${video.id}`} data-press="card" aria-hidden tabIndex={-1} className="relative block h-full overflow-hidden rounded-[26px] bg-black ring-1 ring-white/15 shadow-[0_40px_90px_-30px_rgba(0,0,0,0.85)]">
          <Moving video={video} on />
          {video.durationSec > 0 && <span className="absolute bottom-4 end-4 rounded-full bg-black/55 px-3 py-1 text-[14px] font-bold tabular-nums text-fg">{clock(video.durationSec)}</span>}
        </Link>
      </div>
    </section>
  );
}

/** Une publication photo : ses images défilent, J'aime et commentaires dessous. */
function PhotoCard({ post }: { post: TeamPhotoPost }) {
  const { likes, toggleLike, comments, see } = useReactions();
  const [at, setAt] = useState(0);
  const [talk, setTalk] = useState(false);
  const row = useRef<HTMLDivElement>(null);
  const { t, dir } = useT();
  const v = t.videos;
  // De droite à gauche, le défilement horizontal compte en négatif.
  const sign = dir === 'rtl' ? -1 : 1;
  const liked = likes.includes(post.id);
  const count = new Set([...(comments[post.id] ?? []), ...post.comments].map((c) => c.id)).size;
  const go = (i: number) => row.current?.scrollTo({ left: sign * i * row.current.clientWidth, behavior: 'smooth' });
  const arrow = 'absolute top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-black/55 text-fg opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 disabled:hidden';
  return (
    <motion.article onViewportEnter={() => see(post.id)} viewport={{ once: true, amount: 0.6 }} className="overflow-hidden rounded-[24px] bg-sun-sheet ring-1 ring-sun-line">
      <div className="group relative">
        <div ref={row} data-swipe="own" onScroll={(e) => setAt(Math.round(Math.abs(e.currentTarget.scrollLeft) / Math.max(1, e.currentTarget.clientWidth)))} className="no-scrollbar flex aspect-square snap-x snap-mandatory overflow-x-auto">
          {post.images.map((img, i) => (
            <img key={img.url} src={img.url} alt={v.photoAlt(post.description || v.teamPhoto, i + 1, post.images.length)} loading="lazy" className="h-full w-full shrink-0 snap-center object-cover" />
          ))}
        </div>
        {post.images.length > 1 && (
          <>
            <button type="button" aria-label={v.prevPhoto} disabled={at === 0} onClick={() => go(at - 1)} className={`${arrow} start-3`}><IoChevronBack size={20} className="rtl:-scale-x-100" /></button>
            <button type="button" aria-label={v.nextPhoto} disabled={at === post.images.length - 1} onClick={() => go(at + 1)} className={`${arrow} end-3`}><IoChevronForward size={20} className="rtl:-scale-x-100" /></button>
            <span className="absolute end-3 top-3 rounded-full bg-black/60 px-3 py-1 text-[14px] font-bold tabular-nums">{at + 1}/{post.images.length}</span>
          </>
        )}
      </div>
      <div className="p-5">
        {post.description && <p className="text-[16px] leading-[1.5] text-fg">{post.description}</p>}
        <div className="mt-3 flex items-center gap-2">
          <button type="button" aria-pressed={liked} aria-label={liked ? v.unlike : v.likePost} onClick={() => { if (!liked) play('pop'); toggleLike(post.id); }} className="grid h-11 w-11 place-items-center rounded-full bg-white/[0.06] hover:bg-white/[0.12]">
            {liked ? <IoHeart size={21} className="text-heart" /> : <IoHeartOutline size={21} />}
          </button>
          <button type="button" aria-expanded={talk} aria-label={v.comments} onClick={() => setTalk((v) => !v)} className="flex h-11 min-w-11 items-center justify-center gap-2 rounded-full bg-white/[0.06] px-3 text-[15px] font-bold tabular-nums hover:bg-white/[0.12]">
            <IoChatbubbleOutline size={20} />{count > 0 && count}
          </button>
          <span className="ms-auto text-[14px] text-fg-faint">{dateText(post.publishedAt)}</span>
        </div>
        {talk && <div className="mt-4"><CommentsPanel id={post.id} others={post.comments} /></div>}
      </div>
    </motion.article>
  );
}

/** Page « Vidéos » : la dernière en grand, les filtres, toutes les autres, puis les photos de l'équipe. */
export function VideosPage() {
  const pubs = usePublications();
  const [params, setParams] = useSearchParams();
  const topic = topicFilter(params.get('categorie'));
  const ready = pubs !== 'loading' && pubs !== null;
  const videos = ready ? pubs.videos : [];
  const photos = ready ? pubs.photos : [];
  const shown = videos.filter((v) => topic === 'tout' || v.topic === topic);
  const suffix = topic === 'tout' ? '' : `?categorie=${topic}`;
  const { t } = useT();
  const v = t.videos;
  return (
    <div data-night className="min-h-dvh bg-night">
      <Header overHero={videos.length > 0} />
      {videos.length > 0 && <Featured video={videos[0]} />}
      <main className={`${CONTAINER} relative pb-28 ${videos.length > 0 ? 'pt-6' : 'pt-16'}`} style={{ '--color-leaf': 'var(--color-sun)', '--color-leaf-wash': 'var(--color-sun-wash)', '--color-on-leaf': 'var(--color-on-sun)' } as CSSProperties}>
        {videos.length === 0 && <h1 className="font-display text-[52px] font-semibold text-fg">{v.title}</h1>}
        {pubs === 'loading' && <p aria-busy="true" className="mt-8 text-[16px] text-fg-dim">{v.loading}</p>}
        {pubs === null && <EmptyState icon={<IoPlay size={40} />} title={v.unavailableTitle} body={v.unavailableBody} />}
        {ready && videos.length + photos.length === 0 && <EmptyState icon={<IoPlay size={40} />} title={v.emptyTitle} body={v.emptyBody} />}
        {videos.length > 0 && (
          <section aria-label={v.allVideos}>
            <div className="flex flex-wrap gap-3" role="radiogroup" aria-label={v.category}>
              {FILTERS.map((f) => {
                const on = f === topic;
                return (
                  <button key={f} type="button" role="radio" aria-checked={on} onClick={() => { play('select'); setParams(f === 'tout' ? {} : { categorie: f }, { replace: true }); }} className={`h-12 rounded-full px-6 text-[16px] transition-colors ${on ? 'bg-sun font-extrabold text-on-sun' : 'bg-white/[0.06] font-bold text-fg hover:bg-white/[0.12]'}`}>
                    {filterLabel(f)}
                  </button>
                );
              })}
            </div>
            <ul className="mt-8 grid grid-cols-4 gap-x-6 gap-y-10 xl:grid-cols-5">
              <AnimatePresence mode="popLayout" initial={false}>
                {shown.map((v, i) => <Card key={v.id} video={v} index={i} to={`/videos/${v.id}${suffix}`} />)}
              </AnimatePresence>
            </ul>
            {shown.length === 0 && <p className="py-16 text-center text-[17px] text-fg-dim">{v.emptyTopic}</p>}
          </section>
        )}
        {photos.length > 0 && (
          <section aria-labelledby="photos-titre" className="mt-20">
            <h2 id="photos-titre" className="font-display text-[34px] font-semibold text-fg">{v.photos}</h2>
            <div className="mt-7 grid grid-cols-2 items-start gap-6 xl:grid-cols-3">
              {photos.map((p) => <PhotoCard key={p.id} post={p} />)}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
