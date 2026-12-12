import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { IoAdd, IoCheckmark, IoRemove } from 'react-icons/io5';
import { useStore } from '../../store/StoreContext';
import { money, qtyLabel } from '../../lib/format';
import { quantityText, resolveOffer } from '../../lib/rules';
import type { Product, ProductFormat } from '../../lib/types';
import { ProgrammeModal } from './ProgrammeModal';
import { BumpText } from '../BumpText';
import { WasPrice } from '../PromoBits';
import { offersOn } from '../../lib/promos';
import { promoRule, promoTag, themeOf } from '../../lib/promotions';
import { flyToCart } from '../../lib/flight';

/** « Ajouté » sur le bouton pendant 1,6 s après un ajout, comme le dock de l'application (screens/ProductScreen.tsx). */
const ADDED_MS = 1600;
function useAdded() {
  const [on, setOn] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return {
    on,
    show: () => {
      setOn(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setOn(false), ADDED_MS);
    },
  };
}


/** Le produit de la scène (la photo affichée, emballage compris) vole jusqu'à la barre du bas. */
function flyFromStage() {
  const all = document.querySelectorAll<HTMLElement>('[data-fly-source]');
  const el = all[all.length - 1];
  flyToCart(el, el?.dataset.flySource);
}

const STATUS: Record<string, string> = { disponible: 'Disponible', bientot: 'Bientôt', programme: 'Sur programme', hors_saison: 'Hors saison' };
const FADE = { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.3 } };

export function countdown(start: string | null | undefined, now = Date.now()) {
  if (!start) return null;
  const ms = new Date(`${start}T00:00:00`).getTime() - now;
  if (!(ms > 0)) return null;
  const d = Math.floor(ms / 86400000);
  const h = Math.floor((ms % 86400000) / 3600000);
  return d > 0 ? `${d} j ${h} h` : `${h} h`;
}

const grams = (g: number) => (g >= 1000 ? `${(g / 1000).toLocaleString('fr-FR')} kg` : `${g} g`);

/**
 * Photo « emballage seul » envoyée par la tour. Sans photo, rien : ni icône générique, ni photo
 * du produit à la place (la pastille garde son nom et son prix).
 */
function PackThumb({ format }: { format: ProductFormat }) {
  // Photo introuvable (lien cassé dans la tour) : pas d'icône d'image cassée, la pastille reste nette.
  const [broken, setBroken] = useState<string | null>(null);
  if (!format.image || broken === format.image) return null;
  return (
    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white/10">
      <img src={format.image} alt="" onError={() => setBroken(format.image ?? null)} className="object-contain" style={{ width: 30, height: 30 }} />
    </span>
  );
}

function Qty({ label, onMinus, onPlus, canMinus, canPlus }: { label: string; onMinus: () => void; onPlus: () => void; canMinus: boolean; canPlus: boolean }) {
  return (
    <div className="flex items-center gap-1 rounded-full border border-white/15 bg-black/25 p-1">
      <button type="button" onClick={onMinus} disabled={!canMinus} aria-label={`Diminuer, ${label}`} className="grid h-10 w-10 place-items-center rounded-full bg-white/10 transition hover:bg-white/20 disabled:opacity-30">
        <IoRemove size={18} />
      </button>
      <span className="min-w-[96px] text-center text-[16px] font-extrabold tabular-nums">{label}</span>
      <button type="button" onClick={onPlus} disabled={!canPlus} aria-label={`Augmenter, ${label}`} className="grid h-10 w-10 place-items-center rounded-full bg-white/10 transition hover:bg-white/20 disabled:opacity-30">
        <IoAdd size={18} />
      </button>
    </div>
  );
}

/**
 * Particulier : une seule présentation des emballages, ici. Rangée de puces (vignette, nom, prix),
 * l'emballage choisi mis en évidence ; prix, contenu, quantité et total suivent le choix.
 */
function RetailCard({ product, format, formats, onFormat }: { product: Product; format: ProductFormat | null; formats: ProductFormat[]; onFormat: (id: string) => void }) {
  const { addToCart, promotions } = useStore();
  const navigate = useNavigate();
  const offers = offersOn(product, promotions).slice(0, 2);
  const was = format ? format.was : product.was;
  const min = format ? (format.min ?? 1) : (product.min ?? product.step);
  const step = format ? (format.step ?? 1) : product.step;
  const max = format ? (format.max ?? 999) : (product.max ?? 200);
  const [qty, setQty] = useState(min);
  useEffect(() => setQty(min), [product.id, format?.id, min]);
  const price = format ? format.price : product.noPrice ? null : product.price;
  const currency = format?.currency ?? product.currency;
  const noun = format?.noun ?? product.noun;
  const unit = format ? 'unit' : product.unit;
  const total = price === null ? null : Math.round(price * qty * 100) / 100;
  const added = useAdded();
  const add = () => {
    if (price === null) return;
    addToCart(format ? `${product.id}:${format.id}` : product.id, qty);
    added.show();
    flyFromStage();
  };
  return (
    <>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={format?.id ?? 'unite'} {...FADE}>
          <p className="text-[14px] font-bold uppercase tracking-[0.08em] text-white/60">{format ? format.label : product.unitLabel}</p>
          <p className="mt-1 font-display text-[44px] leading-none tabular-nums">{price === null ? 'Prix à compléter' : money(price, currency)} <WasPrice was={was} currency={currency} className="!text-white/55 font-sans text-[20px]" /></p>
          {/* « LE KG » est déjà au-dessus : pas de « Prix le kg » répété (ni sous « Prix à compléter »). */}
          {(format?.grams || format?.detail) && <p className="mt-2 text-[16px] text-white/75">{format.grams ? `Contient ${grams(format.grams)}` : format.detail}</p>}
          {/* Ce que contient l'emballage choisi (box, paquet, pot…), tel que saisi dans la tour. */}
          {format?.description && <p className="mt-1.5 line-clamp-2 text-[15px] leading-snug text-white/70">{format.description}</p>}
        </motion.div>
      </AnimatePresence>

      {/* Offres en cours sur ce produit : chacune ouvre sa page. */}
      {offers.map((o) => (
        <button key={o.id} type="button" onClick={() => navigate(`/promo/${o.id}`)} className="mt-2.5 flex w-full items-center gap-2.5 rounded-full border border-white/15 bg-black/25 p-1 pr-4 text-left transition hover:border-white/40">
          <span className="shrink-0 rounded-full px-3 py-1 font-label text-[16px] font-black leading-[1.2] text-on-leaf" style={{ background: themeOf(o.theme).accent, letterSpacing: 0 }}>{promoTag(o)}</span>
          <span className="min-w-0 truncate text-[14px] font-bold text-white/90">{o.kind === 'remise' ? o.name : promoRule(o, currency, money)}</span>
        </button>
      ))}

      {formats.length > 0 && (
        <div className="mt-5 [@media(max-height:860px)]:mt-3.5 [@media(max-height:860px)]:mt-3.5" role="radiogroup" aria-label="Emballage">
          {/* Tous les emballages visibles d'un coup (une rangée qui défile en cachait), 3 par ligne,
              photo comprise : le bouton d'ajout reste à l'écran même avec 5 ou 6 emballages. */}
          <div className="grid grid-cols-3 gap-2">
            {formats.map((f) => {
              const on = f.id === format?.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => onFormat(f.id)}
                  className={`flex min-w-0 items-center gap-2 rounded-2xl border px-2.5 py-1.5 text-left transition ${on ? 'border-white/80 bg-white/[0.16]' : 'border-white/15 bg-black/20 hover:border-white/40'}`}
                >
                  <PackThumb format={f} />
                  <span className="min-w-0">
                    <span className="line-clamp-2 block text-[14.5px] font-bold leading-tight [overflow-wrap:anywhere]" title={f.label}>{f.label}</span>
                    <span className="block whitespace-nowrap text-[14px] tabular-nums text-white/75">{f.price === null ? 'Prix à compléter' : money(f.price, f.currency ?? currency)}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="mt-5 [@media(max-height:860px)]:mt-3.5 flex items-center justify-between gap-3">
        <Qty label={qtyLabel({ unit, noun }, qty)} onMinus={() => setQty((q) => Math.max(min, q - step))} onPlus={() => setQty((q) => Math.min(max, q + step))} canMinus={qty > min} canPlus={qty + step <= max} />
        <div className="text-right">
          <p className="text-[14px] font-bold uppercase tracking-[0.08em] text-white/55">Total</p>
          {/* Le total « saute » quand il change, comme dans le dock de l'application (BumpText). */}
          <BumpText as="p" ariaLive="polite" className="font-display text-[28px] tabular-nums leading-tight" value={total === null ? '—' : money(total, currency)} />
        </div>
      </div>
      <button type="button" data-press="dock" onClick={add} disabled={price === null} className="mt-5 [@media(max-height:860px)]:mt-3.5 flex h-14 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#BDE365] to-[#86B833] text-[16px] font-extrabold text-on-leaf shadow-[0_14px_34px_rgba(0,0,0,0.35)] transition hover:brightness-105 active:scale-[0.98] disabled:opacity-40">
        {added.on ? <IoCheckmark size={21} /> : <IoAdd size={21} />} {added.on ? 'Ajouté' : 'Ajouter au panier'}
      </button>
    </>
  );
}

/** Pro : statut, compte à rebours, GlobalG.A.P, avion / bateau, EXW / FOB, minimum, total, demande, programme. */
function ProCard({ product }: { product: Product }) {
  const { catalog, incoterm, setIncoterm, addToRequest, account } = useStore();
  const navigate = useNavigate();
  const offers = product.wholesale ?? [];
  const [i, setI] = useState(0);
  const [programme, setProgramme] = useState(false);
  const added = useAdded();
  const offer = offers[Math.min(i, offers.length - 1)];
  const line = offer ? resolveOffer(offer, catalog.rules, incoterm) : null;
  const [qty, setQty] = useState(line?.min ?? 0);
  useEffect(() => setQty(line?.min ?? 0), [product.id, i, line?.min]);
  const pro = product.pro;
  const left = pro?.status === 'bientot' ? countdown(pro.campaign.start) : null;
  if (!line) return null;
  const total = line.noPrice ? null : Math.round(line.price * qty * 100) / 100;
  // Ajout à la demande en cours : rien n'est envoyé. Le pro relit, corrige et envoie depuis « Ma demande ».
  const ask = () => {
    addToRequest(product.id, line.mode ?? 'standard', qty);
    added.show();
    flyFromStage();
  };
  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        {pro && <span className="rounded-full bg-white/15 px-3 py-1 text-[14px] font-extrabold">{STATUS[pro.status]}{left ? ` · ${left}` : ''}</span>}
        {pro?.globalgap && <span className="rounded-full border border-[#9fdc84]/60 bg-[#5fb04a]/20 px-3 py-1 text-[14px] font-extrabold text-[#cdf0bd]">Certifié GlobalG.A.P</span>}
      </div>
      {/* Écran très bas (≤ 700 px) : transport et incoterm sur une seule ligne. */}
      <div className="flex flex-col [@media(max-height:700px)]:mt-3 [@media(max-height:700px)]:flex-row [@media(max-height:700px)]:gap-2">
      {offers.length > 1 && (
        <div className="mt-4 flex flex-1 gap-1 rounded-full bg-black/25 p-1 [@media(max-height:700px)]:mt-0" role="radiogroup" aria-label="Mode de transport">
          {offers.map((o, k) => (
            <button key={k} type="button" role="radio" aria-checked={k === i} onClick={() => setI(k)} className={`h-10 flex-1 rounded-full text-[14.5px] font-extrabold transition ${k === i ? 'bg-white text-black' : 'text-white/75 hover:text-white'}`}>
              {o.mode === 'avion' ? 'Avion' : o.mode === 'bateau' ? 'Bateau' : 'Standard'}
            </button>
          ))}
        </div>
      )}
      <div className="mt-3 flex flex-1 gap-1 rounded-full bg-black/25 p-1 [@media(max-height:700px)]:mt-0" role="radiogroup" aria-label="Incoterm">
        {(['EXW', 'FOB'] as const).map((t) => (
          <button key={t} type="button" role="radio" aria-checked={t === incoterm} onClick={() => setIncoterm(t)} className={`h-9 flex-1 rounded-full text-[14px] font-extrabold transition ${t === incoterm ? 'bg-white/90 text-black' : 'text-white/70'}`}>
            {t}
          </button>
        ))}
      </div>
      </div>
      <p className="mt-5 [@media(max-height:860px)]:mt-3.5 [@media(max-height:700px)]:mt-3 font-display text-[42px] [@media(max-height:700px)]:text-[34px] leading-none">{line.noPrice ? 'Prix sur demande' : money(line.shownPrice ?? line.price, product.currency)}</p>
      {!line.noPrice && <p className="mt-1 text-[15px] text-white/70">{line.shownUnit} · {incoterm}</p>}
      <p className="mt-2 [@media(max-height:700px)]:mt-1 text-[15px] [@media(max-height:700px)]:text-[14px] text-white/70">Minimum {quantityText(line, line.min)} · palier {quantityText(line, line.step)}</p>
      <div className="mt-5 [@media(max-height:860px)]:mt-3.5 [@media(max-height:700px)]:mt-2.5 flex items-center justify-between gap-3">
        <Qty label={quantityText(line, qty)} onMinus={() => setQty((q) => Math.max(line.min, q - line.step))} onPlus={() => setQty((q) => Math.min(line.max, q + line.step))} canMinus={qty > line.min} canPlus={qty + line.step <= line.max} />
        <div className="text-right">
          <p className="text-[14px] font-bold uppercase tracking-[0.08em] text-white/55">Total</p>
          <BumpText as="p" ariaLive="polite" className="font-display text-[26px] tabular-nums leading-tight" value={total === null ? 'Sur demande' : money(total, product.currency)} />
        </div>
      </div>
      <button type="button" data-press="dock" onClick={ask} className="mt-5 [@media(max-height:860px)]:mt-3.5 [@media(max-height:700px)]:mt-2.5 flex h-14 [@media(max-height:700px)]:h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#ffd97a] to-[#e0a92c] text-[16px] font-extrabold text-black shadow-[0_14px_34px_rgba(0,0,0,0.35)] transition hover:brightness-105 active:scale-[0.98]">
        {added.on ? 'Ajouté à ma demande' : 'Ajouter à ma demande'}
      </button>
      {pro?.programmes !== false && (
        <button type="button" onClick={() => (account ? setProgramme(true) : navigate('/compte'))} className="mt-2.5 [@media(max-height:700px)]:mt-2 flex h-12 [@media(max-height:700px)]:h-10 w-full items-center justify-center rounded-full border border-white/30 text-[15px] font-extrabold transition hover:bg-white/10">
          Faire un programme
        </button>
      )}
      <ProgrammeModal open={programme} onClose={() => setProgramme(false)} product={product} />
    </>
  );
}

/** Carte d'achat : verre sombre, rayon 28 px. */
export function BuyCard({ product, format, formats, onFormat }: { product: Product; format: ProductFormat | null; formats: ProductFormat[]; onFormat: (id: string) => void }) {
  const { isPro } = useStore();
  return (
    <div className="rounded-[28px] border border-white/15 bg-black/35 p-7 text-white shadow-[0_30px_80px_rgba(0,0,0,0.35)] backdrop-blur-xl">
      {isPro ? <ProCard product={product} /> : <RetailCard product={product} format={format} formats={formats} onFormat={onFormat} />}
    </div>
  );
}
