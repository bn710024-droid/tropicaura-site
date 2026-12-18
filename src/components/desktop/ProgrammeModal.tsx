import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X, CalendarIcon, ChevronDown } from 'lucide-react';
import { useStore } from '../../store/StoreContext';
import { useToast } from '../../store/ToastContext';
import type { Product } from '../../lib/types';
import { useT } from '../../i18n';

type Mode = 'avion' | 'bateau' | 'standard';
/** Mention lue par l'équipe dans la tour : reste en français, quelle que soit la langue du site. */
const MODE_FOR_TEAM: Record<Mode, string> = { avion: 'Avion', bateau: 'Bateau', standard: 'Standard' };

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const field = 'h-[46px] w-full rounded-[14px] border border-[#2a3022] bg-[#11140d] px-4 text-[15px] text-fg outline-none focus:border-leaf transition-colors';

/** « Faire un programme » : fenêtre centrée de 640 px (Échap ferme). Compte obligatoire. */
export function ProgrammeModal({ open, onClose, product }: { open: boolean; onClose: () => void; product: Product }) {
  const { sendProgramme, account } = useStore();
  const toast = useToast();
  const { t } = useT();
  const tp = t.pro.programme;
  const calibres = product.pro?.calibres ?? [];
  // Modes de transport proposés pour ce produit (offres de la tour), dans leur ordre.
  const modes = [...new Set((product.wholesale ?? []).map((o) => o.mode ?? 'standard'))];
  const [mode, setMode] = useState<Mode | null>(modes[0] ?? null);
  const [picked, setPicked] = useState<string[]>([]);
  const [packaging, setPackaging] = useState(product.pro?.packaging ?? '');
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState<'kg' | 'tonnes' | 'conteneurs'>(modes[0] === 'bateau' ? 'conteneurs' : 'tonnes');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [frequency, setFrequency] = useState<'hebdomadaire' | 'mensuelle' | 'ponctuelle'>('hebdomadaire');
  const [country, setCountry] = useState(account?.country ?? '');
  const [place, setPlace] = useState('');
  const [details, setDetails] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const submit = async () => {
    const q = Number(quantity.replace(',', '.'));
    if (!(q > 0)) return setError(tp.errQty);
    if (!DAY.test(start)) return setError(tp.errStart);
    if (end && end < start) return setError(tp.errEnd);
    setError('');
    setBusy(true);
    // `mode` : la tour ne le range pas encore (programmeOf) ; recopié en tête des précisions pour
    // que l'équipe le lise dès maintenant.
    const said = mode ? `Mode de transport : ${MODE_FOR_TEAM[mode]}.` : '';
    // Le texte du client n'est jamais coupé par la mention : il garde 600 caractères moins la mention.
    const text = [said, details.trim().slice(0, 600 - said.length - 1)].filter(Boolean).join('\n');
    const r = await sendProgramme({ productId: product.id, product: product.name, calibres: picked, packaging, quantity: q, unit, start, end: end || null, frequency, destination: { country, place }, details: text, mode });
    setBusy(false);
    toast(r.ok ? tp.sent(r.reference) : tp.failed, { icon: r.ok ? 'check' : undefined });
    if (r.ok) onClose();
  };

  // Portail vers <body> : la fiche est dans des blocs animés (transform), qui feraient de
  // « fixed » une position relative à la carte au lieu de l'écran.
  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[80] grid place-items-center p-4" role="dialog" aria-modal="true" aria-label={tp.title}>
          <motion.button type="button" aria-label={t.common.close} onClick={onClose} className="absolute inset-0 bg-black/70 backdrop-blur-md" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.div initial={{ opacity: 0, y: 30, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20, scale: 0.95 }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }} className="relative max-h-[90dvh] w-full max-w-[640px] overflow-y-auto rounded-[32px] border border-[#2a3022] bg-sheet p-8 text-fg shadow-[0_40px_80px_rgba(0,0,0,0.6)]">
            
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-[32px] leading-tight">{tp.title}</h2>
                <p className="mt-2 text-[15px] leading-relaxed text-fg-dim max-w-[480px]">
                  {tp.intro(product.name)}
                </p>
              </div>
              <button type="button" onClick={onClose} aria-label={t.common.close} className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#22281a] text-fg-dim transition-colors hover:bg-[#2a3022] hover:text-white"><X size={20} /></button>
            </div>

            <div className="mt-8 space-y-6">
              {calibres.length > 0 && (
                <div>
                  <p className="mb-2.5 text-[14px] font-bold text-fg-dim">{tp.calibres}</p>
                  <div className="flex flex-wrap gap-2.5">
                    {calibres.map((c) => (
                      <button key={c} type="button" aria-pressed={picked.includes(c)} onClick={() => setPicked((l) => (l.includes(c) ? l.filter((x) => x !== c) : [...l, c]))} className={`h-11 rounded-full border px-5 text-[14px] font-bold transition-colors ${picked.includes(c) ? 'border-leaf bg-leaf/15 text-leaf' : 'border-[#2a3022] bg-[#11140d] text-fg-dim hover:border-[#3a422f]'}`}>{tp.calibre(c)}</button>
                    ))}
                  </div>
                </div>
              )}

              {modes.length > 0 && (
                <div>
                  <p className="mb-2.5 text-[14px] font-bold text-fg-dim">{t.pro.transportMode}</p>
                  <div className="flex gap-2 rounded-full border border-[#2a3022] bg-[#11140d] p-1.5" role="radiogroup" aria-label={t.pro.transportMode}>
                    {modes.map((m) => (
                      <button
                        key={m}
                        type="button"
                        role="radio"
                        aria-checked={mode === m}
                        onClick={() => {
                          setMode(m);
                          if (m === 'bateau') setUnit('conteneurs');
                          else if (unit === 'conteneurs') setUnit('tonnes');
                        }}
                        className={`h-[42px] flex-1 rounded-full text-[14px] font-bold transition-all duration-300 ${mode === m ? 'bg-leaf text-on-leaf shadow-sm' : 'text-fg-dim hover:text-white'}`}
                      >
                        {t.pro.mode[m]}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="mb-2.5 block text-[14px] font-bold text-fg-dim">{tp.packaging}</label>
                <input className={field} value={packaging} onChange={(e) => setPackaging(e.target.value)} maxLength={120} />
              </div>

              <div className="grid grid-cols-[1fr_auto] items-end gap-3">
                <div>
                  <label className="mb-2.5 block text-[14px] font-bold text-fg-dim">{tp.totalQty}</label>
                  <input className={field} inputMode="decimal" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
                </div>
                <div className="relative">
                  <select aria-label={tp.unit} className={`${field} w-[140px] appearance-none pe-10`} value={unit} onChange={(e) => setUnit(e.target.value as typeof unit)}>
                    <option value="kg">{tp.units.kg}</option>
                    <option value="tonnes">{tp.units.tonnes}</option>
                    <option value="conteneurs">{tp.units.conteneurs}</option>
                  </select>
                  <ChevronDown size={16} className="absolute end-4 top-1/2 -translate-y-1/2 text-fg-dim pointer-events-none" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="relative">
                  <label className="mb-2.5 block text-[14px] font-bold text-fg-dim">{tp.start}</label>
                  <input type="date" className={`${field} appearance-none [&::-webkit-calendar-picker-indicator]:opacity-0`} value={start} onChange={(e) => setStart(e.target.value)} />
                  <CalendarIcon size={16} className="absolute end-4 top-[38px] text-fg-dim pointer-events-none" />
                </div>
                <div className="relative">
                  <label className="mb-2.5 block text-[14px] font-bold text-fg-dim">{tp.end}</label>
                  <input type="date" className={`${field} appearance-none [&::-webkit-calendar-picker-indicator]:opacity-0`} value={end} onChange={(e) => setEnd(e.target.value)} />
                  <CalendarIcon size={16} className="absolute end-4 top-[38px] text-fg-dim pointer-events-none" />
                </div>
              </div>

              <div className="flex gap-2 rounded-full bg-[#11140d] p-1.5 border border-[#2a3022]" role="radiogroup" aria-label={tp.frequency}>
                {(['hebdomadaire', 'mensuelle', 'ponctuelle'] as const).map((v) => (
                  <button key={v} type="button" role="radio" aria-checked={frequency === v} onClick={() => setFrequency(v)} className={`h-[42px] flex-1 rounded-full text-[14px] font-bold transition-all duration-300 ${frequency === v ? 'bg-leaf text-on-leaf shadow-sm' : 'text-fg-dim hover:text-white'}`}>{tp.frequencies[v]}</button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-2.5 block text-[14px] font-bold text-fg-dim">{tp.country}</label>
                  <input className={field} value={country} onChange={(e) => setCountry(e.target.value)} maxLength={60} />
                </div>
                <div>
                  <label className="mb-2.5 block text-[14px] font-bold text-fg-dim">{tp.place}</label>
                  <input className={field} value={place} onChange={(e) => setPlace(e.target.value)} maxLength={80} />
                </div>
              </div>

              <div>
                <label className="mb-2.5 block text-[14px] font-bold text-fg-dim">{tp.details}</label>
                <textarea className={`${field} min-h-28 py-3 resize-none`} value={details} onChange={(e) => setDetails(e.target.value)} maxLength={600} />
              </div>
            </div>

            {error && <p role="alert" className="mt-4 text-[14px] font-semibold text-danger">{error}</p>}
            
            <button type="button" onClick={submit} disabled={busy} className="mt-8 h-[54px] w-full rounded-full bg-leaf text-[16px] font-extrabold text-on-leaf shadow-[0_12px_24px_rgba(168,213,79,0.25)] transition-all hover:brightness-105 active:scale-[0.98] disabled:opacity-60 disabled:active:scale-100">
              {busy ? tp.sending : tp.send}
            </button>
            
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
