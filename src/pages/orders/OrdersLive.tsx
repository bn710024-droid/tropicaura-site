import { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { NavLink, useLocation, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { PageShell, POSTER_STYLE, POSTER_TITLE } from '../../components/PageShell';
import { Header } from '../../components/Header';
import { SheetContext } from '../../components/stage/context';
import { Journey, type JStage, type JourneyWords } from '../../components/suivi/Journey';
import { CONTAINER } from '../../lib/layout';
import { JOURNEY_FONTS, cascadeOf, journeyImagesOf, markScenePlayed, scenePlayed } from '../../lib/suivi/journey';
import { EmptyCrate, OrderScene } from '../../components/suivi/OrderScene';
import { CourierBlock, CourierNote, Collapsible, RatingSheet, StepDots } from '../../components/suivi/ui';
import { ProTracking } from '../../components/pro/ProTracking';
import { useStore } from '../../store/StoreContext';
import { sendCourierNote, sendReview } from '../../lib/follow';
import { isLive, rankOf, sceneOf, stepNotice, stepTitle } from '../../lib/suivi/model';
import { isOnLivePage, useOrderItems, type OrderItem } from './items';
import { useT, type Dict } from '../../i18n';

/**
 * Commande en cours (`/commandes/en-cours/:id`, § 2.2) : la scène (520×650, à gauche), puis le
 * titre d'étape, la ligne d'étapes, le livreur (« En route »), le détail repliable. Plusieurs
 * commandes en cours : des cartes au-dessus, une scène par commande.
 * Une commande livrée reste ici 24 h (scène « Livrée »), puis ne figure plus qu'à l'historique.
 */

const shortDate = (iso: string, locale: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString(locale, { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
};

/** Mots de la scène immersive, dans la langue affichée. */
function journeyWords(t: Dict, locale: string): JourneyWords {
  const s = t.suivi;
  return {
    rail: (transport) => [s.steps.confirmee, s.steps.preparation, s.transit[transport], s.steps.livree],
    railLabel: s.stepOf,
    stamp: (d) => `${d.toLocaleDateString(locale, { day: 'numeric', month: 'short' })} · ${d.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })}`,
    cue: s.cue,
  };
}

/**
 * Message sous le titre : celui de l'équipe (envoyé par la tour, en français) ; dans une autre
 * langue, une phrase du dictionnaire construite depuis le statut.
 */
function noticeOf(order: OrderItem, french: boolean) {
  const message = order.tracked?.notifications.filter((n) => n.status === order.status).at(-1)?.message;
  if (!message) return undefined;
  return french ? message : stepNotice(order.status, order.transport);
}

export function OrdersTabs({ live, past }: { live: number; past: number }) {
  const { pathname } = useLocation();
  const history = pathname.startsWith('/commandes/historique');
  const { isPro } = useStore();
  const { t } = useT();
  const on = isPro ? 'bg-star text-bg-deep' : 'bg-leaf text-on-leaf';
  const tab = 'inline-flex h-11 items-center gap-2 rounded-full px-5 text-[16px] font-extrabold transition-colors';
  return (
    <nav aria-label={t.orders.tabsLabel} className="flex gap-1.5 rounded-full border border-white/15 bg-black/45 p-1.5 shadow-[0_10px_30px_rgba(0,0,0,0.25)] backdrop-blur-md">
      <NavLink to="/commandes" aria-current={history ? undefined : 'page'} className={`${tab} ${history ? 'text-white/85 hover:text-white' : on}`}>
        {t.orders.tabLive} {live > 0 && <span className="tabular-nums opacity-80">{live}</span>}
      </NavLink>
      <NavLink to="/commandes/historique" className={`${tab} ${history ? on : 'text-white/85 hover:text-white'}`}>
        {t.orders.tabHistory} {past > 0 && <span className="tabular-nums opacity-80">{past}</span>}
      </NavLink>
    </nav>
  );
}

function LiveCards({ items, current }: { items: OrderItem[]; current: string }) {
  const navigate = useNavigate();
  const { t } = useT();
  return (
    // Rangée qui glisse : elle s'efface en fondu au bord droit au lieu d'y être coupée net.
    <div className="-mx-2 mb-8 flex snap-x gap-3 overflow-x-auto px-2 pb-2 [mask-image:linear-gradient(90deg,#000_0,#000_calc(100%-72px),transparent)] [scrollbar-width:none]" aria-label={t.orders.liveCardsLabel}>
      {items.map((o) => {
        const selected = o.ref === current;
        return (
          <button
            key={o.ref}
            type="button"
            data-press="card"
            aria-pressed={selected}
            onClick={() => navigate(`/commandes/en-cours/${encodeURIComponent(o.ref)}`, { replace: true })}
            className={`flex w-[300px] shrink-0 snap-start items-center gap-4 rounded-card border p-3.5 text-start transition-colors ${selected ? (o.pro ? 'border-star/60 bg-star/10' : 'border-leaf/60 bg-leaf-wash/40') : 'border-line bg-surface hover:border-line-strong'}`}
          >
            {/* Photo détourée, sans cadre (comme dans l'application). */}
            <img src={o.thumb} alt="" className="h-14 w-14 shrink-0 object-contain drop-shadow-[0_6px_10px_rgba(0,0,0,0.35)]" />
            <span className="min-w-0">
              <span className="block truncate text-[16px] font-extrabold text-fg">{o.pro ? t.orders.request(o.ref) : t.orders.order(o.ref)}</span>
              <span className="block truncate text-[15px] text-fg-dim">{o.pro && o.status === 'attente' ? (o.stageLabel ?? t.suivi.titles.attentePro) : stepTitle(o.status, o.transport, o.pro)}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** Taille utile de la fenêtre (sans la barre de défilement) : la scène va d'un bord à l'autre. */
function useWindowSize() {
  const read = () => ({ w: document.documentElement.clientWidth || window.innerWidth, h: window.innerHeight });
  const [size, setSize] = useState(read);
  useEffect(() => {
    const on = () => setSize(read());
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  return size;
}

/** Pros : un suivi à eux, sans scène ; l'équipe leur écrit sur WhatsApp, puis règle chaque étape. */
function ProOrders() {
  const navigate = useNavigate();
  const { id } = useParams();
  const items = useOrderItems();
  const live = items.filter((o) => isOnLivePage(o)).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const past = items.filter((o) => !isLive(o.status));
  const order = (id ? items.find((o) => o.ref === id) : undefined) ?? live[0];
  const { t } = useT();
  return (
    <PageShell poster scene="suivi" title={t.orders.myRequests} actions={<OrdersTabs live={live.length} past={past.length} />}>
      {order ? (
        <ProTracking order={order} cards={live.length > 1 ? <LiveCards items={live} current={order.ref} /> : null} />
      ) : (
        <div className="max-w-[560px] pt-6">
          <h2 className="font-display text-[34px] leading-tight text-fg">{t.orders.noRequestTitle}</h2>
          <p className="mt-3 text-[17px] leading-[1.6] text-fg-dim">{t.orders.noRequestText}</p>
          <button type="button" onClick={() => navigate('/')} className="mt-7 h-[54px] rounded-full bg-star px-8 text-[17px] font-extrabold text-bg-deep hover:brightness-110">{t.orders.seeCatalog}</button>
        </div>
      )}
    </PageShell>
  );
}

export function OrdersLive() {
  const { isPro } = useStore();
  return isPro ? <ProOrders /> : <RetailOrdersLive />;
}

function RetailOrdersLive() {
  const { isPro, account, doc } = useStore();
  const images = useMemo(() => journeyImagesOf(doc?.scenes), [doc?.scenes]);
  const navigate = useNavigate();
  const { id } = useParams();
  const { inSheet } = useContext(SheetContext);
  const items = useOrderItems();
  const win = useWindowSize();
  const live = items.filter((o) => isOnLivePage(o)).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const past = items.filter((o) => !isLive(o.status));
  const wanted = id ? items.find((o) => o.ref === id) : undefined;
  const order = wanted ?? live[0];
  const { t: dict, lang, fmt } = useT();
  const w = dict.orders;
  const words = useMemo(() => journeyWords(dict, fmt.locale), [dict, fmt.locale]);
  const title = isPro ? w.myRequestsSent : w.myOrders;
  const tabs = <OrdersTabs live={live.length} past={past.length} />;
  const detailRef = useRef<HTMLDivElement>(null);
  // La scène complète se joue une fois par commande et par étape ; décidé à l'arrivée de l'étape.
  const sceneKey = order ? `${order.ref}:${order.status}` : '';
  const play = useMemo(() => !!sceneKey && !scenePlayed(sceneKey), [sceneKey]);
  // Scène bord à bord sur toute la largeur ; sa hauteur suit l'écran sous la barre du haut (le fond
  // est recadré, jamais de bandes noires sur les côtés d'un écran peu haut).
  const W = Math.max(1024, win.w);
  const sceneH = win.h - 76;

  // Dans le rideau (ouvert depuis une autre page) : l'ancienne mise en page, plus compacte.
  if (inSheet) return <OrdersLiveCompact />;

  const header = (
    <div className={`${CONTAINER} flex items-start justify-between gap-8 pt-10`}>
      <h1 className={POSTER_TITLE} style={{ ...POSTER_STYLE, fontSize: 72, textShadow: '0 2px 30px rgba(0,0,0,0.35)' }}>
        {title}
      </h1>
      <div className="pt-3">{tabs}</div>
    </div>
  );

  if (!order) {
    return (
      <>
        <Header />
        <main className="flex-1 pb-24">
          <div className="mx-auto" style={{ width: W }}>
            <Journey variant="desktop" width={W} stage="vide" transport="moto" images={images} fonts={JOURNEY_FONTS} products={[]} title={w.noOrderTitle} sub={isPro ? w.noOrderTextPro : w.noOrderText} header={header} words={words} play={false} fadeTo="#0B0E09" height={sceneH} />
          </div>
          <div className={`${CONTAINER} -mt-24 relative`}>
            <button type="button" onClick={() => navigate('/')} className="h-[54px] rounded-full bg-leaf px-8 text-[17px] font-extrabold text-on-leaf hover:brightness-110">
              {w.discoverCatalog}
            </button>
            {past.length > 0 && (
              <p className="mt-5 text-[16px] text-fg-dim">
                {w.pastBefore}<NavLink to="/commandes/historique" className="font-bold text-leaf underline underline-offset-4">{w.pastLink}</NavLink>{w.pastAfter}
              </p>
            )}
          </div>
        </main>
      </>
    );
  }

  const t = order.tracked;
  const notice = noticeOf(order, lang === 'fr');
  const noteEditable = !!t?.canNote && rankOf(order.status) >= 0 && rankOf(order.status) < rankOf('expediee');
  const heading = order.pro && order.status === 'attente' ? (order.stageLabel ?? stepTitle(order.status, order.transport, true)) : stepTitle(order.status, order.transport, order.pro);
  const stage: JStage = order.status;
  const products = cascadeOf(order.wares.map((w) => ({ src: w.src, qty: w.qty })));

  return (
    <>
      <Header />
      <main className="flex-1 pb-24">
        <div className="mx-auto" style={{ width: W }}>
          <Journey
            key={sceneKey}
            variant="desktop"
            width={W}
            stage={stage}
            transport={order.transport}
            images={images}
            fonts={JOURNEY_FONTS}
            products={products}
            overline={(order.pro ? w.requestOn : w.orderOn)(order.ref, shortDate(order.createdAt, fmt.locale))}
            title={heading}
            sub={notice}
            header={header}
            play={play}
            onPlayed={() => markScenePlayed(sceneKey)}
            fadeTo="#0B0E09"
            times={order.times}
            height={sceneH}
            onScrollCue={() => detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
            cueLabel={order.pro ? w.seeRequest : w.seeOrder}
            words={words}
          />
        </div>
        <div ref={detailRef} className={`${CONTAINER} scroll-mt-24 pt-12`}>
          {live.length > 1 && <LiveCards items={live} current={order.ref} />}
          <div className="grid grid-cols-[minmax(0,1fr)_420px] gap-16">
            <div className="min-w-0">
              {order.status === 'annulee' && <p className="mb-8 text-[17px] font-bold text-fg-dim">{w.cancelled}</p>}
              {order.status === 'expediee' && t?.courier && (
                <div className="mb-10">
                  <CourierBlock courier={t.courier} etaMin={t.etaMin} />
                </div>
              )}
              <p className="font-label text-[15px] font-bold uppercase tracking-[0.14em] text-fg-faint">{order.pro ? w.inRequest : w.inOrder}</p>
              <ul className="mt-6 flex flex-wrap gap-x-10 gap-y-8">
                {order.wares.map((w, i) => (
                  <li key={w.key} className="flex w-[150px] flex-col items-center">
                    <img src={w.src} alt="" className="h-[110px] w-[110px] object-contain drop-shadow-[0_14px_18px_rgba(0,0,0,0.45)]" />
                    <span className="mt-3 text-center text-[15px] font-bold tabular-nums text-fg-dim">{order.lines[i]?.text ?? `×${w.qty}`}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="min-w-0">
              <p className="font-label text-[15px] font-bold uppercase tracking-[0.14em] text-fg-faint">{order.pro ? w.requestDetail : w.orderDetail}</p>
              <ul className="mt-6 space-y-3 border-t border-line pt-5">
                {order.lines.map((l) => (
                  <li key={l.key} className="flex items-baseline justify-between gap-4 text-[16px]">
                    <span className="text-fg-dim">{l.text}</span>
                    <span className="shrink-0 font-bold tabular-nums text-fg">{l.amount}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-5 flex items-baseline justify-between border-t border-line pt-5">
                <span className="text-[16px] font-bold text-fg-dim">{w.total}</span>
                <span className="text-[24px] font-extrabold tabular-nums text-fg">{order.total}</span>
              </div>
              <dl className="mt-5 space-y-2 border-t border-line pt-5 text-[15px]">
                {order.facts.map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4">
                    <dt className="text-fg-faint">{k}</dt>
                    <dd className="text-end font-semibold text-fg">{v}</dd>
                  </div>
                ))}
              </dl>
              {order.note && <p className="mt-4 text-[16px] text-fg-dim">« {order.note} »</p>}
              {t?.canNote && !order.pro && account && (
                <CourierNote key={order.ref} initial={t.courierNote ?? ''} editable={noteEditable} onSave={(text) => sendCourierNote(account?.id ?? '', order.ref, text)} />
              )}
            </div>
          </div>
        </div>
      </main>
      {order.status === 'livree' && t?.canNote && !t.review && !order.pro && account && <RatingSheet key={order.ref} reference={order.ref} account={account?.id ?? ''} onSend={(stars, comment) => sendReview(account?.id ?? '', order.ref, stars, comment)} />}
    </>
  );
}

function OrdersLiveCompact() {
  const { isPro, account } = useStore();
  const navigate = useNavigate();
  const { id } = useParams();
  const items = useOrderItems();
  const live = items.filter((o) => isOnLivePage(o)).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const past = items.filter((o) => !isLive(o.status));
  const wanted = id ? items.find((o) => o.ref === id) : undefined;
  const order = wanted ?? live[0];
  const { t: dict, lang, fmt } = useT();
  const w = dict.orders;
  const title = isPro ? w.myRequestsSent : w.myOrders;
  const tabs = <OrdersTabs live={live.length} past={past.length} />;

  if (!order) {
    return (
      <PageShell poster title={title} actions={tabs}>
        <div className="grid grid-cols-[520px_minmax(0,1fr)] items-center gap-14">
          <EmptyCrate className="w-[520px] rounded-[28px]" />
          <div>
            <h2 className="text-[34px] font-extrabold leading-tight text-fg">{w.noOrderTitle}</h2>
            <p className="mt-3 max-w-[460px] text-[17px] leading-[1.6] text-fg-dim">{isPro ? w.noOrderTextPro : w.noOrderText}</p>
            <button type="button" onClick={() => navigate('/')} className="mt-7 h-[54px] rounded-full bg-leaf px-8 text-[17px] font-extrabold text-on-leaf hover:brightness-110">
              {w.discoverCatalog}
            </button>
            {past.length > 0 && (
              <p className="mt-5 text-[16px] text-fg-dim">
                {w.pastBefore}<NavLink to="/commandes/historique" className="font-bold text-leaf underline underline-offset-4">{w.pastLink}</NavLink>{w.pastAfter}
              </p>
            )}
          </div>
        </div>
      </PageShell>
    );
  }

  const spec = sceneOf(order.status, order.transport);
  const t = order.tracked;
  const notice = noticeOf(order, lang === 'fr');
  const noteEditable = !!t?.canNote && rankOf(order.status) >= 0 && rankOf(order.status) < rankOf('expediee');
  const heading = order.pro && order.status === 'attente' ? (order.stageLabel ?? stepTitle(order.status, order.transport, true)) : stepTitle(order.status, order.transport, order.pro);

  return (
    <PageShell poster title={title} actions={tabs}>
      {live.length > 1 && <LiveCards items={live} current={order.ref} />}
      <div className="grid grid-cols-[520px_minmax(0,1fr)] items-start gap-14">
        <OrderScene spec={spec} wares={order.wares} seed={order.ref} fresh={order.fresh} className="w-[520px] rounded-[28px] shadow-[0_30px_80px_rgba(0,0,0,0.45)]" />
        <div className="min-w-0 pt-2">
          <p className="text-[15px] font-bold uppercase tracking-[0.08em] text-fg-faint">
            {(order.pro ? w.requestOn : w.orderOn)(order.ref, shortDate(order.createdAt, fmt.locale))}
          </p>
          <motion.h2 key={`${order.ref}:${order.status}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }} className="mt-2 text-[40px] font-extrabold leading-[1.1] text-fg" data-step-title>
            {heading}
          </motion.h2>
          {notice && <p className="mt-3 max-w-[560px] text-[17px] leading-[1.6] text-fg-dim">{notice}</p>}
          {order.status === 'annulee' ? (
            <p className="mt-8 text-[17px] font-bold text-fg-dim">{w.cancelled}</p>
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
            <Collapsible title={order.pro ? w.requestDetail : w.orderDetail}>
              <ul className="space-y-2.5">
                {order.lines.map((l) => (
                  <li key={l.key} className="flex items-baseline justify-between gap-4 text-[16px]">
                    <span className="text-fg-dim">{l.text}</span>
                    <span className="shrink-0 font-bold tabular-nums text-fg">{l.amount}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex items-baseline justify-between border-t border-line pt-4">
                <span className="text-[16px] font-bold text-fg-dim">{w.total}</span>
                <span className="text-[22px] font-extrabold tabular-nums text-fg">{order.total}</span>
              </div>
              <dl className="mt-4 space-y-1.5 text-[15px]">
                {order.facts.map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4">
                    <dt className="text-fg-faint">{k}</dt>
                    <dd className="text-end font-semibold text-fg">{v}</dd>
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
