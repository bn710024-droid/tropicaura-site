import { motion } from 'framer-motion';
import type { FilterId } from '../lib/types';
import { springSnap } from '../lib/motion';
import { useStore } from '../store/StoreContext';
import { photoUrl } from '../lib/tower';
import { shelfMedal } from '../lib/shelfMedals';
import { useT } from '../i18n';
import { teamOr } from '../lib/sharedWords';

/** Rayons ronds : « Tout », « De saison » et les rayons publiés par la tour (nom et photo). */
function useFilters() {
  const { catalog, doc } = useStore();
  const { t } = useT();
  const season = catalog.products.find((p) => p.season.length < 12 && p.season.includes(new Date().getMonth() + 1));
  return [
    { id: 'tout', label: teamOr(doc?.filters?.all.label, 'Tout', t.home.all), medal: shelfMedal('tout', doc?.filters?.all.image), image: photoUrl(doc?.filters?.all.image, '/categories/tout.webp') },
    { id: 'saison', label: teamOr(doc?.filters?.season.label, 'De saison', t.home.inSeason), medal: shelfMedal('saison', doc?.filters?.season.image), image: photoUrl(doc?.filters?.season.image, season?.image ?? '') },
    ...catalog.categories.map((c) => ({ id: c.id, label: c.label, medal: shelfMedal(c.id, doc?.categories.find((d) => d.id === c.id)?.image), image: c.image })),
  ];
}

type Props = {
  active: FilterId;
  onChange: (f: FilterId) => void;
  available: FilterId[];
};

export function CategoryRail({ active, onChange, available }: Props) {
  const filters = useFilters().filter((f) => available.includes(f.id));
  const { t } = useT();
  return (
    <div role="radiogroup" aria-label={t.home.aisles} className="no-scrollbar flex gap-4 overflow-x-auto px-4 pb-1 pt-3 lg:px-0">
      {filters.map((f) => {
        const on = f.id === active;
        return (
          <motion.button
            key={f.id}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(f.id)}
            transition={springSnap}
            className="flex shrink-0 flex-col items-center gap-1.5"
          >
            <span className="relative flex h-14 w-14 items-center justify-center lg:h-16 lg:w-16">
              {on && (
                <motion.span
                  layoutId="category-ring"
                  transition={springSnap}
                  className="absolute inset-0 rounded-full border-2 border-leaf bg-leaf-wash"
                />
              )}
              <span
                className={`relative flex h-full w-full items-center justify-center rounded-full border ${
                  on ? 'border-transparent' : 'border-line bg-surface'
                }`}
              >
                <img src={f.medal ?? f.image} alt="" className={f.medal ? 'h-full w-full' : 'h-9 w-9 object-contain lg:h-10 lg:w-10'} />
              </span>
            </span>
            <span className={`text-xs font-semibold ${on ? 'text-fg' : 'text-fg-dim'}`}>{f.label}</span>
          </motion.button>
        );
      })}
    </div>
  );
}
