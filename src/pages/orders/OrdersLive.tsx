import { NavLink, useLocation, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { PageShell } from '../../components/PageShell';
import { EmptyCrate, OrderScene } from '../../components/suivi/OrderScene';
import { CourierBlock, CourierNote, Collapsible, RatingSheet, StepDots } from '../../components/suivi/ui';
import { useStore } from '../../store/StoreContext';
import { sendCourierNote, sendReview } from '../../lib/follow';
import { isLive, rankOf, sceneOf, stepTitle } from '../../lib/suivi/model';
import { isOnLivePage, useOrderItems, type OrderItem } from './items';

/**
 * Commande en cours (`/commandes/en-cours/:id`, § 2.2) : la scène (520×650, à gauche), puis le
 * titre d'étape, la ligne d'étapes, le livreur (« En route »), le détail repliable. Plusieurs
 * commandes en cours : des cartes au-dessus, une scène par commande.
 * Une commande livrée reste ici 24 h (scène « Livrée »), puis ne figure plus qu'à l'historique.
 */

const shortDate = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
};

export function OrdersTabs({ live, past }: { live: number; past: number }) {
  const { pathname } = useLocation();
  const history = pathname.startsWith('/commandes/historique');
  const tab = 'inline-flex h-11 items-center gap-2 rounded-full px-5 text-[16px] font-extrabold transition-colors';
  return (
    <nav aria-label="Commandes" className="flex gap-1.5 rounded-full border border-line bg-surface p-1.5">
      <NavLink to="/commandes" aria-current={history ? undefined : 'page'} className={`${tab} ${history ? 'text-fg-dim hover:text-fg' : 'bg-leaf text-on-leaf'}`}>
        En cours {live > 0 && <span className="tabular-nums opacity-80">{live}</span>}
      </NavLink>
      <NavLink to="/commandes/historique" className={`${tab} ${history ? 'bg-leaf text-on-leaf' : 'text-fg-dim hover:text-fg'}`}>
        Historique {past > 0 && <span className="tabular-nums opacity-80">{past}</span>}
      </NavLink>
    </nav>
  );
}

function LiveCards({ items, current }: { items: OrderItem[]; current: string }) {
  const navigate = useNavigate();
  return (
    <div className="-mx-2 mb-8 flex snap-x gap-3 overflow-x-auto px-2 pb-2" aria-label="Commandes en cours">
      {items.map((o) => {
        const selected = o.ref === current;
        return (
          <button
            key={o.ref}
            type="button"
            data-press="card"
            aria-pressed={selected}
            onClick={() => navigate(`/commandes/en-cours/${encodeURIComponent(o.ref)}`, { replace: true })}
            className={`flex w-[300px] shrink-0 snap-start items-center gap-4 rounded-card border p-3.5 text-left transition-colors ${selected ? 'border-leaf/60 bg-leaf-wash/40' : 'border-line bg-surface hover:border-line-strong'}`}
          >
            <span className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-[14px] bg-white/[0.06]">
              <img src={o.thumb} alt="" className="h-12 w-12 object-contain" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[16px] font-extrabold text-fg">{o.pro ? 'Demande' : 'Commande'} {o.ref}</span>
              <span className="block truncate text-[15px] text-fg-dim">{o.pro && o.status === 'attente' ? (o.stageLabel ?? 'Demande en cours') : stepTitle(o.status, o.transport, o.pro)}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function OrdersLive() {
  const { isPro, account } = useStore();
  const navigate = useNavigate();
  const { id } = useParams();
  const items = useOrderItems();
  const live = items.filter((o) => isOnLivePage(o)).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const past = items.filter((o) => !isLive(o.status));
  const wanted = id ? items.find((o) => o.ref === id) : undefined;
  const order = wanted ?? live[0];
  const title = isPro ? 'Mes demandes envoyées' : 'Mes commandes';
  const tabs = <OrdersTabs live={live.length} past={past.length} />;

  if (!order) {
    return (
      <PageShell poster title={title} actions={tabs}>
        <div className="grid grid-cols-[520px_minmax(0,1fr)] items-center gap-14">
          <EmptyCrate className="w-[520px] rounded-[28px]" />
          <div>
            <h2 className="text-[34px] font-extrabold leading-tight text-fg">Aucune commande en cours</h2>
            <p className="mt-3 max-w-[460px] text-[17px] leading-[1.6] text-fg-dim">{isPro ? 'Vos demandes suivies par notre équipe apparaîtront ici, étape par étape.' : 'Votre prochaine commande apparaîtra ici, de la validation à la livraison.'}</p>
            <button type="button" onClick={() => navigate('/')} className="mt-7 h-[54px] rounded-full bg-leaf px-8 text-[17px] font-extrabold text-on-leaf hover:brightness-110">
              Découvrir le catalogue
            </button>
            {past.length > 0 && (
              <p className="mt-5 text-[16px] text-fg-dim">
                Vos commandes passées sont dans l'<NavLink to="/commandes/historique" className="font-bold text-leaf underline underline-offset-4">historique</NavLink>.
              </p>
            )}
          </div>
        </div>
      </PageShell>
    );
  }

  const spec = sceneOf(order.status, order.transport);
  const t = order.tracked;
  const notice = t?.notifications.filter((n) => n.status === order.status).at(-1)?.message;
  const noteEditable = !!t?.canNote && rankOf(order.status) >= 0 && rankOf(order.status) < rankOf('expediee');
  const heading = order.pro && order.status === 'attente' ? (order.stageLabel ?? stepTitle(order.status, order.transport, true)) : stepTitle(order.status, order.transport, order.pro);

  return (
    <PageShell poster title={title} actions={tabs}>
      {live.length > 1 && <LiveCards items={live} current={order.ref} />}
      <div className="grid grid-cols-[520px_minmax(0,1fr)] items-start gap-14">
        <OrderScene spec={spec} wares={order.wares} seed={order.ref} fresh={order.fresh} className="w-[520px] rounded-[28px] shadow-[0_30px_80px_rgba(0,0,0,0.45)]" />
        <div className="min-w-0 pt-2">
          <p className="text-[15px] font-bold uppercase tracking-[0.08em] text-fg-faint">
            {order.pro ? 'Demande' : 'Commande'} {order.ref} · {shortDate(order.createdAt)}
          </p>
          <motion.h2 key={`${order.ref}:${order.status}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }} className="mt-2 text-[40px] font-extrabold leading-[1.1] text-fg" data-step-title>
            {heading}
          </motion.h2>
          {notice && <p className="mt-3 max-w-[560px] text-[17px] leading-[1.6] text-fg-dim">{notice}</p>}
          {order.status === 'annulee' ? (
            <p className="mt-8 text-[17px] font-bold text-fg-dim">Cette commande est annulée.</p>
          ) : (
            <div className="mt-9">
              <StepDots status={order.status} transport={order.transport} times={order.times} />
            </div>
          )}
          {order.status === 'expediee' && t?.courier && (
            <div className="mt-8">
              <CourierBlock courier={t.courier} etaMin={t.etaMin} />
            </div>
          )}
          <div className="mt-8">
            <Collapsible title={order.pro ? 'Détail de la demande' : 'Détail de la commande'}>
              <ul className="space-y-2.5">
                {order.lines.map((l) => (
                  <li key={l.key} className="flex items-baseline justify-between gap-4 text-[16px]">
                    <span className="text-fg-dim">{l.text}</span>
                    <span className="shrink-0 font-bold tabular-nums text-fg">{l.amount}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex items-baseline justify-between border-t border-line pt-4">
                <span className="text-[16px] font-bold text-fg-dim">Total</span>
                <span className="text-[22px] font-extrabold tabular-nums text-fg">{order.total}</span>
              </div>
              <dl className="mt-4 space-y-1.5 text-[15px]">
                {order.facts.map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4">
                    <dt className="text-fg-faint">{k}</dt>
                    <dd className="text-right font-semibold text-fg">{v}</dd>
                  </div>
                ))}
              </dl>
              {order.note && <p className="mt-4 text-[16px] text-fg-dim">« {order.note} »</p>}
              {t?.canNote && !order.pro && account && (
                <CourierNote key={order.ref} initial={t.courierNote ?? ''} editable={noteEditable} onSave={(text) => sendCourierNote(account?.id ?? '', order.ref, text)} />
              )}
            </Collapsible>
          </div>
        </div>
      </div>
      {order.status === 'livree' && t?.canNote && !t.review && !order.pro && account && <RatingSheet key={order.ref} reference={order.ref} account={account?.id ?? ''} onSend={(stars, comment) => sendReview(account?.id ?? '', order.ref, stars, comment)} />}
    </PageShell>
  );
}
