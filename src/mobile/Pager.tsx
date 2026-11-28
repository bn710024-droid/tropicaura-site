import { useEffect, useRef, type ReactNode } from 'react';
import { animate, motion, useMotionValue, useTransform } from 'framer-motion';
import { SETTLE } from './kit';
import { TabBar, type TabId, PRO_TABS, RETAIL_TABS } from './TabBar';

/**
 * Pages de l'application côte à côte (screens/MainScreen.tsx) : on glisse au doigt d'un onglet
 * à l'autre, la barre suit le doigt, et la page se cale avec le ressort de l'application
 * (raideur 260, amortissement 30), prolongée par la vitesse du geste. Le défilement vertical de
 * chaque page reste libre : seul un geste franchement horizontal fait changer de page.
 */
export function Pager({ tab, onTab, pages, pro, badges }: { tab: TabId; onTab: (t: TabId) => void; pages: Record<TabId, ReactNode>; pro: boolean; badges: Partial<Record<TabId, number>> }) {
  const tabs = pro ? PRO_TABS : RETAIL_TABS;
  const index = Math.max(0, tabs.findIndex((t) => t.id === tab));
  const progress = useMotionValue(index);
  const x = useTransform(progress, (p) => `${-p * 100}vw`);
  const settling = useRef<ReturnType<typeof animate> | null>(null);

  // Onglet changé ailleurs (adresse, bouton) : la page glisse jusqu'à lui.
  useEffect(() => {
    if (Math.abs(progress.get() - index) < 0.001) return;
    settling.current?.stop();
    settling.current = animate(progress, index, SETTLE);
  }, [index, progress]);

  const drag = useRef<{ x: number; y: number; start: number; t: number; lastX: number; lastT: number; mode: 'idle' | 'h' | 'v' } | null>(null);
  const width = () => window.innerWidth;

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    // Une zone qui défile de côté (rayons, « En ce moment ») garde ses gestes.
    if ((e.target as HTMLElement).closest('[data-own-swipe]')) return;
    settling.current?.stop();
    drag.current = { x: e.clientX, y: e.clientY, start: progress.get(), t: e.timeStamp, lastX: e.clientX, lastT: e.timeStamp, mode: 'idle' };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (d.mode === 'idle') {
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        d.mode = 'h';
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      } else if (Math.abs(dy) > 14) d.mode = 'v';
    }
    if (d.mode !== 'h') return;
    const raw = d.start - dx / width();
    const last = tabs.length - 1;
    // Au-delà du premier ou du dernier onglet : résistance élastique.
    const clamped = raw < 0 ? raw * 0.35 : raw > last ? last + (raw - last) * 0.35 : raw;
    progress.set(clamped);
    d.lastX = e.clientX;
    d.lastT = e.timeStamp;
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d || d.mode !== 'h') return;
    const dt = Math.max(16, e.timeStamp - d.lastT);
    const vx = (e.clientX - d.lastX) / dt; // px/ms
    const near = Math.round(progress.get());
    const aimed = Math.round(progress.get() - (vx * 160) / width());
    const target = Math.max(0, Math.min(tabs.length - 1, Math.max(near - 1, Math.min(near + 1, aimed))));
    settling.current = animate(progress, target, { ...SETTLE, velocity: (-vx * 1000) / width() });
    if (tabs[target].id !== tab) onTab(tabs[target].id);
  };

  return (
    <>
      <div className="fixed inset-0 overflow-hidden" onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp} style={{ touchAction: 'pan-y' }}>
        <motion.div className="flex h-full" style={{ x, width: `${tabs.length * 100}vw` }}>
          {tabs.map((t) => (
            <section key={t.id} aria-hidden={t.id !== tab} className="no-scrollbar h-full w-screen shrink-0 overflow-y-auto overscroll-contain pb-[120px]" data-page={t.id}>
              {pages[t.id]}
            </section>
          ))}
        </motion.div>
      </div>
      <TabBar tabs={tabs} current={tab} progress={progress} onChange={onTab} badges={badges} />
    </>
  );
}
