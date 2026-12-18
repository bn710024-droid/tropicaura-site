import { Link, useParams } from 'react-router-dom';
import { IoAlertCircleOutline, IoCheckmarkCircle, IoTimeOutline } from 'react-icons/io5';
import { PageShell } from '../components/PageShell';
import { useStore } from '../store/StoreContext';
import { money } from '../lib/format';
import { StepFrieze } from '../components/stage/StepFrieze';
import { useT } from '../i18n';

/** Après « Commander » : la référence, le contenu, et l'état réel de l'envoi à notre équipe. */
export function Success() {
  const { reference = '' } = useParams();
  const { orders, tracking } = useStore();
  const order = orders.find((o) => o.reference === reference);
  const tracked = tracking[reference];
  const { t } = useT();
  const c = t.checkout;
  const s = c.success;

  if (!order) {
    return (
      <PageShell title={s.notFoundTitle} lead={s.notFoundLead}>
        <Link to="/commandes" className="press inline-flex rounded-full bg-leaf px-6 py-3.5 text-[16px] font-extrabold text-on-leaf">{s.seeOrders}</Link>
      </PageShell>
    );
  }

  const state = order.sent ?? 'sent';
  const banner =
    state === 'failed'
      ? { icon: IoAlertCircleOutline, cls: 'border-danger/40 bg-danger-wash text-danger', text: s.failed }
      : state === 'pending'
        ? { icon: IoTimeOutline, cls: 'border-line bg-surface text-fg-dim', text: s.pending }
        : { icon: IoCheckmarkCircle, cls: 'border-leaf/40 bg-leaf-wash text-leaf', text: s.sent };

  return (
    <PageShell title={s.title} lead={<>{s.reference} <span className="font-bold text-fg">{order.reference}</span></>}>
      {/* Le suivi d'abord, comme l'espace commande de la vidéo de référence : les vraies étapes de la tour. */}
      {(tracked?.status ?? order.status) !== 'annulee' && (
        <section aria-label={s.tracking} className="mb-10 rounded-card border border-line bg-surface px-8 pb-7 pt-8">
          <StepFrieze
            status={tracked?.status ?? order.status}
            dateOf={(id) => (id === 'attente' ? order.createdAt : (tracked?.notifications.find((n) => n.status === id)?.at ?? (tracked?.status === id ? tracked.statusAt : '')))}
          />
        </section>
      )}
      <div className="grid grid-cols-[minmax(0,1fr)_380px] items-start gap-10">
        <section className="rounded-card border border-line bg-surface p-8">
          <h2 className="font-display text-[24px] text-fg">{s.yourOrder}</h2>
          <ul className="mt-4 space-y-3">
            {order.lines.map((l) => (
              <li key={l.id} className="flex items-baseline justify-between gap-4 text-[16px]">
                <span className="text-fg-dim">{l.qtyText} · {l.name}{l.formatLabel ? ` (${l.formatLabel})` : ''}</span>
                <span className="shrink-0 font-bold tabular-nums text-fg">{money(l.lineTotal, l.currency)}</span>
              </li>
            ))}
            {(order.gifts ?? []).map((g) => (
              <li key={g.promoId} className="flex items-baseline justify-between gap-4 text-[16px]"><span className="text-fg-dim">{c.gift(g.qty, g.name, '')}</span><span className="shrink-0 font-bold text-leaf">{c.giftFree}</span></li>
            ))}
            {!!order.transportOffered && <li className="flex items-baseline justify-between gap-4 text-[16px]"><span className="text-fg-dim">{c.delivery}</span><span className="shrink-0 font-bold text-leaf">{c.deliveryFree}</span></li>}
          </ul>
          <div className="mt-5 border-t border-line pt-4">
            {order.totalsByCurrency.map((tt) => (
              <div key={tt.currency} className="flex items-baseline justify-between">
                <span className="text-[16px] font-bold text-fg-dim">{c.total}</span>
                <span className="text-[26px] font-extrabold tabular-nums text-fg">{money(tt.amount, tt.currency)}</span>
              </div>
            ))}
          </div>
        </section>
        <aside className="space-y-4">
          <p className={`flex items-start gap-3 rounded-card border p-5 text-[16px] leading-[1.55] ${banner.cls}`} role="status">
            <banner.icon size={22} className="mt-0.5 shrink-0" />
            <span>{banner.text}</span>
          </p>
          {order.country === 'SN' && (
            <p className="rounded-card border border-line bg-surface p-5 text-[16px] leading-[1.55] text-fg-dim">
              {order.location ? s.withLocation : s.withoutLocation}
            </p>
          )}
          <Link to={`/commandes?ref=${encodeURIComponent(order.reference)}`} className="press flex w-full justify-center rounded-full bg-leaf px-6 py-4 text-[16px] font-extrabold text-on-leaf">{s.follow}</Link>
        </aside>
      </div>
    </PageShell>
  );
}
