import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { animate, motion, useMotionValue, useTransform, type MotionValue } from 'framer-motion';
import type { IconType } from 'react-icons';
import { IoBagHandle, IoBagHandleOutline, IoDocumentText, IoDocumentTextOutline, IoHeart, IoHeartOutline, IoHome, IoHomeOutline, IoPerson, IoPersonOutline, IoReceipt, IoReceiptOutline } from 'react-icons/io5';
import { C } from './kit';

/**
 * Barre d'onglets de l'application (components/TabBar.tsx), à l'identique : pilule flottante,
 * l'onglet courant s'étend (pastille verte + libellé qui glisse), et SUIT LE DOIGT pendant le
 * glissement entre les pages (`progress` continu). Petit rebond de l'icône à l'arrivée.
 */
export type TabId = 'home' | 'favorites' | 'cart' | 'orders' | 'profile';
type Tab = { id: TabId; label: string; on: IconType; off: IconType };

export const RETAIL_TABS: Tab[] = [
  { id: 'home', label: 'Marché', on: IoHome, off: IoHomeOutline },
  { id: 'favorites', label: 'Favoris', on: IoHeart, off: IoHeartOutline },
  { id: 'cart', label: 'Panier', on: IoBagHandle, off: IoBagHandleOutline },
  { id: 'orders', label: 'Commandes', on: IoReceipt, off: IoReceiptOutline },
  { id: 'profile', label: 'Profil', on: IoPerson, off: IoPersonOutline },
];
export const PRO_TABS: Tab[] = RETAIL_TABS.map((t) => (t.id === 'cart' ? { id: 'cart', label: 'Demandes', on: IoDocumentText, off: IoDocumentTextOutline } : t));

function Item({ tab, index, progress, active, badge, onPress }: { tab: Tab; index: number; progress: MotionValue<number>; active: boolean; badge: number; onPress: () => void }) {
  const measure = useRef<HTMLSpanElement>(null);
  const [textW, setTextW] = useState(60);
  useLayoutEffect(() => {
    if (measure.current) setTextW(Math.ceil(measure.current.getBoundingClientRect().width) + 1);
  }, [tab.label]);
  const labelW = 8 + textW + 10;
  const open = useTransform(progress, (p) => Math.max(0, 1 - Math.abs(p - index)));
  const bg = useTransform(open, (o) => `rgba(255,255,255,${0.1 * o})`);
  const clip = useTransform(open, (o) => o * labelW);
  const textOpacity = useTransform(open, [0.3, 1], [0, 1]);
  const textX = useTransform(open, (o) => (o - 1) * 12);
  const discScale = useTransform(open, (o) => 0.55 + 0.45 * o);
  const offOpacity = useTransform(open, (o) => 1 - o);
  const pop = useMotionValue(1);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (active) animate(pop, [1, 1.16, 1], { duration: 0.42, times: [0, 0.26, 1], ease: 'easeOut' });
  }, [active, pop]);
  const On = tab.on;
  const Off = tab.off;
  return (
    <motion.button
      type="button"
      role="tab"
      aria-selected={active}
      aria-label={badge ? `${tab.label}, ${badge}` : tab.label}
      onClick={onPress}
      whileTap={{ scale: 0.9 }}
      className="flex h-12 items-center rounded-full px-1"
      style={{ backgroundColor: bg }}
    >
      <span className="relative grid h-10 w-10 shrink-0 place-items-center">
        <motion.span className="absolute inset-0 rounded-full" style={{ background: C.leaf, opacity: open, scale: discScale }} />
        <motion.span className="absolute inset-0 grid place-items-center" style={{ opacity: offOpacity }}>
          <Off size={20} color={C.textDim} />
        </motion.span>
        <motion.span className="absolute inset-0 grid place-items-center" style={{ opacity: open, scale: pop }}>
          <On size={20} color={C.onLeaf} />
        </motion.span>
        {badge > 0 && (
          <span className="absolute -right-0.5 top-0 grid h-[18px] min-w-[18px] place-items-center rounded-full border-2 px-1 text-[9.5px] font-extrabold" style={{ background: active ? C.onLeaf : C.leaf, color: active ? C.leaf : C.onLeaf, borderColor: active ? C.leaf : C.bar }}>
            {badge > 9 ? '9+' : badge}
          </span>
        )}
      </span>
      <motion.span className="block overflow-hidden" style={{ width: clip }}>
        <motion.span className="block whitespace-nowrap text-[14px] font-bold" style={{ width: labelW, paddingLeft: 8, opacity: textOpacity, x: textX, color: C.text }}>
          {tab.label}
        </motion.span>
      </motion.span>
      <span ref={measure} aria-hidden className="pointer-events-none absolute whitespace-nowrap text-[14px] font-bold opacity-0">
        {tab.label}
      </span>
    </motion.button>
  );
}

export function TabBar({ tabs, current, progress, onChange, badges }: { tabs: Tab[]; current: TabId; progress: MotionValue<number>; onChange: (t: TabId) => void; badges: Partial<Record<TabId, number>> }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex flex-col items-center">
      <span className="absolute inset-x-0 bottom-0 h-[120px]" style={{ background: `linear-gradient(to bottom, rgba(11,14,9,0) 0%, rgba(11,14,9,0.86) 55%, ${C.bg} 100%)` }} />
      <nav
        role="tablist"
        aria-label="Navigation"
        className="pointer-events-auto relative flex items-center gap-0.5 rounded-full border p-1.5"
        style={{ background: C.bar, borderColor: C.lineStrong, marginBottom: 'calc(env(safe-area-inset-bottom) + 10px)', boxShadow: '0 16px 36px rgba(0,0,0,0.6)' }}
      >
        {tabs.map((t, i) => (
          <Item key={t.id} tab={t} index={i} progress={progress} active={t.id === current} badge={badges[t.id] ?? 0} onPress={() => onChange(t.id)} />
        ))}
      </nav>
    </div>
  );
}
