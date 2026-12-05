import { useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { IoCheckmark, IoDocumentTextOutline, IoReceiptOutline } from 'react-icons/io5';
import { PageShell } from '../components/PageShell';
import { EmptyState } from '../components/EmptyState';
import { useStore } from '../store/StoreContext';
import { money } from '../lib/format';
import { COUNTRIES } from '../lib/countries';
import { ORDER_STEPS, type Tracked, type TrackedStatus } from '../lib/follow';
import type { Order, ProRequest } from '../lib/types';

/**
 * Commandes (particuliers) et demandes (pros) : la liste à gauche, le suivi de celle qui est
 * choisie à droite (référence dans l'adresse, `?ref=`). Statuts et dates : ceux de la tour, réglés
 * par l'équipe ; tant que la tour n'a rien renvoyé, ce que le site savait à l'envoi.
 */

const STEPS = ORDER_STEPS;
const STATUS_LABEL: Record<TrackedStatus, string> = {
  attente: 'En validation',
  confirmee: 'Confirmée',
  preparation: 'En préparation',
  expediee: 'Expédiée',
  livree: 'Livrée',
  annulee: 'Annulée',
};

const PRO_LABEL: Record<ProRequest['status'], string> = {
  interet: 'Intérêt envoyé',
  contacte: 'Contacté',
  discussion: 'En discussion',
  contrat: 'Contrat conclu',
  preparation: 'En préparation',
  livraison: 'En livraison',
  livree: 'Livrée',
  annulee: 'Sans suite',
};

type Tone = 'leaf' | 'danger' | 'default';
const toneOf = (s?: TrackedStatus): Tone => (s === 'livree' ? 'leaf' : s === 'annulee' ? 'danger' : 'default');

const when = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
};
const day = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
};

function StatusPill({ text, tone }: { text: string; tone: Tone }) {
  const cls = tone === 'leaf' ? 'bg-leaf-wash text-leaf' : tone === 'danger' ? 'bg-danger-wash text-danger' : 'bg-white/[0.07] text-fg-dim';
  return <span className={`shrink-0 rounded-full px-3 py-1 text-[14px] font-bold ${cls}`}>{text}</span>;
}

/** Carte de la liste, sélectionnable ; la carte choisie prend le vert de la marque. */
function ListItem({ selected, onSelect, title, meta, status, tone }: { selected: boolean; onSelect: () => void; title: string; meta: string; status: string; tone: Tone }) {
  return (
    <button type="button" onClick={onSelect} aria-pressed={selected} className={`w-full rounded-card border p-5 text-left transition-colors ${selected ? 'border-leaf/60 bg-leaf-wash/40' : 'border-line bg-surface hover:border-line-strong'}`}>
      <span className="flex items-center justify-between gap-4">
        <span className="text-[17px] font-extrabold text-fg">{title}</span>
        <StatusPill text={status} tone={tone} />
      </span>
      <span className="mt-1.5 block text-[16px] text-fg-dim">{meta}</span>
    </button>
  );
}

function Timeline({ status, tracked, createdAt }: { status: TrackedStatus; tracked?: Tracked; createdAt: string }) {
  const reached = STEPS.findIndex((s) => s.id === status);
  const dateOf = (id: TrackedStatus) => (id === 'attente' ? createdAt : (tracked?.notifications.find((n) => n.status === id)?.at ?? (tracked?.status === id ? tracked.statusAt : '')));
  return (
    <ol className="mt-3">
      {STEPS.map((s, i) => {
        const done = i <= reached;
        const at = done ? dateOf(s.id) : '';
        const note = tracked?.notifications.find((n) => n.status === s.id);
        return (
          // Étapes en cascade, le trait vert se remplit d'une étape à l'autre (vidéo de référence).
          <motion.li key={s.id} className="relative flex gap-4 pb-6 last:pb-0" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0, transition: { delay: 0.08 * i, duration: 0.4, ease: [0.22, 1, 0.36, 1] } }}>
            {i < STEPS.length - 1 && <span aria-hidden className="absolute left-[13px] top-7 h-[calc(100%-20px)] w-0.5 bg-line-strong" />}
            {i < reached && <motion.span aria-hidden className="absolute left-[13px] top-7 h-[calc(100%-20px)] w-0.5 origin-top bg-leaf" initial={{ scaleY: 0 }} animate={{ scaleY: 1, transition: { delay: 0.15 + 0.08 * i, duration: 0.35, ease: 'easeOut' } }} />}
            <span className={`relative grid h-7 w-7 shrink-0 place-items-center rounded-full ${done ? 'bg-leaf text-on-leaf' : 'border-2 border-line-strong bg-bg'}`}>{done && <IoCheckmark size={16} />}</span>
            <div className="min-w-0 pt-0.5">
              <p className={`text-[16px] ${i === reached ? 'font-extrabold text-fg' : done ? 'font-bold text-fg' : 'font-semibold text-fg-faint'}`}>{s.label}</p>
              {at && <p className="text-[14px] text-fg-faint">{when(at)}</p>}
              {note?.message && <p className="mt-1 text-[15px] text-fg-dim">{note.message}</p>}
            </div>
          </motion.li>
        );
      })}
    </ol>
  );
}

function OrderDetail({ order, tracked }: { order: Order; tracked?: Tracked }) {
  const status = tracked?.status ?? order.status;
  const country = COUNTRIES.find((c) => c.code === order.country)?.name ?? order.country;
  return (
    <>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[14px] font-bold uppercase tracking-[0.08em] text-fg-faint">Commande</p>
          <h2 className="mt-1 font-display text-[28px] leading-tight text-fg">{order.reference}</h2>
          <p className="mt-1 text-[15px] text-fg-faint">Passée le {when(order.createdAt)}</p>
        </div>
        <StatusPill text={STATUS_LABEL[status]} tone={toneOf(status)} />
      </div>
      <div className="mt-7 grid grid-cols-2 gap-10">
        <div>
          <h3 className="text-[16px] font-extrabold text-fg">Suivi</h3>
          {status === 'annulee' ? <p className="mt-3 text-[16px] text-danger">Commande annulée{tracked?.statusAt ? ` le ${when(tracked.statusAt)}` : ''}.</p> : <Timeline status={status} tracked={tracked} createdAt={order.createdAt} />}
        </div>
        <div>
          <h3 className="text-[16px] font-extrabold text-fg">Articles</h3>
          <ul className="mt-3 space-y-2.5">
            {order.lines.map((l) => (
              <li key={l.id} className="flex items-baseline justify-between gap-3 text-[16px]">
                <span className="text-fg-dim">{l.qtyText} · {l.name}{l.formatLabel ? ` (${l.formatLabel})` : ''}</span>
                <span className="shrink-0 font-bold tabular-nums text-fg">{money(l.lineTotal, l.currency)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 border-t border-line pt-4">
            {order.transportCost > 0 && (
              <div className="flex justify-between text-[16px] text-fg-dim"><span>Transport</span><span className="tabular-nums">{money(order.transportCost, order.totalsByCurrency[0]?.currency ?? 'EUR')}</span></div>
            )}
            {order.totalsByCurrency.map((t) => (
              <div key={t.currency} className="mt-1 flex items-baseline justify-between"><span className="text-[16px] font-bold text-fg-dim">Total</span><span className="text-[22px] font-extrabold tabular-nums text-fg">{money(t.amount, t.currency)}</span></div>
            ))}
          </div>
          <dl className="mt-5 space-y-1.5 text-[15px]">
            <div className="flex justify-between gap-3"><dt className="text-fg-faint">Paiement</dt><dd className="text-right font-semibold text-fg">{order.payment}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-fg-faint">Livraison</dt><dd className="text-right font-semibold text-fg">{[order.address?.details, order.address?.city, country].filter(Boolean).join(', ')}</dd></div>
          </dl>
        </div>
      </div>
    </>
  );
}

function RequestDetail({ req, tracked }: { req: ProRequest; tracked?: Tracked }) {
  const label = tracked?.stageLabel ?? (tracked?.status === 'annulee' ? 'Sans suite' : PRO_LABEL[req.status]);
  const events = [
    { at: req.createdAt, title: 'Intérêt envoyé', message: 'Notre équipe vous contacte pour préciser la quantité, le calibre et le transport.' },
    ...(tracked?.notifications ?? []).map((n) => ({ at: n.at, title: n.title, message: n.message })),
  ];
  const facts: [string, string][] = [
    ['Quantité', req.qtyText],
    ['Transport', req.mode === 'avion' ? 'Avion' : req.mode === 'bateau' ? 'Bateau' : 'À définir'],
    ['Incoterm', req.incoterm],
  ];
  return (
    <>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[14px] font-bold uppercase tracking-[0.08em] text-fg-faint">Demande</p>
          <h2 className="mt-1 font-display text-[28px] leading-tight text-fg">{req.productName}</h2>
          <p className="mt-1 text-[15px] text-fg-faint">{req.reference} · envoyée le {when(req.createdAt)}</p>
        </div>
        <StatusPill text={label} tone={toneOf(tracked?.status)} />
      </div>
      {req.lines && req.lines.length > 0 ? (
        // Demande de plusieurs produits : chaque ligne, telle qu'envoyée.
        <ul className="mt-6 space-y-2">
          {req.lines.map((l, i) => (
            <li key={i} className="flex items-center justify-between gap-4 rounded-2xl border border-line bg-bg/60 px-4 py-3">
              <span className="min-w-0 truncate text-[16px] font-bold text-fg">{l.name} <span className="font-medium text-fg-faint">· {l.mode === 'avion' ? 'Avion' : l.mode === 'bateau' ? 'Bateau' : 'Standard'} · {l.qtyText} · {req.incoterm}</span></span>
              <span className="shrink-0 tabular-nums text-[16px] font-extrabold text-fg">{l.total === null ? 'Prix à confirmer' : money(l.total, req.currency ?? 'EUR')}</span>
            </li>
          ))}
        </ul>
      ) : (
        <dl className="mt-6 grid grid-cols-3 gap-4">
          {facts.map(([k, v]) => (
            <div key={k} className="rounded-2xl border border-line bg-bg/60 p-4"><dt className="text-[14px] text-fg-faint">{k}</dt><dd className="mt-1 text-[17px] font-extrabold text-fg">{v}</dd></div>
          ))}
        </dl>
      )}
      {req.note && <p className="mt-4 text-[16px] text-fg-dim">« {req.note} »</p>}
      <h3 className="mt-7 text-[16px] font-extrabold text-fg">Échanges avec l'équipe</h3>
      <ol className="mt-3 space-y-4">
        {events.map((e, i) => (
          <li key={i} className="flex gap-4">
            <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-star" />
            <div>
              <p className="text-[16px] font-bold text-fg">{e.title}</p>
              {e.at && <p className="text-[14px] text-fg-faint">{when(e.at)}</p>}
              {e.message && <p className="mt-1 text-[15px] text-fg-dim">{e.message}</p>}
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}

export function Orders() {
  const { isPro, orders, proRequests, tracking } = useStore();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const title = isPro ? 'Mes demandes envoyées' : 'Mes commandes';
  const count = isPro ? proRequests.length : orders.length;

  if (count === 0) {
    return (
      <PageShell title={title}>
        {isPro ? (
          <EmptyState icon={<IoDocumentTextOutline size={40} />} title="Aucune demande envoyée" body="Ajoutez des produits à « Ma demande » depuis leur fiche, puis envoyez-la : vous suivez ici chaque étape." cta="Voir les produits" onPress={() => navigate('/')} />
        ) : (
          <EmptyState icon={<IoReceiptOutline size={40} />} title="Aucune commande" body="Vos commandes apparaîtront ici, avec leur suivi étape par étape." cta="Parcourir l'étal" onPress={() => navigate('/')} />
        )}
      </PageShell>
    );
  }

  const ref = params.get('ref');
  const order = isPro ? null : (orders.find((o) => o.reference === ref) ?? orders[0]);
  const req = isPro ? (proRequests.find((r) => r.reference === ref) ?? proRequests[0]) : null;
  const current = order?.reference ?? req?.reference ?? '';
  const select = (reference: string) => setParams({ ref: reference }, { replace: true });

  return (
    <PageShell title={title}>
      <div className="grid grid-cols-[400px_minmax(0,1fr)] items-start gap-8">
        <div className="space-y-3" aria-label={isPro ? 'Demandes' : 'Commandes'}>
          {isPro
            ? proRequests.map((r) => {
                const t = tracking[r.reference];
                return <ListItem key={r.reference} selected={r.reference === current} onSelect={() => select(r.reference)} title={r.productName} meta={`${r.qtyText} · ${r.incoterm} · ${day(r.createdAt)}`} status={t?.stageLabel ?? (t?.status === 'annulee' ? 'Sans suite' : PRO_LABEL[r.status])} tone={toneOf(t?.status)} />;
              })
            : orders.map((o) => {
                const s = tracking[o.reference]?.status ?? o.status;
                return <ListItem key={o.reference} selected={o.reference === current} onSelect={() => select(o.reference)} title={`Commande ${o.reference}`} meta={`${o.lines.length} article${o.lines.length > 1 ? 's' : ''} · ${o.totalsByCurrency.map((t) => money(t.amount, t.currency)).join(' + ')} · ${day(o.createdAt)}`} status={STATUS_LABEL[s]} tone={toneOf(s)} />;
              })}
        </div>
        <section aria-live="polite" className="sticky top-[100px] rounded-card border border-line bg-surface p-8 backdrop-blur-xl">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={current} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.18 }}>
              {order && <OrderDetail order={order} tracked={tracking[order.reference]} />}
              {req && <RequestDetail req={req} tracked={tracking[req.reference]} />}
            </motion.div>
          </AnimatePresence>
        </section>
      </div>
    </PageShell>
  );
}
