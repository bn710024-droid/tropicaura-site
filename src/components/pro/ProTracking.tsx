import { useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { IoLogoWhatsapp } from 'react-icons/io5';
import { PRO_NOW, dayOf, proSteps, stageOfStatus, stampOf } from '../../lib/proTrack';
import { isPhone } from '../../lib/identity';
import { sendProContact } from '../../lib/follow';
import { useStore } from '../../store/StoreContext';
import { useToast } from '../../store/ToastContext';
import type { OrderItem } from '../../pages/orders/items';

/** Numéro WhatsApp auquel l'équipe écrit : donné par l'acheteur, corrigeable tant que la demande est ouverte. */
function WhatsappLine({ reference, editable }: { reference: string; editable: boolean }) {
  const { account, setAccountWhatsapp } = useStore();
  const toast = useToast();
  const value = account?.whatsapp || account?.phone || '';
  const [draft, setDraft] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const save = async () => {
    if (!draft || !isPhone(draft)) return setError('Indiquez un numéro avec l’indicatif du pays.');
    setBusy(true);
    const ok = await sendProContact(account?.id ?? '', reference, draft.trim());
    setBusy(false);
    if (!ok) return setError('Le numéro n’a pas pu être envoyé. Vérifiez la connexion, puis réessayez.');
    setAccountWhatsapp(draft.trim());
    setDraft(null);
    toast('Numéro enregistré : nous vous écrirons là', { icon: 'check' });
  };
  return (
    <div className="mt-6 border-t border-star/25 pt-5">
      {draft === null ? (
        <div className="flex items-center gap-4">
          <IoLogoWhatsapp size={30} className="shrink-0 text-[#63d486]" />
          <p className="flex-1 text-[16px] text-[#ded5bb]">
            Nous vous écrivons au
            <strong className="block text-[20px] font-extrabold tabular-nums text-fg">{value || 'Numéro manquant'}</strong>
          </p>
          {editable && <button type="button" onClick={() => setDraft(value)} className="h-11 px-2 text-[16px] font-extrabold text-star hover:underline">{value ? 'Modifier' : 'Ajouter'}</button>}
        </div>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); void save(); }}>
          <label htmlFor="wa" className="text-[15px] font-bold text-[#ded5bb]">Votre numéro WhatsApp</label>
          <div className="mt-2 flex gap-3">
            <input id="wa" autoFocus type="tel" value={draft} maxLength={24} onChange={(e) => { setDraft(e.target.value); setError(''); }} aria-invalid={!!error} className="h-12 min-w-0 flex-1 rounded-xl border border-line-strong bg-bg px-4 text-[17px] font-bold text-fg outline-none focus:border-star" />
            <button type="submit" disabled={busy} className="h-12 rounded-full bg-star px-6 text-[16px] font-extrabold text-bg-deep disabled:opacity-60">{busy ? 'Envoi…' : 'Enregistrer'}</button>
            <button type="button" onClick={() => { setDraft(null); setError(''); }} className="h-12 px-3 text-[16px] font-bold text-fg-dim">Annuler</button>
          </div>
          {error && <p role="alert" className="mt-2 text-[15px] font-semibold text-danger">{error}</p>}
        </form>
      )}
    </div>
  );
}

/** Suivi d'une demande pro : où elle en est, le contact WhatsApp, les sept étapes datées, les produits demandés. */
export function ProTracking({ order, cards }: { order: OrderItem; cards: ReactNode }) {
  const navigate = useNavigate();
  const t = order.tracked;
  const stage = t?.stage ?? stageOfStatus(order.status);
  const steps = proSteps(stage, t?.marks ?? [], order.createdAt);
  const over = stage === 'livree' || stage === 'annulee';
  return (
    <>
      {cards}
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(330px,40%)] items-start gap-9 xl:gap-16">
        <div className="min-w-0">
          <section className="rounded-[28px] border border-star/40 bg-[#231c08] p-8">
            <p className="text-[15px] font-bold text-[#ded5bb]">{order.ref} · envoyée le {dayOf(order.createdAt)}</p>
            <h2 data-step-title className="mt-2 font-display text-[36px] leading-[1.15] text-fg">{PRO_NOW[stage].title}</h2>
            <p className="mt-3 text-[18px] leading-[1.6] text-[#ded5bb]">{PRO_NOW[stage].text}</p>
            <WhatsappLine key={order.ref} reference={order.ref} editable={!over} />
          </section>
          <section className="mt-10">
            <h2 className="font-display text-[28px] text-fg">Ce que vous demandez</h2>
            <ul className="mt-2">
              {order.lines.map((l, i) => (
                <li key={`${l.key}-${i}`} className="flex min-h-[92px] items-center gap-5 border-b border-line">
                  <img src={order.wares[i]?.src} alt="" className="h-16 w-16 shrink-0 object-contain" />
                  <span className="min-w-0 flex-1 text-[17px] font-bold text-fg">{l.text}</span>
                  <span className="shrink-0 text-[18px] font-extrabold tabular-nums text-fg">{l.amount}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-4 space-y-2 text-[16px]">
              <div className="flex items-baseline justify-between"><dt className="text-fg-dim">Estimation</dt><dd className="text-[22px] font-extrabold tabular-nums text-fg">{order.total}</dd></div>
              {order.facts.map(([k, v]) => <div key={k} className="flex justify-between"><dt className="text-fg-dim">{k}</dt><dd className="font-bold text-fg">{v}</dd></div>)}
            </dl>
            {order.note && <p className="mt-4 text-[16px] text-fg-dim">« {order.note} »</p>}
            {order.canReorder && (
              <button type="button" onClick={() => { order.reorder(); navigate('/demande'); }} className="mt-7 h-[52px] rounded-full border border-line-strong px-7 text-[16px] font-extrabold text-fg hover:bg-white/[0.06]">Refaire cette demande</button>
            )}
          </section>
        </div>
        <ol aria-label={`Étapes de la demande ${order.ref}`} className="rounded-[28px] border border-line bg-[#14180f] px-6 pb-5 pt-8 xl:px-8">
          {steps.map((s, i) => (
            <li key={s.id} aria-current={s.state === 'now' ? 'step' : undefined} className="relative flex min-h-[58px] items-baseline justify-between gap-4 pl-11">
              {i < steps.length - 1 && <span aria-hidden className={`absolute bottom-[-10px] left-[10px] top-[14px] w-0.5 ${s.state === 'done' && steps[i + 1].state !== 'todo' ? 'bg-star' : 'bg-[#33382b]'}`} />}
              <span aria-hidden className={`absolute rounded-full ${s.state === 'now' ? 'left-0 top-[2px] h-[22px] w-[22px] border-[6px] border-star bg-bg' : s.state === 'done' ? 'left-1 top-[6px] h-[14px] w-[14px] bg-star' : 'left-1 top-[6px] h-[14px] w-[14px] border-2 border-[#555b49] bg-bg'}`} />
              <span className={`whitespace-nowrap text-[18px] font-extrabold ${s.state === 'todo' ? 'text-fg-faint' : 'text-fg'}`}>{s.label}</span>
              <span className="shrink-0 whitespace-nowrap text-[14px] tabular-nums text-fg-dim xl:text-[15px]">{stampOf(s.at)}</span>
            </li>
          ))}
        </ol>
      </div>
    </>
  );
}
