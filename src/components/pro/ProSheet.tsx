import { useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { IoClose, IoRibbonOutline } from 'react-icons/io5';
import { campaignOf } from '../../lib/proTrack';
import { certificatesOf } from '../../lib/certificates';
import type { ProCertificate, ProDoc } from '../../lib/tower';
import { useT } from '../../i18n';

/** Date de validité « AAAA-MM-JJ » lue à midi : aucun fuseau ne la fait reculer d'un jour. */
const noon = (day: string) => (/^\d{4}-\d{2}-\d{2}$/.test(day) ? `${day}T12:00:00` : day);

/** Campagne agricole : jours restants, dates, et sa place sur les douze mois à venir. */
export function Campaign({ campaign }: { campaign: ProDoc['campaign'] }) {
  const { t } = useT();
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 60000);
    return () => window.clearInterval(t);
  }, []);
  const c = campaignOf(campaign, now);
  if (!c) return null;
  return (
    <section aria-label={t.pro.campaign} className="border-y border-line py-9">
      <div className="flex items-center gap-7">
        {c.days !== null && <p className="font-label text-[150px] font-black leading-[0.8] text-star tabular-nums [@media(max-height:700px)]:text-[110px]" style={{ letterSpacing: '-0.02em' }}>{c.days}</p>}
        <div>
          <p className="max-w-[420px] font-display text-[34px] leading-[1.15] text-fg">{c.title}</p>
          <p className="mt-2 text-[17px] text-fg-dim">{c.detail}</p>
        </div>
      </div>
      <div aria-hidden className="relative mt-8 h-3 rounded-full bg-white/[0.08]">
        <span className="absolute inset-y-0 rounded-full bg-star" style={{ left: `${c.from * 100}%`, width: `${Math.max(1.5, (c.to - c.from) * 100)}%` }} />
        <span className="absolute -inset-y-1.5 w-[3px] rounded-full bg-white" style={{ left: `${c.today * 100}%` }} />
      </div>
      <div aria-hidden className="mt-3 grid grid-cols-12 text-[15px] font-bold text-fg-faint">
        {c.months.map((m, i) => <span key={i} className={m.on ? 'text-fg' : undefined}>{m.short}</span>)}
      </div>
    </section>
  );
}

/** Le produit en clair : une case vide dans la tour n'affiche rien ici. */
export function ProFacts({ pro }: { pro: ProDoc }) {
  const { t, fmt } = useT();
  const f = t.pro.facts;
  const facts = (
    [
      [f.varieties, pro.varieties.join(', ')],
      [f.calibres, pro.calibres.join(', ')],
      [f.packaging, pro.packaging],
      [f.quality, pro.quality],
      [f.volume, pro.volume ? `${fmt.number(pro.volume.amount, 2)} ${pro.volume.unit}` : ''],
      [f.port, pro.logistics.port],
      [f.airport, pro.logistics.airport],
      [f.station, pro.logistics.station],
    ] as const
  ).filter(([, v]) => !!v);
  if (facts.length === 0) return null;
  return (
    <section>
      <h2 className="font-display text-[28px] text-fg">{f.title}</h2>
      <dl className="mt-3">
        {facts.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-8 border-b border-line py-3.5 text-[17px]">
            <dt className="text-fg-dim">{k}</dt>
            <dd className="text-end font-bold text-fg">{v}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function Dialog({ label, onClose, children }: { label: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={label} className="fixed inset-0 z-[90] flex flex-col bg-[#070905]/95 px-12 py-8 text-fg backdrop-blur-md">
      {children}
    </div>,
    document.body,
  );
}

function CertificateViewer({ certificate: c, onClose }: { certificate: ProCertificate; onClose: () => void }) {
  const [big, setBig] = useState(false);
  const { t, fmt } = useT();
  const tc = t.pro.cert;
  return (
    <Dialog label={tc.dialog(c.name)} onClose={onClose}>
      <div className="flex items-start justify-between gap-8">
        <div>
          <h2 className="font-display text-[30px] leading-tight">{c.name}</h2>
          <p className="mt-1 text-[16px] text-fg-dim">{[c.number && tc.number(c.number), c.holder && tc.holder(c.holder), c.until && tc.until(fmt.date(noon(c.until)))].filter(Boolean).join(' · ')}</p>
        </div>
        <button type="button" autoFocus onClick={onClose} aria-label={t.common.close} title={t.pro.media.closeEsc} className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-white/[0.1] hover:bg-white/[0.18]"><IoClose size={22} /></button>
      </div>
      {/* Papier clair : un certificat détouré, au texte noir, reste lisible. Un clic agrandit. */}
      <div className={`mt-6 min-h-0 flex-1 ${big ? 'overflow-auto' : 'overflow-hidden'}`}>
        <button type="button" onClick={() => setBig((v) => !v)} aria-label={big ? tc.shrink : tc.enlarge} className={`mx-auto block ${big ? 'w-[1500px] max-w-none cursor-zoom-out' : 'h-full cursor-zoom-in'}`}>
          <img src={c.image} alt={tc.document(c.name)} className={`rounded-md bg-[#f8f6ef] ${big ? 'w-full' : 'h-full max-w-full object-contain'}`} />
        </button>
      </div>
    </Dialog>
  );
}

export function Certificates({ pro }: { pro: ProDoc }) {
  const list = certificatesOf(pro);
  const { t, fmt } = useT();
  const tc = t.pro.cert;
  const [open, setOpen] = useState<ProCertificate | null>(null);
  if (list.length === 0) return null;
  return (
    <section>
      <h2 className="font-display text-[28px] text-fg">{list.length > 1 ? tc.many : tc.one}</h2>
      <div className="mt-4 space-y-3">
        {list.map((c, i) => {
          const body = (
            <>
              {c.image ? <img src={c.image} alt="" className="h-[84px] w-[62px] shrink-0 rounded-[5px] bg-[#f8f6ef] object-contain" /> : <IoRibbonOutline size={28} className="shrink-0 text-[#9fdc84]" />}
              <span className="min-w-0 flex-1 text-start">
                <span className="block text-[18px] font-extrabold text-fg">{c.name}</span>
                <span className="block text-[15px] text-fg-dim">{[c.until && tc.until(fmt.date(noon(c.until))), c.holder && tc.holder(c.holder)].filter(Boolean).join(' · ')}</span>
              </span>
              {c.image && <span className="text-[16px] font-extrabold text-[#9fdc84]">{tc.show}</span>}
            </>
          );
          const cls = 'flex w-full items-center gap-4 rounded-[20px] border border-[#9fdc84]/35 bg-[#5fb04a]/10 p-3.5 pe-5';
          return c.image ? (
            <button key={`${i}-${c.name}`} type="button" onClick={() => setOpen(c)} aria-label={tc.showNamed(c.name)} className={`${cls} transition-colors hover:bg-[#5fb04a]/20`}>{body}</button>
          ) : (
            <div key={`${i}-${c.name}`} className={cls}>{body}</div>
          );
        })}
      </div>
      {open && <CertificateViewer certificate={open} onClose={() => setOpen(null)} />}
    </section>
  );
}
