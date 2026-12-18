import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { IoCheckmark, IoChevronDown, IoSearch } from 'react-icons/io5';
import { useStore } from '../store/StoreContext';
import { countriesNamed, countryName } from '../lib/countries';
import { useT } from '../i18n';
import { normalize } from '../lib/rules';

const SIGN: Record<string, string> = { XOF: 'F CFA', EUR: '€', USD: '$' };

/**
 * Pays du visiteur, dans la barre du haut : il décide des produits, des prix et de la devise que
 * calcule la tour. Sans compte, le choix est mémorisé dans le navigateur ; avec un compte, c'est
 * le pays du compte qui change. Par défaut : le Sénégal.
 */
export function CountryPicker() {
  const { country, setCountry, account, setAccountCountry, doc } = useStore();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const { t, fmt } = useT();
  const c = t.misc.country;
  const name = country ? countryName(country, fmt.locale) : '';
  const currency = doc?.resolved.currency;
  // Noms dans la langue affichée ; la recherche accepte aussi le code (« SN »).
  const all = useMemo(() => countriesNamed(fmt.locale), [fmt.locale]);
  const list = useMemo(() => {
    const n = normalize(q.trim());
    return n ? all.filter((x) => normalize(`${x.name} ${x.code}`).includes(n)) : all;
  }, [q, all]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      trigger.current?.focus();
    };
    // Le focus quitte la liste (Tab) : elle se referme.
    const onFocus = (e: FocusEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    document.addEventListener('focusin', onFocus);
    return () => {
      document.removeEventListener('focusin', onFocus);
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const choose = (code: string) => {
    if (account) setAccountCountry(code);
    else setCountry(code);
    setOpen(false);
    setQ('');
    trigger.current?.focus();
  };

  return (
    <div ref={root} className="relative shrink-0">
      <button
        ref={trigger}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={c.trigger(name)}
        className="press flex h-11 items-center gap-2 rounded-full border border-line bg-surface ps-3.5 pe-3 text-[15px] font-bold text-fg transition-colors hover:border-line-strong"
      >
        <span className="font-label text-[15px] font-black tracking-[0.08em] text-leaf">{country}</span>
        {/* Place réservée : la devise arrive avec le catalogue, la barre du haut ne bouge pas. */}
        <span className={`min-w-[44px] text-center text-fg-dim transition-opacity duration-300 ${currency ? 'opacity-100' : 'opacity-0'}`}>{currency ? (SIGN[currency] ?? currency) : 'F CFA'}</span>
        <IoChevronDown size={15} className={`text-fg-faint transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
            className="absolute end-0 top-[52px] z-50 w-[300px] overflow-hidden rounded-[22px] border border-line-strong bg-sheet/95 p-1.5 shadow-[0_24px_60px_rgba(0,0,0,0.55)] backdrop-blur-xl"
          >
            <p className="px-3 pb-1 pt-2 text-[13px] font-semibold text-fg-faint">{c.hint}</p>
            <label className="m-1.5 flex h-10 items-center gap-2 rounded-full border border-line bg-surface px-3 focus-within:border-leaf">
              <IoSearch size={16} className="text-fg-faint" />
              <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder={c.search} aria-label={c.search} className="h-full min-w-0 flex-1 bg-transparent text-[15px] font-semibold text-fg outline-none placeholder:font-medium placeholder:text-fg-faint"
                // Le cadre vert du champ suffit : pas de second contour (règle :focus-visible globale).
                style={{ outline: 'none' }} />
            </label>
            <ul aria-label={c.list} className="max-h-[320px] overflow-y-auto">
              {list.map((x) => (
                <li key={x.code}>
                  <button type="button" onClick={() => choose(x.code)} aria-current={x.code === country ? 'true' : undefined} className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-start text-[15px] transition-colors hover:bg-white/[0.07]">
                    <span className="w-7 font-label font-black tracking-[0.06em] text-fg-faint">{x.code}</span>
                    <span className={`flex-1 truncate ${x.code === country ? 'font-bold text-fg' : 'text-fg-dim'}`}>{x.name}</span>
                    {x.code === country && <IoCheckmark size={17} className="text-leaf" />}
                  </button>
                </li>
              ))}
              {list.length === 0 && <li className="px-3 py-3 text-[14px] text-fg-faint">{c.none}</li>}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
