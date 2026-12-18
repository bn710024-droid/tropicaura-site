/**
 * Traduction du site : `const { t, lang, fmt } = useT();` puis `t.header.market`, `t.auth.stepOf(2, 4)`.
 * Le français et l'anglais (langue par défaut) sont toujours chargés ; une autre langue est téléchargée à la
 * demande, une seule fois. Le sens de lecture (arabe : de droite à gauche) suit la langue.
 */
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { fr, type Dict } from './fr';
import { en } from './en';
import { LANG_INFO, type Lang } from './langs';

export { LANGS, LANG_INFO, browserLang, isLang, type Lang, langsFor, LANG_ORDER } from './langs';
export type { Dict } from './fr';

const LOADERS: Record<Exclude<Lang, 'fr' | 'en'>, () => Promise<Dict>> = {
  es: () => import('./es').then((m) => m.es),
  it: () => import('./it').then((m) => m.it),
  pt: () => import('./pt').then((m) => m.pt),
  ar: () => import('./ar').then((m) => m.ar),
  nl: () => import('./nl').then((m) => m.nl),
  de: () => import('./de').then((m) => m.de),
};
const loaded: Partial<Record<Lang, Dict>> = { fr, en };

/**
 * Langue et dictionnaire affichés, pour le code hors composants (prix, messages calculés dans lib/).
 * Les composants, eux, passent par `useT()` : ils se redessinent au changement de langue.
 */
let current: { lang: Lang; t: Dict } = { lang: 'en', t: en };
export const tNow = () => current.t;
export const langNow = () => current.lang;
export const localeNow = () => LANG_INFO[current.lang].locale;

/** Mises en forme propres à la langue : nombres, dates, pluriels. */
export function formatters(lang: Lang) {
  const locale = LANG_INFO[lang].locale;
  const rules = new Intl.PluralRules(locale);
  return {
    locale,
    number: (n: number, digits = 0) => new Intl.NumberFormat(locale, { maximumFractionDigits: digits }).format(n),
    date: (d: Date | string | number, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' }) => new Intl.DateTimeFormat(locale, opts).format(new Date(d)),
    /** Choisit la forme selon le nombre : `plural(n, { one: 'produit', other: 'produits' })`. */
    plural: (n: number, forms: Partial<Record<Intl.LDMLPluralRule, string>> & { other: string }) => forms[rules.select(n)] ?? forms.other,
  };
}

type Value = { t: Dict; lang: Lang; dir: 'ltr' | 'rtl'; fmt: ReturnType<typeof formatters> };
const Ctx = createContext<Value>({ t: en, lang: 'en', dir: 'ltr', fmt: formatters('en') });

export function I18nProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  const [dict, setDict] = useState<{ lang: Lang; t: Dict }>(() => ({ lang: loaded[lang] ? lang : 'en', t: loaded[lang] ?? en }));
  useEffect(() => {
    let alive = true;
    if (loaded[lang]) setDict({ lang, t: loaded[lang]! });
    else
      LOADERS[lang as Exclude<Lang, 'fr' | 'en'>]?.()
        .then((d) => {
          loaded[lang] = d;
          if (alive) setDict({ lang, t: d });
        })
        .catch(() => {
          // Réseau coupé : on reste en français, la langue sera retentée à la prochaine ouverture.
        });
    return () => {
      alive = false;
    };
  }, [lang]);
  const shown = dict.lang;
  useEffect(() => {
    document.documentElement.lang = shown;
    document.documentElement.dir = LANG_INFO[shown].dir;
  }, [shown]);
  current = { lang: shown, t: dict.t };
  const value = useMemo(() => ({ t: dict.t, lang: shown, dir: LANG_INFO[shown].dir, fmt: formatters(shown) }), [dict, shown]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useT = () => useContext(Ctx);
