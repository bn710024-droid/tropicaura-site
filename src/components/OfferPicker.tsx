import { useState } from 'react';
import { Plane, Ship } from 'lucide-react';
import type { Incoterm, Product } from '../lib/types';
import { resolveOffer, quantityText, lineTotal, checkQuantity } from '../lib/rules';
import { money } from '../lib/format';
import { useStore } from '../store/StoreContext';
import { useT } from '../i18n';

type Props = {
  product: Product;
  incoterm: Incoterm;
  onIncoterm: (i: Incoterm) => void;
  qty: number;
  onQty: (q: number) => void;
  offerIndex: number;
  onOfferIndex: (i: number) => void;
};

export function OfferPicker({ product, incoterm, onIncoterm, qty, onQty, offerIndex, onOfferIndex }: Props) {
  const offers = product.wholesale ?? [];
  const [typed, setTyped] = useState('');
  const [note, setNote] = useState<string | null>(null);
  const { t, fmt } = useT();
  const to = t.pro.offer;
  if (offers.length === 0) return null;
  const offer = offers[Math.min(offerIndex, offers.length - 1)];
  // Règles de quantité publiées par la tour (minimum, palier, poids d'un conteneur).
  const { catalog } = useStore();
  const line = resolveOffer(offer, catalog.rules, incoterm);
  const quick = [1, 2, 3, 4].map((k) => line.min * k).filter((q) => q <= line.max);
  const total = lineTotal(line, qty);

  return (
    <div className="space-y-4 rounded-card border border-line bg-surface p-4">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-lg text-fg">{to.title}</h3>
        <div className="inline-flex rounded-full border border-line bg-bg p-1">
          {(['EXW', 'FOB'] as Incoterm[]).map((i) => (
            <button
              key={i}
              onClick={() => onIncoterm(i)}
              className={`press rounded-full px-3 py-1.5 text-xs font-bold ${
                incoterm === i ? 'bg-leaf text-on-leaf' : 'text-fg-dim'
              }`}
            >
              {i}
            </button>
          ))}
        </div>
      </div>

      {offers.length > 1 && (
        <div role="radiogroup" className="flex gap-2">
          {offers.map((o, i) => (
            <button
              key={i}
              role="radio"
              aria-checked={i === offerIndex}
              onClick={() => onOfferIndex(i)}
              className={`press flex flex-1 items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-bold ${
                i === offerIndex ? 'border-leaf bg-leaf text-on-leaf' : 'border-line text-fg-dim'
              }`}
            >
              {o.mode === 'avion' ? <Plane size={16} /> : o.mode === 'bateau' ? <Ship size={16} /> : null}
              {t.pro.mode[o.mode ?? 'standard']}
            </button>
          ))}
        </div>
      )}

      <p className="text-sm text-fg-dim">
        {line.unit === 'kg'
          ? to.kgRule(quantityText(line, line.min), quantityText(line, line.step))
          : line.containerKg
            ? to.containerRule(quantityText(line, line.min), fmt.number(line.containerKg))
            : to.containerRuleNoWeight(quantityText(line, line.min))}
      </p>

      {line.noPrice ? (
        <div className="rounded-xl border border-star/40 bg-star-wash px-3 py-2.5 text-sm text-star">
          {line.missing === 'poids'
            ? to.missingWeight
            : to.missingPrice}
        </div>
      ) : (
        <p className="tabular-nums text-sm font-bold text-fg">
          {line.noPrice ? t.common.priceOnRequest : `${money(line.shownPrice ?? 0, product.currency)} ${line.shownUnit}`}
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        {quick.map((q) => (
          <button
            key={q}
            onClick={() => onQty(q)}
            className={`press rounded-full border px-3 py-1.5 text-xs font-bold ${
              qty === q ? 'border-leaf bg-leaf text-on-leaf' : 'border-line text-fg-dim'
            }`}
          >
            {quantityText(line, q)}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <input
          value={typed}
          onChange={(e) => setTyped(e.target.value.replace(/[^0-9]/g, ''))}
          onKeyDown={(e) => {
            if (e.key !== 'Enter' || typed.trim() === '') return;
            const result = checkQuantity(line, parseInt(typed, 10), qty);
            setNote(result.note);
            setTyped('');
            if (result.qty !== qty) onQty(result.qty);
          }}
          inputMode="numeric"
          placeholder={line.unit === 'kg' ? to.typeKg : to.typeContainers}
          aria-label={to.typeQty}
          className="h-11 min-w-0 flex-1 rounded-xl border border-line bg-bg px-3 text-sm text-fg placeholder:text-fg-faint focus:border-leaf focus:outline-none"
        />
        <span className="tabular-nums rounded-xl bg-bg px-3 py-2.5 text-sm font-bold text-fg">
          {quantityText(line, qty)}
        </span>
      </div>
      {note && <p className="text-xs text-star">{note}</p>}

      <div className="flex items-center justify-between border-t border-line pt-3">
        <span className="text-sm text-fg-dim">{to.estimatedTotal}</span>
        <span className="tabular-nums text-xl font-extrabold text-fg">
          {total === null ? t.common.priceOnRequest : money(total, product.currency)}
        </span>
      </div>
    </div>
  );
}
