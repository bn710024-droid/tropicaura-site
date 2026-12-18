import { useEffect, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { IoAirplane, IoBoat, IoCall, IoCheckmark, IoChevronDown, IoCubeOutline, IoHome, IoLogoWhatsapp, IoStar, IoStarOutline } from 'react-icons/io5';
import { MdTwoWheeler } from 'react-icons/md';
import { DOTS, rankOf, telLink, waLink, type Step, type Transport } from '../../lib/suivi/model';
import { useT } from '../../i18n';

/**
 * Éléments de la page « Commande en cours » (§ 2.2 et § 5.1) : ligne d'étapes compacte, bloc
 * livreur, note au livreur, avis après livraison, détail repliable.
 */

const hour = (locale: string, iso?: string) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const time = d.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
  const today = new Date().toDateString() === d.toDateString();
  return today ? time : `${d.toLocaleDateString(locale, { day: 'numeric', month: 'short' })} · ${time}`;
};

function DotIcon({ id, transport, size }: { id: Step; transport: Transport; size: number }) {
  if (id === 'confirmee') return <IoCheckmark size={size} />;
  if (id === 'preparation') return <IoCubeOutline size={size} />;
  if (id === 'livree') return <IoHome size={size} />;
  if (transport === 'avion') return <IoAirplane size={size} />;
  if (transport === 'bateau') return <IoBoat size={size} />;
  return <MdTwoWheeler size={size + 2} />;
}

/** 4 pastilles : l'étape en cours en cercle plein de 36 px avec son icône, les autres de 12 px. */
export function StepDots({ status, transport, times }: { status: Step; transport: Transport; times: Partial<Record<Step, string>> }) {
  const { t, fmt } = useT();
  const reached = rankOf(status);
  return (
    <ol className="grid grid-cols-4" aria-label={t.suivi.stepsLabel}>
      {DOTS.map((d, i) => {
        const r = rankOf(d.id);
        const done = r <= reached;
        const current = r === reached;
        return (
          <li key={d.id} className="relative flex flex-col items-center text-center" aria-current={current ? 'step' : undefined}>
            {i > 0 && <span aria-hidden className={`absolute end-1/2 top-[18px] h-[3px] w-full -translate-y-1/2 rounded-full ${done ? 'bg-leaf' : 'bg-white/12'}`} />}
            <span className="relative grid h-9 place-items-center">
              {current ? (
                <motion.span layoutId="etape-en-cours" className="grid h-9 w-9 place-items-center rounded-full bg-leaf text-on-leaf shadow-[0_0_0_6px_rgba(126,200,80,0.18)]" transition={{ type: 'spring', damping: 18, stiffness: 240 }}>
                  <DotIcon id={d.id} transport={transport} size={18} />
                </motion.span>
              ) : (
                <span className={`block h-3 w-3 rounded-full ${done ? 'bg-leaf' : 'border-2 border-white/25 bg-bg'}`} />
              )}
            </span>
            <span className={`mt-2 text-[15px] ${current ? 'font-extrabold text-fg' : done ? 'font-bold text-fg-dim' : 'font-semibold text-fg-faint'}`}>{t.suivi.steps[d.id]}</span>
            <span className="mt-0.5 min-h-[20px] text-[14px] tabular-nums text-fg-faint">{done ? hour(fmt.locale, times[d.id]) : ''}</span>
          </li>
        );
      })}
    </ol>
  );
}

/** Bloc livreur (étape « En route » seulement) : nom, Appeler, WhatsApp, temps d'arrivée estimé. */
export function CourierBlock({ courier, etaMin }: { courier: { name: string; phone: string }; etaMin?: number }) {
  const { t } = useT();
  return (
    <div className="flex items-center justify-between gap-5 rounded-card border border-line bg-surface p-5">
      <div className="min-w-0">
        <p className="text-[14px] font-bold uppercase tracking-[0.08em] text-fg-faint">{t.suivi.courierTitle}</p>
        <p className="mt-1 truncate text-[20px] font-extrabold text-fg">{courier.name}</p>
        {etaMin ? <p className="mt-0.5 text-[16px] font-bold text-leaf">{t.suivi.courierEta(etaMin)}</p> : null}
      </div>
      <div className="flex shrink-0 gap-2.5">
        <a href={telLink(courier.phone)} className="inline-flex h-12 items-center gap-2 rounded-full bg-leaf px-5 text-[16px] font-extrabold text-on-leaf hover:brightness-110">
          <IoCall size={18} /> {t.suivi.call}
        </a>
        <a href={waLink(courier.phone)} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center gap-2 rounded-full border border-line-strong px-5 text-[16px] font-extrabold text-fg hover:bg-white/[0.06]">
          <IoLogoWhatsapp size={19} /> WhatsApp
        </a>
      </div>
    </div>
  );
}

/** Détail repliable (articles, total, adresse). */
export function Collapsible({ title, children, defaultOpen = false }: { title: string; children: ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="rounded-card border border-line bg-surface">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex w-full items-center justify-between gap-4 px-6 py-5 text-start">
        <span className="text-[17px] font-extrabold text-fg">{title}</span>
        <motion.span animate={{ rotate: open ? 180 : 0 }} className="text-fg-dim">
          <IoChevronDown size={20} />
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div key="corps" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
            <div className="px-6 pb-6">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Note pour le livreur : 200 caractères, modifiable jusqu'au statut « en route ». */
export function CourierNote({ initial, editable, onSave }: { initial: string; editable: boolean; onSave: (text: string) => Promise<boolean> }) {
  const { t } = useT();
  const [text, setText] = useState(initial);
  const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  if (!editable) {
    return initial ? (
      <div className="mt-5">
        <p className="text-[14px] font-bold uppercase tracking-[0.08em] text-fg-faint">{t.suivi.noteLabel}</p>
        <p className="mt-1 text-[16px] text-fg-dim">« {initial} »</p>
      </div>
    ) : null;
  }
  return (
    <form
      className="mt-5"
      onSubmit={async (e) => {
        e.preventDefault();
        setState('saving');
        setState((await onSave(text.trim())) ? 'saved' : 'error');
      }}
    >
      <label htmlFor="note-livreur" className="text-[14px] font-bold uppercase tracking-[0.08em] text-fg-faint">{t.suivi.noteLabel}</label>
      <textarea
        id="note-livreur"
        value={text}
        maxLength={200}
        rows={3}
        onChange={(e) => {
          setText(e.target.value);
          setState('idle');
        }}
        placeholder={t.suivi.notePlaceholder}
        className="mt-2 w-full resize-none rounded-field border border-line bg-bg/60 px-4 py-3 text-[16px] text-fg outline-none placeholder:text-fg-faint focus:border-leaf/60"
      />
      <div className="mt-2 flex items-center justify-between gap-4">
        <span className="text-[14px] tabular-nums text-fg-faint">{text.length}/200</span>
        <span className="flex items-center gap-3">
          {state === 'saved' && <span className="text-[15px] font-bold text-leaf">{t.suivi.noteSaved}</span>}
          {state === 'error' && <span className="text-[15px] font-bold text-danger">{t.suivi.noteError}</span>}
          <button type="submit" disabled={state === 'saving' || text.trim() === initial.trim()} className="h-11 rounded-full bg-leaf px-5 text-[15px] font-extrabold text-on-leaf disabled:opacity-40">
            {t.suivi.save}
          </button>
        </span>
      </div>
    </form>
  );
}

/**
 * Avis après livraison : feuille du bas qui s'ouvre une seule fois, 1 s après l'arrivée sur la
 * page ; 5 étoiles de 36 px (vert de l'application), commentaire facultatif de 300 caractères.
 */
export function RatingSheet({ reference, account, onSend }: { reference: string; account: string; onSend: (stars: number, comment: string) => Promise<boolean> }) {
  // Noté une fois l'avis bien reçu : « Plus tard » ou un envoi raté la laisse revenir à la visite suivante.
  const { t } = useT();
  const seenKey = `tropicaura-avis:${account}:${reference}`;
  const [open, setOpen] = useState(false);
  const [stars, setStars] = useState(0);
  const [comment, setComment] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'error'>('idle');
  useEffect(() => {
    if (localStorage.getItem(seenKey)) return;
    const id = window.setTimeout(() => setOpen(true), 1000);
    return () => window.clearTimeout(id);
  }, [seenKey]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div key="avis" className="fixed inset-0 z-[80] flex items-end justify-center bg-black/50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)}>
          <motion.div
            role="dialog"
            aria-label={t.suivi.ratingDialog}
            className="w-full max-w-[560px] rounded-t-[30px] border border-line bg-sheet px-8 pb-10 pt-7 shadow-2xl"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 26, stiffness: 260 }}
            onClick={(e) => e.stopPropagation()}
          >
            <span aria-hidden className="mx-auto mb-5 block h-1.5 w-12 rounded-full bg-white/20" />
            <h2 className="text-center text-[24px] font-extrabold text-fg">{t.suivi.ratingTitle}</h2>
            <div className="mt-5 flex justify-center gap-2" role="radiogroup" aria-label={t.suivi.ratingGroup}>
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} type="button" data-press="heart" role="radio" aria-checked={stars === n} aria-label={t.suivi.ratingStar(n)} onClick={() => setStars(n)} className="grid h-12 w-12 place-items-center rounded-full text-leaf">
                  <span data-press-icon>{n <= stars ? <IoStar size={36} /> : <IoStarOutline size={36} />}</span>
                </button>
              ))}
            </div>
            <textarea
              value={comment}
              maxLength={300}
              rows={3}
              onChange={(e) => setComment(e.target.value)}
              placeholder={t.suivi.ratingPlaceholder}
              aria-label={t.suivi.ratingComment}
              className="mt-5 w-full resize-none rounded-field border border-line bg-bg/60 px-4 py-3 text-[16px] text-fg outline-none placeholder:text-fg-faint focus:border-leaf/60"
            />
            <p className="mt-1 text-end text-[14px] tabular-nums text-fg-faint">{comment.length}/300</p>
            {state === 'error' && <p className="mt-2 text-center text-[15px] font-bold text-danger">{t.suivi.ratingError}</p>}
            <div className="mt-4 grid grid-cols-2 gap-3">
              <button type="button" onClick={() => setOpen(false)} className="h-[52px] rounded-full border border-line-strong text-[16px] font-extrabold text-fg">
                {t.suivi.later}
              </button>
              <button
                type="button"
                disabled={stars === 0 || state === 'sending'}
                onClick={async () => {
                  setState('sending');
                  if (await onSend(stars, comment.trim())) {
                    localStorage.setItem(seenKey, '1');
                    setOpen(false);
                  } else setState('error');
                }}
                className="h-[52px] rounded-full bg-leaf text-[16px] font-extrabold text-on-leaf disabled:opacity-40"
              >
                {t.suivi.send}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
