import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useStore } from '../../store/StoreContext';
import { useToast } from '../../store/ToastContext';
import type { Product } from '../../lib/types';

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const field = 'h-12 w-full rounded-2xl border border-line-strong bg-surface px-4 text-[15px] font-semibold text-fg outline-none focus:border-leaf';

/** « Faire un programme » : fenêtre centrée de 560 px (Échap ferme). Compte obligatoire. */
export function ProgrammeModal({ open, onClose, product }: { open: boolean; onClose: () => void; product: Product }) {
  const { sendProgramme, account } = useStore();
  const toast = useToast();
  const calibres = product.pro?.calibres ?? [];
  const [picked, setPicked] = useState<string[]>([]);
  const [packaging, setPackaging] = useState(product.pro?.packaging ?? '');
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState<'kg' | 'tonnes' | 'conteneurs'>('tonnes');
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
    if (!(q > 0)) return setError('Indiquez la quantité totale.');
    if (!DAY.test(start)) return setError('Indiquez la date de début.');
    if (end && end < start) return setError('La fin doit suivre le début.');
    setError('');
    setBusy(true);
    const r = await sendProgramme({ productId: product.id, product: product.name, calibres: picked, packaging, quantity: q, unit, start, end: end || null, frequency, destination: { country, place }, details });
    setBusy(false);
    toast(r.ok ? `Programme ${r.reference} envoyé à notre équipe` : 'Envoi impossible pour le moment. Réessayez.', { icon: r.ok ? 'check' : undefined });
    if (r.ok) onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[80] grid place-items-center p-4" role="dialog" aria-modal="true" aria-label="Faire un programme">
          <motion.button type="button" aria-label="Fermer" onClick={onClose} className="absolute inset-0 bg-black/60 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.div initial={{ opacity: 0, y: 24, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} className="relative max-h-[88dvh] w-full max-w-[560px] overflow-y-auto rounded-[28px] border border-line-strong bg-sheet p-7 text-fg">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-[26px]">Faire un programme</h2>
              <button type="button" onClick={onClose} aria-label="Fermer" className="grid h-11 w-11 place-items-center rounded-full bg-surface-strong"><X size={19} /></button>
            </div>
            <p className="mt-1 text-[14px] text-fg-dim">{product.name} · une quantité livrée dans le temps. Notre équipe vous contacte pour la mettre en place.</p>
            {calibres.length > 0 && (
              <div className="mt-5">
                <p className="mb-2 text-[13px] font-bold text-fg-dim">Calibres</p>
                <div className="flex flex-wrap gap-2">
                  {calibres.map((c) => (
                    <button key={c} type="button" aria-pressed={picked.includes(c)} onClick={() => setPicked((l) => (l.includes(c) ? l.filter((x) => x !== c) : [...l, c]))} className={`h-10 rounded-full border px-4 text-[14px] font-bold ${picked.includes(c) ? 'border-leaf bg-leaf-wash text-leaf' : 'border-line-strong text-fg-dim'}`}>Calibre {c}</button>
                  ))}
                </div>
              </div>
            )}
            <label className="mt-4 block text-[13px] font-bold text-fg-dim">Conditionnement<input className={`${field} mt-1.5`} value={packaging} onChange={(e) => setPackaging(e.target.value)} maxLength={120} /></label>
            <div className="mt-4 grid grid-cols-[1fr_auto] items-end gap-2">
              <label className="block text-[13px] font-bold text-fg-dim">Quantité totale<input className={`${field} mt-1.5`} inputMode="decimal" value={quantity} onChange={(e) => setQuantity(e.target.value)} /></label>
              <select aria-label="Unité" className={`${field} w-auto`} value={unit} onChange={(e) => setUnit(e.target.value as typeof unit)}><option value="kg">kg</option><option value="tonnes">tonnes</option><option value="conteneurs">conteneurs</option></select>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <label className="block text-[13px] font-bold text-fg-dim">Début<input type="date" className={`${field} mt-1.5`} value={start} onChange={(e) => setStart(e.target.value)} /></label>
              <label className="block text-[13px] font-bold text-fg-dim">Fin (facultatif)<input type="date" className={`${field} mt-1.5`} value={end} onChange={(e) => setEnd(e.target.value)} /></label>
            </div>
            <div className="mt-4 flex gap-1 rounded-full bg-surface p-1" role="radiogroup" aria-label="Fréquence">
              {([['hebdomadaire', 'Chaque semaine'], ['mensuelle', 'Chaque mois'], ['ponctuelle', 'Ponctuelle']] as const).map(([v, l]) => (
                <button key={v} type="button" role="radio" aria-checked={frequency === v} onClick={() => setFrequency(v)} className={`h-10 flex-1 rounded-full text-[13.5px] font-bold ${frequency === v ? 'bg-leaf text-on-leaf' : 'text-fg-dim'}`}>{l}</button>
              ))}
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <label className="block text-[13px] font-bold text-fg-dim">Pays de destination<input className={`${field} mt-1.5`} value={country} onChange={(e) => setCountry(e.target.value)} maxLength={60} /></label>
              <label className="block text-[13px] font-bold text-fg-dim">Port ou ville<input className={`${field} mt-1.5`} value={place} onChange={(e) => setPlace(e.target.value)} maxLength={80} /></label>
            </div>
            <label className="mt-4 block text-[13px] font-bold text-fg-dim">Précisions<textarea className={`${field} mt-1.5 h-24 py-3`} value={details} onChange={(e) => setDetails(e.target.value)} maxLength={600} /></label>
            {error && <p role="alert" className="mt-3 text-[14px] font-semibold text-danger">{error}</p>}
            <button type="button" onClick={submit} disabled={busy} className="mt-5 h-13 h-[52px] w-full rounded-full bg-leaf text-[15.5px] font-extrabold text-on-leaf disabled:opacity-60">{busy ? 'Envoi…' : 'Envoyer le programme'}</button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
