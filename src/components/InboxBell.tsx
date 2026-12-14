import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { IoImage, IoNotifications, IoNotificationsOutline, IoPlay, IoPricetag, IoReceipt } from 'react-icons/io5';
import { byDay, timeLabel } from '../lib/inbox';
import { play } from '../lib/sounds';
import { useInbox, type InboxMessage } from '../lib/useInbox';

const KIND = {
  commande: { icon: IoReceipt, tone: 'bg-leaf text-on-leaf', label: 'Commande' },
  offre: { icon: IoPricetag, tone: 'bg-star text-bg-deep', label: 'Offre' },
  video: { icon: IoPlay, tone: 'bg-sun text-on-sun', label: 'Vidéo' },
  photo: { icon: IoImage, tone: 'bg-sun text-on-sun', label: 'Photo' },
} as const;

function Row({ message: m, time, fresh, onOpen }: { message: InboxMessage; time: string; fresh: boolean; onOpen: () => void }) {
  const kind = KIND[m.kind];
  const cutout = m.kind === 'commande' || !m.image;
  return (
    <li>
      <button type="button" onClick={onOpen} className={`flex w-full items-center gap-4 rounded-[20px] p-3 text-left transition-colors hover:bg-white/[0.09] focus-visible:bg-white/[0.09] ${fresh ? 'bg-white/[0.055]' : ''}`}>
        <span className="relative shrink-0">
          <span className="grid h-[60px] w-[60px] place-items-center overflow-hidden rounded-2xl bg-white/[0.08]">
            <img src={m.image || '/categories/tout.webp'} alt="" className={cutout ? 'h-12 w-12 object-contain' : 'h-full w-full object-cover'} />
          </span>
          <span className={`absolute -bottom-1 -right-1 grid h-6 w-6 place-items-center rounded-full ring-2 ring-sheet ${kind.tone}`}>
            <kind.icon size={12} aria-label={kind.label} />
          </span>
        </span>
        <span className="min-w-0 flex-1">
          <span className="line-clamp-2 text-[16px] font-bold leading-[1.35] text-fg">{m.title}</span>
          {m.body && <span className="mt-0.5 line-clamp-3 text-[14.5px] leading-[1.4] text-fg-dim">{m.body}</span>}
          {time && <span className={`mt-1 block text-[13px] font-semibold ${fresh ? 'text-leaf' : 'text-fg-faint'}`}>{time}</span>}
        </span>
        {fresh && <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-heart"><span className="sr-only">Non lu</span></span>}
      </button>
    </li>
  );
}

/** Cloche de la barre du haut : tout ce que Tropicaura a dit au client, sans quitter la page. */
export function InboxBell() {
  const { messages, box, unread, readAll } = useInbox();
  // Ouverte pour une page : changer de page la referme.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const [fresh, setFresh] = useState<string[]>([]);
  const root = useRef<HTMLDivElement>(null);
  const bell = useRef<HTMLButtonElement>(null);
  const navigate = useNavigate();
  const { key: page } = useLocation();
  const open = openOn === page;
  const days = useMemo(() => (open ? byDay(messages, box) : []), [open, messages, box]);

  // Ouverte, elle marque tout comme lu ; les points rouges restent le temps de la lecture.
  useEffect(() => {
    if (open && unread.length > 0) readAll();
  }, [open, unread, readAll]);
  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpenOn(null);
    const escape = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpenOn(null);
      bell.current?.focus();
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  const toggle = () => {
    play(open ? 'close' : 'open');
    if (!open) setFresh(unread);
    setOpenOn(open ? null : page);
  };
  const count = unread.length;
  const Icon = open ? IoNotifications : IoNotificationsOutline;
  return (
    <div ref={root} className="relative">
      <button ref={bell} type="button" onClick={toggle} aria-expanded={open} aria-haspopup="dialog" aria-label={count > 0 ? `Notifications, ${count} non lue${count > 1 ? 's' : ''}` : 'Notifications'} className="group relative grid h-11 w-11 place-items-center rounded-full transition-colors hover:bg-white/[0.06] focus-visible:bg-white/[0.06]">
        <span className="relative">
          <Icon size={21} className={open ? 'text-fg' : 'text-fg-dim transition-colors group-hover:text-fg'} />
          {count > 0 && <span className="absolute -right-2 -top-1.5 grid h-[17px] min-w-[17px] place-items-center rounded-full bg-heart px-1 text-[10px] font-extrabold text-bg-deep">{count > 9 ? '9+' : count}</span>}
        </span>
        {!open && <span role="tooltip" className="pointer-events-none absolute left-1/2 top-[calc(100%+8px)] z-50 -translate-x-1/2 translate-y-1 whitespace-nowrap rounded-lg border border-line-strong bg-sheet px-2.5 py-1.5 text-[14px] font-bold text-fg opacity-0 shadow-[0_12px_30px_rgba(0,0,0,0.45)] transition duration-150 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">Notifications</span>}
      </button>
      <AnimatePresence>
        {open && (
          <motion.section role="dialog" aria-label="Notifications" initial={{ opacity: 0, y: -10, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6, scale: 0.98, transition: { duration: 0.12 } }} transition={{ type: 'spring', stiffness: 420, damping: 34 }} className="absolute right-0 top-[58px] z-50 flex max-h-[min(680px,calc(100dvh-110px))] w-[430px] origin-top-right flex-col overflow-hidden rounded-[28px] border border-line-strong bg-sheet shadow-[0_30px_80px_rgba(0,0,0,0.6)]">
            <h2 className="px-6 pb-2 pt-5 font-label text-[30px] font-black uppercase leading-none text-fg">Notifications</h2>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-4">
              {days.length === 0 ? (
                <p className="px-3 pb-6 pt-2 text-[16px] leading-[1.5] text-fg-dim">Rien de nouveau. Les étapes de vos commandes, les offres et les nouvelles vidéos arriveront ici.</p>
              ) : (
                days.map((d) => (
                  <section key={d.key} className="pt-3">
                    <h3 className="px-3 pb-1.5 text-[15px] font-extrabold text-fg-dim">{d.label}</h3>
                    <ul className="grid gap-1">
                      {d.rows.map(({ item, at }) => (
                        <Row key={item.id} message={item} time={timeLabel(item, at)} fresh={fresh.includes(item.id)} onOpen={() => { setOpenOn(null); navigate(item.open); }} />
                      ))}
                    </ul>
                  </section>
                ))
              )}
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}
