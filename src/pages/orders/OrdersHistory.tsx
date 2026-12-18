import { useNavigate, useSearchParams } from 'react-router-dom';
import { IoChevronBack, IoChevronForward, IoRefresh } from 'react-icons/io5';
import { PageShell } from '../../components/PageShell';
import { useStore } from '../../store/StoreContext';
import { isLive } from '../../lib/suivi/model';
import { OrdersTabs } from './OrdersLive';
import { isOnLivePage, useOrderItems } from './items';
import { useT } from '../../i18n';

/**
 * Historique (`/commandes/historique`, § 2.1) : une ligne compacte par commande livrée ou
 * annulée, la plus récente en premier, 20 par page. Aucune barre d'étapes ici.
 */

const PAGE = 20;
const day = (iso: string, locale: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString(locale, { day: 'numeric', month: 'short' });
};

export function OrdersHistory() {
  const { isPro } = useStore();
  const { t, fmt } = useT();
  const w = t.orders;
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const items = useOrderItems();
  const past = items.filter((o) => !isLive(o.status)).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const live = items.filter((o) => isOnLivePage(o));
  const pages = Math.max(1, Math.ceil(past.length / PAGE));
  const page = Math.min(pages, Math.max(1, Number(params.get('page')) || 1));
  const shown = past.slice((page - 1) * PAGE, page * PAGE);
  const title = isPro ? w.myRequests : w.myOrders;

  return (
    <PageShell poster scene="historique" title={title} actions={<OrdersTabs live={live.length} past={past.length} />}>
      {past.length === 0 ? (
        <p className="py-16 text-center text-[17px] text-fg-dim">{isPro ? w.noPastPro : w.noPast}</p>
      ) : (
        // Toute la largeur du contenu, alignée sur le titre ; produits détourés sans cadre.
        <ul className="divide-y divide-line overflow-hidden rounded-card border border-line bg-surface" aria-label={w.historyLabel}>
          {shown.map((o) => {
            const cancelled = o.status === 'annulee';
            return (
              <li key={o.ref} className="flex items-center gap-6 px-6 py-4" data-history-row>
                <button type="button" onClick={() => navigate(`/commandes/en-cours/${encodeURIComponent(o.ref)}`)} className="flex min-w-0 flex-1 items-center gap-5 text-start" aria-label={o.pro ? w.viewRequest(o.ref) : w.viewOrder(o.ref)}>
                  <span className={`flex w-[188px] shrink-0 items-center ${cancelled ? 'opacity-50 grayscale' : ''}`} aria-hidden>
                    {(o.wares.length ? o.wares.slice(0, 4).map((w) => w.src) : [o.thumb]).map((src, k) => (
                      <img key={k} src={src} alt="" loading="lazy" className={`h-14 w-14 object-contain drop-shadow-[0_6px_10px_rgba(0,0,0,0.35)] ${k ? '-ms-3' : ''}`} />
                    ))}
                    {o.wares.length > 4 && <span className="ms-1 text-[14px] font-bold text-fg-faint">+{o.wares.length - 4}</span>}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-3">
                      <span className="truncate text-[17px] font-extrabold text-fg">{o.pro ? w.request(o.ref) : w.order(o.ref)}</span>
                      {cancelled && <span className="shrink-0 rounded-full bg-white/[0.09] px-2.5 py-0.5 text-[13px] font-bold text-fg-dim">{o.pro ? w.tagNoFollowUp : w.tagCancelled}</span>}
                    </span>
                    <span className="mt-0.5 block text-[15px] text-fg-faint">{day(o.createdAt, fmt.locale)}</span>
                  </span>
                  <span className="shrink-0 text-[17px] font-extrabold tabular-nums text-fg">{o.total}</span>
                </button>
                {o.canReorder ? (
                  <button
                    type="button"
                    onClick={() => {
                      o.reorder();
                      navigate(isPro ? '/demande' : '/panier');
                    }}
                    className="inline-flex h-11 w-[168px] shrink-0 items-center justify-center gap-2 rounded-full border border-line-strong text-[15px] font-extrabold text-fg hover:bg-white/[0.06]"
                  >
                    <IoRefresh size={17} /> {w.reorder}
                  </button>
                ) : (
                  <span className="w-[168px] shrink-0" aria-hidden />
                )}
              </li>
            );
          })}
        </ul>
      )}
      {pages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-4">
          <button type="button" disabled={page <= 1} onClick={() => setParams({ page: String(page - 1) })} aria-label={w.prevPage} className="grid h-11 w-11 place-items-center rounded-full border border-line text-fg disabled:opacity-30">
            <IoChevronBack size={18} className="rtl:-scale-x-100" />
          </button>
          <span className="text-[16px] font-bold tabular-nums text-fg-dim">
            {page} / {pages}
          </span>
          <button type="button" disabled={page >= pages} onClick={() => setParams({ page: String(page + 1) })} aria-label={w.nextPage} className="grid h-11 w-11 place-items-center rounded-full border border-line text-fg disabled:opacity-30">
            <IoChevronForward size={18} className="rtl:-scale-x-100" />
          </button>
        </div>
      )}
    </PageShell>
  );
}
