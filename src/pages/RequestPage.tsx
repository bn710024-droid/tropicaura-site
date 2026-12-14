import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { PageShell } from '../components/PageShell';
import { Stepper } from '../components/Stepper';
import { BumpText } from '../components/BumpText';
import { EmptyState } from '../components/EmptyState';
import { useStore } from '../store/StoreContext';
import { useToast } from '../store/ToastContext';
import { money } from '../lib/format';
import { quantityText, round2 } from '../lib/rules';
import { cartLineVariants } from '../lib/motion';
import type { RequestLine } from '../lib/types';

const MODE: Record<RequestLine['mode'], string> = { avion: 'Avion', bateau: 'Bateau', standard: 'Standard' };
const NOTE_MAX = 600;
const qtyOf = (r: RequestLine, q: number) => quantityText({ unit: r.unit === 'kg' ? 'kg' : 'unit', noun: r.noun }, q);

/**
 * « Ma demande » (grossistes et importateurs) — comme l'onglet Demandes de l'application : les
 * offres ajoutées depuis les fiches, quantités et lignes modifiables, montant indicatif, message
 * facultatif. Rien ne part tout seul : « Envoyer » ouvre une confirmation, puis la demande part
 * en une fois. Compte obligatoire pour envoyer (les prix restent visibles sans compte).
 */
export function RequestPage() {
  const { cartLines, resolveRequestLine, setQty, incoterm, setIncoterm, account, sendRequest, isPro } = useStore();
  const toast = useToast();
  const navigate = useNavigate();
  const [note, setNote] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const lines = cartLines.map((l) => ({ l, r: resolveRequestLine(l.id) })).filter((x): x is { l: (typeof cartLines)[number]; r: RequestLine } => !!x.r);
  const totals = new Map<string, number>();
  for (const { l, r } of lines) if (r.unitPrice !== null) totals.set(r.currency, round2((totals.get(r.currency) ?? 0) + r.unitPrice * l.qty));
  const unpriced = lines.filter(({ r }) => r.unitPrice === null).length;

  const remove = (lineId: string, qty: number, name: string) => {
    setQty(lineId, 0);
    toast(`${name} retiré de la demande`, { icon: 'trash', action: { label: 'Annuler', onPress: () => setQty(lineId, qty) } });
  };

  const submit = async () => {
    setBusy(true);
    setError('');
    const r = await sendRequest(note);
    setBusy(false);
    if (!r.ok) {
      setError('Envoi impossible pour le moment. Votre demande est gardée : réessayez dans un instant.');
      return;
    }
    setConfirming(false);
    toast(`Demande ${r.reference} envoyée à notre équipe`, { icon: 'check' });
    navigate('/commandes', { replace: true });
  };

  // Particuliers : leur équivalent est le panier.
  if (!isPro) return <Navigate to="/panier" replace />;

  return (
    <PageShell scene="panier" title="Ma demande">
      {lines.length === 0 ? (
        <EmptyState
          underPhoto
          title="Votre demande est vide"
          body="Ajoutez des produits depuis leur fiche : ils s'ajoutent ici, et rien ne part avant que vous envoyiez."
          cta="Voir le catalogue"
          onPress={() => navigate('/')}
        />
      ) : (
        <div className="grid grid-cols-[minmax(0,1fr)_380px] items-start gap-10">
          <div className="space-y-3">
            <AnimatePresence initial={false}>
              {lines.map(({ l, r }) => {
                const atMin = l.qty <= r.min;
                return (
                  <motion.div key={l.id} layout variants={cartLineVariants} initial="hidden" animate="show" exit="exit" className="flex items-center gap-5 rounded-card border border-line bg-surface p-4">
                    <Link to={`/produit/${r.product.id}`} aria-label={r.product.name} className="relative flex h-24 w-24 shrink-0 items-center justify-center">
                      <div className="absolute h-16 w-16 rounded-full opacity-60 blur-xl" style={{ backgroundColor: r.product.tint }} />
                      <img src={r.product.image} alt="" className="relative h-20 w-20 object-contain" />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-[17px] font-bold text-fg">{r.product.name}</p>
                          <p className="truncate text-[15px] text-fg-faint">
                            {MODE[r.mode]} · {r.shownPrice === null ? 'Prix sur demande' : `${money(r.shownPrice, r.currency)} ${r.shownUnit} · ${incoterm}`}
                          </p>
                        </div>
                        <BumpText className="shrink-0 tabular-nums font-extrabold text-fg" value={r.unitPrice === null ? 'Sur demande' : money(round2(r.unitPrice * l.qty), r.currency)} />
                      </div>
                      <div className="mt-2 flex items-center gap-3">
                        <Stepper
                          compact
                          label={qtyOf(r, l.qty)}
                          minusRemoves={atMin}
                          canPlus={l.qty + r.step <= r.max}
                          onMinus={() => (atMin ? remove(l.id, l.qty, r.product.name) : setQty(l.id, round2(l.qty - r.step)))}
                          onPlus={() => setQty(l.id, round2(l.qty + r.step))}
                        />
                        <span className="text-[14px] text-fg-faint">min. {qtyOf(r, r.min)} · palier {qtyOf(r, r.step)}</span>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          <aside aria-label="Envoi de la demande" className="sticky top-[100px] rounded-card border border-line bg-surface p-7 backdrop-blur-xl">
            <div className="flex gap-1 rounded-full bg-black/25 p-1" role="radiogroup" aria-label="Incoterm">
              {(['EXW', 'FOB'] as const).map((t) => (
                <button key={t} type="button" role="radio" aria-checked={t === incoterm} onClick={() => setIncoterm(t)} className={`h-9 flex-1 rounded-full text-[14px] font-extrabold transition ${t === incoterm ? 'bg-white/90 text-black' : 'text-fg-dim hover:text-fg'}`}>
                  {t}
                </button>
              ))}
            </div>
            <div className="mt-5 space-y-1">
              {[...totals.entries()].map(([cur, amount]) => (
                <div key={cur} className="flex items-baseline justify-between">
                  <span className="text-sm font-semibold text-fg-dim">Montant indicatif{totals.size > 1 ? ` · ${cur}` : ''}</span>
                  <BumpText className="tabular-nums text-2xl font-extrabold text-fg" value={money(amount, cur)} />
                </div>
              ))}
              {unpriced > 0 && <p className="text-[15px] text-star">{unpriced} ligne{unpriced > 1 ? 's' : ''} au prix à confirmer</p>}
            </div>
            <label className="mt-6 block">
              <span className="flex items-baseline justify-between text-[14px] font-bold text-fg-dim">
                Message (facultatif)
                <span className="font-medium text-fg-faint">{note.length}/{NOTE_MAX}</span>
              </span>
              <textarea value={note} onChange={(e) => setNote(e.target.value.slice(0, NOTE_MAX))} rows={4} placeholder="Calibre, conditionnement, date de livraison…" className="mt-2 w-full resize-none rounded-2xl border border-line bg-bg/60 px-4 py-3 text-[15px] text-fg outline-none placeholder:text-fg-faint focus:border-leaf" />
            </label>
            {account ? (
              <button type="button" data-press="dock" onClick={() => setConfirming(true)} className="mt-5 flex h-14 w-full items-center justify-center rounded-full bg-gradient-to-b from-[#ffd97a] to-[#e0a92c] text-[16px] font-extrabold text-black">
                Envoyer ma demande · {lines.length} produit{lines.length > 1 ? 's' : ''}
              </button>
            ) : (
              <button type="button" data-press="dock" onClick={() => navigate('/compte')} className="mt-5 flex h-14 w-full items-center justify-center rounded-full bg-star text-[16px] font-extrabold text-bg-deep">
                Créer mon compte pour envoyer
              </button>
            )}
            <p className="mt-3 text-[14px] text-fg-faint">Rien n'est payé ici. {account ? `Nous vous écrivons sur WhatsApp au ${account.whatsapp || account.phone} pour confirmer prix, volumes et transport.` : 'Nous vous écrivons sur WhatsApp pour confirmer prix, volumes et transport.'}</p>
          </aside>
        </div>
      )}
      <Confirm open={confirming} busy={busy} error={error} onCancel={() => setConfirming(false)} onConfirm={submit} lines={lines.map(({ l, r }) => `${r.product.name} · ${MODE[r.mode]} · ${qtyOf(r, l.qty)}`)} note={note} incoterm={incoterm} />
    </PageShell>
  );
}

/** Dernier contrôle avant l'envoi : la liste exacte de ce qui part. Échap ou « Modifier » ferme. */
function Confirm({ open, busy, error, onCancel, onConfirm, lines, note, incoterm }: { open: boolean; busy: boolean; error: string; onCancel: () => void; onConfirm: () => void; lines: string[]; note: string; incoterm: string }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !busy && onCancel();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, busy, onCancel]);
  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[80] grid place-items-center p-4" role="dialog" aria-modal="true" aria-label="Confirmer l'envoi de la demande">
          <motion.button type="button" aria-label="Modifier" onClick={() => !busy && onCancel()} className="absolute inset-0 bg-black/70 backdrop-blur-md" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.div initial={{ opacity: 0, y: 24, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16 }} transition={{ duration: 0.32, ease: [0.215, 0.61, 0.355, 1] }} className="relative w-full max-w-[520px] rounded-[28px] border border-line-strong bg-sheet p-7 text-fg">
            <h2 className="font-display text-[28px] leading-tight">Envoyer la demande ?</h2>
            <p className="mt-1 text-[15px] text-fg-dim">Incoterm {incoterm}. Vérifiez la liste : elle part telle quelle à notre équipe.</p>
            <ul className="mt-5 max-h-[40dvh] space-y-2 overflow-y-auto">
              {lines.map((t) => (
                <li key={t} className="rounded-xl border border-line bg-bg/60 px-4 py-2.5 text-[15px] font-semibold">{t}</li>
              ))}
            </ul>
            {note.trim() && <p className="mt-4 text-[15px] text-fg-dim">« {note.trim()} »</p>}
            {error && <p role="alert" className="mt-4 text-[14px] font-semibold text-danger">{error}</p>}
            <div className="mt-6 grid grid-cols-2 gap-3">
              <button type="button" onClick={onCancel} disabled={busy} className="h-12 rounded-full border border-line-strong text-[15px] font-extrabold text-fg disabled:opacity-50">Modifier</button>
              <button type="button" data-press="dock" onClick={onConfirm} disabled={busy} className="h-12 rounded-full bg-gradient-to-b from-[#ffd97a] to-[#e0a92c] text-[15px] font-extrabold text-black disabled:opacity-60">{busy ? 'Envoi…' : "Confirmer l'envoi"}</button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
