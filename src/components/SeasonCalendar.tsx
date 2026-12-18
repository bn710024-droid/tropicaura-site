import { currentMonth } from '../lib/rules';
import { useT } from '../i18n';

/** Douze mois, de janvier à décembre (le 15 : aucun fuseau ne fait changer de mois). */
const YEAR = Array.from({ length: 12 }, (_, i) => new Date(2024, i, 15));

/**
 * Calendrier de saison repris fidèlement de la fiche produit de référence : une pastille
 * par mois (pleine si le produit y est de saison), le mois courant cerclé, et un statut
 * à droite (« En pleine saison » / « Disponible toute l'année » / « Hors saison »).
 */
export function SeasonCalendar({ season, tint, bare = false }: { season: number[]; tint: string; bare?: boolean }) {
  const { t, fmt } = useT();
  const month = currentMonth();
  // Initiale de chaque mois dans la langue affichée (J F M… / J F M… / ي ف م…).
  const shortMonths = YEAR.map((d) => fmt.date(d, { month: 'narrow' }));
  const allYear = season.length >= 12;
  const inSeason = season.includes(month);
  const status = allYear ? t.product.seasonStatus.allYear : inSeason ? t.product.seasonStatus.inSeason : t.product.seasonStatus.out;

  return (
    <div className={bare ? '' : 'rounded-card border border-line bg-surface p-5'}>
      <div className="flex items-center justify-between">
        {!bare && <h3 className="font-display text-lg text-fg">{t.product.season}</h3>}
        <span className={`flex items-center gap-1.5 font-bold ${bare ? 'text-[16px]' : 'text-xs'}`} style={{ color: allYear || inSeason ? '#a8d54f' : undefined }}>
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: allYear || inSeason ? '#a8d54f' : '#8d927f' }}
          />
          <span className={allYear || inSeason ? 'text-leaf' : 'text-fg-faint'}>{status}</span>
        </span>
      </div>
      <div className="mt-4 grid grid-cols-12 gap-1.5">
        {shortMonths.map((label, i) => {
          const m = i + 1;
          const on = season.includes(m);
          const current = m === month;
          return (
            <div key={m} className="flex flex-col items-center gap-1.5">
              <span
                className={`flex h-8 w-full items-center justify-center rounded-lg text-[11px] font-bold ${
                  current ? 'ring-2 ring-fg' : ''
                }`}
                style={{
                  backgroundColor: on ? tint : 'rgba(255,255,255,0.06)',
                  color: on ? '#11180a' : '#8d927f',
                }}
                aria-hidden
              />
              <span className={`text-[10px] font-semibold ${current ? 'text-fg' : 'text-fg-faint'}`}>{label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
