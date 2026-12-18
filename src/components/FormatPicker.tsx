import { motion } from 'framer-motion';
import { Check, Package } from 'lucide-react';
import type { Product, ProductFormat } from '../lib/types';
import { money, priceText } from '../lib/format';
import { springSnap, springSoft } from '../lib/motion';
import { useT } from '../i18n';
import { unitLabelOf } from '../lib/sharedWords';

type Props = {
  product: Product;
  formats: ProductFormat[];
  selected: ProductFormat | null;
  onSelect: (formatId: string | null) => void;
};

/**
 * « Choisissez votre format » : le produit initial d'abord (rien n'est coché à l'ouverture),
 * puis les emballages actifs et visibles dans le pays du client. Prix GLOBAL par emballage,
 * jamais au kilo ; un prix non fixé l'indique et bloque le total de cette ligne.
 */
export function FormatPicker({ product, formats, selected, onSelect }: Props) {
  const { t } = useT();
  const tf = t.product.formats;
  if (formats.length === 0) return null;
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Package size={17} className="text-leaf" />
        <h3 className="font-display text-lg text-fg">{tf.title}</h3>
        <div className="h-px flex-1 bg-line" />
      </div>
      <div role="radiogroup" aria-label={tf.available(product.name)} className="no-scrollbar flex gap-2.5 overflow-x-auto pb-1">
        {/* Produit frais : le produit initial reste proposé. Produit emballé : seulement ses emballages. */}
        {!product.packed && (
        <motion.button
          layout
          whileHover={{ y: -2 }}
          transition={springSnap}
          type="button"
          role="radio"
          aria-checked={!selected}
          onClick={() => onSelect(null)}
          className={`relative flex w-44 shrink-0 items-center gap-2.5 rounded-2xl border p-2.5 text-start ${
            !selected ? 'border-2 border-leaf bg-leaf-wash/40' : 'border-line bg-surface'
          }`}
        >
          {!selected && (
            <motion.span
              layoutId="format-check"
              transition={springSoft}
              className="absolute end-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-leaf text-on-leaf"
            >
              <Check size={12} />
            </motion.span>
          )}
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/5 text-fg-dim">
            <Package size={22} />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-bold text-fg">{tf.initial}</span>
            <span className="block truncate text-xs text-fg-dim">{unitLabelOf(product.unitLabel)}</span>
            <span className="block text-xs font-extrabold text-fg">
              {priceText(product)}
              {product.unit === 'kg' ? <span className="text-fg-faint"> / kg</span> : null}
            </span>
          </span>
        </motion.button>
        )}

        {formats.map((f) => {
          const on = f.id === selected?.id;
          return (
            <motion.button
              key={f.id}
              layout
              whileHover={{ y: -2 }}
              transition={springSnap}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onSelect(f.id)}
              className={`relative flex w-44 shrink-0 items-center gap-2.5 rounded-2xl border p-2.5 text-start ${
                on ? 'border-2 border-leaf bg-leaf-wash/40' : 'border-line bg-surface'
              }`}
            >
              {on && (
                <motion.span
                  layoutId="format-check"
                  transition={springSoft}
                  className="absolute end-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-leaf text-on-leaf"
                >
                  <Check size={12} />
                </motion.span>
              )}
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/5">
                {f.image ? (
                  <img src={f.image} alt="" className="h-10 w-10 object-contain" />
                ) : (
                  <Package size={22} className="text-fg-dim" />
                )}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-bold text-fg">{f.label}</span>
                {f.detail && <span className="block truncate text-xs text-fg-dim">{f.detail}</span>}
                {f.price === null ? (
                  <span className="block text-xs font-semibold text-star">{t.common.priceToComplete}</span>
                ) : (
                  <span className="block text-xs font-extrabold text-fg">
                    {f.was !== undefined && <s className="me-1.5 font-semibold text-fg-faint">{money(f.was, f.currency)}</s>}
                    {money(f.price, f.currency)}
                    <span className="text-fg-faint">{f.grams ? ` / ${f.grams}\u00a0g` : ` / ${f.noun[0]}`}</span>
                  </span>
                )}
              </span>
            </motion.button>
          );
        })}
      </div>
      {product.demo && (
        <p className="text-xs text-fg-faint">
          {tf.demoNote}
        </p>
      )}
    </div>
  );
}
