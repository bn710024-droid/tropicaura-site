import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { IoClose, IoHeartOutline, IoPlay, IoSparklesOutline } from 'react-icons/io5';
import { PageShell } from '../components/PageShell';
import { ShelfCard } from '../components/desktop/ShelfCard';
import { EmptyState } from '../components/EmptyState';
import { useStore } from '../store/StoreContext';
import { flyToCart, OPEN_AFTER_PRESS_MS } from '../lib/flight';
import { useToast } from '../store/ToastContext';
import { fetchPublications, type Publications, type TeamVideo } from '../lib/follow';
import { REFRESH_MS } from '../lib/tower';

type Tab = 'favoris' | 'decouvrir';
const TABS: { id: Tab; label: string }[] = [
  { id: 'favoris', label: 'Mes favoris' },
  { id: 'decouvrir', label: 'Découvrir' },
];

const dateText = (iso: string) => {
  const d = new Date(`${iso}T12:00:00`);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
};

/** Sélecteur « Mes favoris | Découvrir », comme dans l'application ; l'onglet est dans l'adresse. */
function Switch({ tab, onChange }: { tab: Tab; onChange: (t: Tab) => void }) {
  return (
    <div role="tablist" aria-label="Favoris" className="relative flex rounded-full border border-line bg-surface p-1">
      {TABS.map((t) => {
        const on = t.id === tab;
        return (
          <button key={t.id} type="button" role="tab" aria-selected={on} onClick={() => onChange(t.id)} className={`relative h-11 rounded-full px-6 text-[16px] transition-colors ${on ? 'font-extrabold text-on-leaf' : 'font-bold text-fg-dim hover:text-fg'}`}>
            {on && <motion.span layoutId="favoris-onglet" className="absolute inset-0 rounded-full bg-leaf" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
            <span className="relative">{t.label}</span>
          </button>
        );
      })}
    </div>
  );
}

function Discover() {
  const { isPro } = useStore();
  const [pubs, setPubs] = useState<Publications | null | 'loading'>('loading');
  const [playing, setPlaying] = useState<TeamVideo | null>(null);
  useEffect(() => {
    let alive = true;
    const load = () => fetchPublications(isPro ? 'b2b' : 'b2c').then((p) => alive && setPubs((prev) => p ?? (prev === 'loading' ? null : prev)));
    load();
    const timer = window.setInterval(load, REFRESH_MS);
    return () => {
      alive = false;
      window.clearInterval(timer);
    };
  }, [isPro]);
  useEffect(() => {
    if (!playing) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setPlaying(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [playing]);

  if (pubs === 'loading') return <p className="text-[16px] text-fg-dim" aria-busy="true">Chargement des publications…</p>;
  if (pubs === null) return <EmptyState icon={<IoSparklesOutline size={40} />} title="Publications indisponibles" body="La connexion avec notre équipe ne répond pas pour le moment. Réessayez dans un instant." />;
  if (pubs.videos.length === 0 && pubs.photos.length === 0)
    return <EmptyState icon={<IoSparklesOutline size={40} />} title="Rien de neuf pour l'instant" body="Les vidéos et les photos de notre équipe (récoltes, campagnes, coulisses) apparaîtront ici dès leur publication." />;

  return (
    <div className="space-y-14">
      {pubs.videos.length > 0 && (
        <section aria-labelledby="videos-titre">
          <h2 id="videos-titre" className="font-display text-[28px] text-fg">Vidéos de l'équipe</h2>
          <div className="mt-6 grid grid-cols-3 gap-6">
            {pubs.videos.map((v) => (
              <button key={v.id} type="button" onClick={() => setPlaying(v)} className="card-hover group overflow-hidden rounded-card border border-line bg-surface text-left" aria-label={`Lire la vidéo : ${v.title}`}>
                <span className="relative block aspect-[9/12] overflow-hidden bg-black/40">
                  {v.posterUrl ? <img src={v.posterUrl} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /> : <video src={v.videoUrl} muted preload="metadata" className="h-full w-full object-cover" />}
                  <span className="absolute inset-0 grid place-items-center"><span className="grid h-16 w-16 place-items-center rounded-full bg-white/85 text-black transition group-hover:scale-110"><IoPlay size={26} /></span></span>
                </span>
                <span className="block p-5">
                  <span className="block text-[17px] font-extrabold text-fg">{v.title}</span>
                  {v.description && <span className="mt-1 block text-[16px] text-fg-dim">{v.description}</span>}
                  {v.publishedAt && <span className="mt-2 block text-[14px] text-fg-faint">{dateText(v.publishedAt)}</span>}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}
      {pubs.photos.length > 0 && (
        <section aria-labelledby="photos-titre">
          <h2 id="photos-titre" className="font-display text-[28px] text-fg">Photos</h2>
          <div className="mt-6 grid grid-cols-3 gap-6">
            {pubs.photos.map((p) => (
              <article key={p.id} className="overflow-hidden rounded-card border border-line bg-surface">
                <img src={p.images[0].url} alt={p.description || 'Photo de l’équipe'} loading="lazy" className="aspect-square w-full object-cover" />
                <div className="p-5">
                  {p.description && <p className="text-[16px] text-fg">{p.description}</p>}
                  <p className="mt-2 text-[14px] text-fg-faint">{[dateText(p.publishedAt), p.images.length > 1 ? `${p.images.length} photos` : ''].filter(Boolean).join(' · ')}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
      <AnimatePresence>
        {playing && (
          <motion.div className="fixed inset-0 z-[90] grid place-items-center bg-black/90 p-10" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="dialog" aria-modal="true" aria-label={playing.title}>
            <button type="button" onClick={() => setPlaying(null)} aria-label="Fermer" className="absolute right-8 top-8 grid h-12 w-12 place-items-center rounded-full bg-white/15"><IoClose size={22} /></button>
            <video src={playing.videoUrl} poster={playing.posterUrl || undefined} controls autoPlay className="max-h-full max-w-full rounded-2xl" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Favorites() {
  const { favorites, toggleFavorite, addToCart, formatsFor, isPro, catalog } = useStore();
  const toast = useToast();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  // « Découvrir » n'apparaît que si la tour a publié quelque chose : un onglet vide n'aide personne.
  const [hasPubs, setHasPubs] = useState(false);
  useEffect(() => {
    let alive = true;
    const load = () => fetchPublications(isPro ? 'b2b' : 'b2c').then((p) => alive && p && setHasPubs(p.videos.length + p.photos.length > 0));
    load();
    const timer = window.setInterval(load, REFRESH_MS);
    return () => {
      alive = false;
      window.clearInterval(timer);
    };
  }, [isPro]);
  const tab: Tab = hasPubs && params.get('vue') === 'decouvrir' ? 'decouvrir' : 'favoris';
  const list = favorites.map((id) => catalog.byId[id]).filter(Boolean);

  const onAdd = (id: string, source: Element | null) => {
    const product = catalog.byId[id];
    if (isPro || formatsFor(product).length > 0 || (product.wholesale?.length ?? 0) > 0) {
      window.setTimeout(() => navigate(`/produit/${id}`), OPEN_AFTER_PRESS_MS);
      return;
    }
    addToCart(id);
    flyToCart(source, product.image);
  };

  return (
    <PageShell title="Favoris" actions={hasPubs ? <Switch tab={tab} onChange={(t) => setParams(t === 'favoris' ? {} : { vue: t }, { replace: true })} /> : undefined}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
          {tab === 'decouvrir' ? (
            <Discover />
          ) : list.length === 0 ? (
            <EmptyState icon={<IoHeartOutline size={40} />} title="Aucun favori pour l'instant" body="Touchez le cœur d'un produit pour le retrouver ici." cta="Parcourir l'étal" onPress={() => navigate('/')} />
          ) : (
            // Même carte que l'accueil (une seule carte produit sur tout le site).
            <div className="grid grid-cols-4 gap-x-5 gap-y-2 xl:grid-cols-5">
              {/* AnimatePresence propre à la grille : celui des pages (initial={false}) bloquerait l'entrée des cartes (FadeInDown de l'application). */}
              <AnimatePresence>
                {list.map((p, i) => (
                  <ShelfCard key={p.id} p={p} index={i} fav isPro={isPro} onOpen={() => navigate(`/produit/${p.id}`)} onFav={() => toggleFavorite(p.id)} onAdd={(source) => onAdd(p.id, source)} />
                ))}
              </AnimatePresence>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </PageShell>
  );
}
