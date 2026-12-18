import { Link } from 'react-router-dom';
import type { Product } from '../lib/types';
import { priceText, unitTiny } from '../lib/format';
import { currentMonth } from '../lib/rules';
import { useT } from '../i18n';

export function SeasonalStrip({ products }: { products: Product[] }) {
  const { t, fmt } = useT();
  if (products.length === 0) return null;
  return (
    <section className="mt-7">
      <div className="flex items-center justify-between px-4 lg:px-0">
        <h2 className="font-display text-xl text-fg">{t.product.rightNow}</h2>
        <span className="rounded-full bg-leaf-wash px-3 py-1 text-xs font-bold capitalize text-leaf">
          {fmt.date(new Date(2024, currentMonth() - 1, 15), { month: 'long' })}
        </span>
      </div>
      <div className="no-scrollbar mt-3 flex gap-3 overflow-x-auto px-4 pb-1 lg:flex-wrap lg:px-0">
        {products.map((p) => (
          <Link
            key={p.id}
            to={`/produit/${p.id}`}
            className="card-hover flex w-60 shrink-0 items-center gap-3 rounded-2xl border border-line bg-surface p-2.5 pe-4 lg:w-64"
          >
            <div className="relative flex h-16 w-16 shrink-0 items-center justify-center">
              <div className="absolute h-12 w-12 rounded-full opacity-60 blur-xl" style={{ backgroundColor: p.tint }} />
              <img src={p.image} alt="" className="relative h-14 w-14 object-contain" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-[15px] font-bold text-fg">{p.name}</p>
              <p className="truncate text-xs text-fg-faint">{p.origin}</p>
              <p className="tabular-nums mt-1 text-sm font-extrabold text-fg">
                {priceText(p)} <span className="text-[11px] font-medium text-fg-faint">{unitTiny(p)}</span>
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
