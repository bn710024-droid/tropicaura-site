import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { IoBicycleOutline, IoCheckmark, IoChevronForward, IoGiftOutline, IoPricetagOutline, IoTimeOutline } from 'react-icons/io5';
import { money } from '../lib/format';
import { useT } from '../i18n';
import { type Promo, type PromoProgress } from '../lib/promotions';
import { leftText, progressText, remaining, promoRule, promoTag, themeOf } from '../lib/sharedWords';

/** Étiquette « −20 % » d'un produit remisé. */
export function PromoBadge({ promo }: { promo?: Promo }) {
  if (!promo) return null;
  return (
    <span className="pointer-events-none absolute start-3 top-[-56px] z-[2] rounded-full px-3 py-1 font-label text-[19px] font-black leading-[1.1] text-on-leaf" style={{ background: themeOf(promo.theme).accent, letterSpacing: '0.01em' }}>
      {promoTag(promo)}
    </span>
  );
}

/** Prix normal, barré. */
export function WasPrice({ was, currency, className = '' }: { was?: number; currency?: string; className?: string }) {
  if (was === undefined) return null;
  return <s className={`whitespace-nowrap font-semibold tabular-nums text-fg-faint ${className}`}>{money(was, currency)}</s>;
}

/** Compte à rebours, relu chaque demi-minute. */
export function Countdown({ endsAt, color }: { endsAt: string | null; color: string }) {
  const [now, setNow] = useState(() => Date.now());
  const { t } = useT();
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(id);
  }, []);
  if (!endsAt) return null;
  return (
    <span className="inline-flex items-center gap-2 text-[15px] font-bold tabular-nums text-fg">
      <IoTimeOutline size={18} color={color} /> {t.promo.left(leftText(endsAt, now))}
    </span>
  );
}

const ICON = { cadeau: IoGiftOutline, livraison: IoBicycleOutline, remise: IoPricetagOutline };

/** Avancement vers un cadeau ou la livraison offerte. */
export function PromoProgressRow({ x, currency }: { x: PromoProgress; currency: string }) {
  const { accent } = themeOf(x.promo.theme);
  const Icon = x.reached ? IoCheckmark : ICON[x.promo.kind];
  return (
    <div className="flex items-center gap-4 rounded-[20px] border bg-[rgba(17,21,14,0.86)] p-4" style={{ borderColor: x.reached ? `${accent}66` : 'var(--color-line)' }}>
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full" style={x.reached ? { background: accent, color: '#11180a' } : { background: `${accent}26`, color: accent }}>
        <Icon size={22} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-bold leading-[1.35] text-fg">{progressText(x, currency, money)}</span>
        <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-white/10">
          <span className="block h-full origin-left rtl:origin-right rounded-full transition-transform duration-500" style={{ background: accent, transform: `scaleX(${Math.min(1, x.value / x.target)})` }} />
        </span>
      </span>
    </div>
  );
}

/** Offre en cours sur une fiche produit : ouvre sa page, sauf la remise propre à ce produit (on y est déjà). */
export function OfferLink({ promo, currency }: { promo: Promo; currency: string }) {
  const { accent } = themeOf(promo.theme);
  const { t } = useT();
  const inner = (
    <>
      <span className="grid min-h-11 min-w-[76px] max-w-[120px] place-items-center rounded-[14px] px-3 text-center font-label text-[19px] font-black leading-[1.05] text-on-leaf" style={{ background: accent, letterSpacing: 0 }}>{promoTag(promo)}</span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[16px] font-bold text-fg">{promo.own ? t.promo.ownPrice : promo.name}</span>
        <span className="block text-[14px] leading-[1.4] text-fg-dim">{promo.kind === 'remise' ? (remaining(promo) ?? t.promo.now) : promoRule(promo, currency, money)}</span>
      </span>
    </>
  );
  const cls = 'flex items-center gap-4 rounded-[20px] border bg-surface p-3 pe-4';
  if (promo.own) return <div className={cls} style={{ borderColor: `${accent}55` }}>{inner}</div>;
  return (
    <Link to={`/promo/${promo.id}`} className={`press hover:bg-white/[0.08] ${cls}`} style={{ borderColor: `${accent}55` }}>
      {inner}
      <IoChevronForward className="shrink-0 text-fg-dim rtl:-scale-x-100" size={18} />
    </Link>
  );
}
