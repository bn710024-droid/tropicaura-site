import { useEffect, useRef, useState } from 'react';
import { IoChevronDown, IoLanguage } from 'react-icons/io5';
import { useStore } from '../store/StoreContext';
import { LANG_INFO, langsFor, useT } from '../i18n';

/** Choix de la langue, dans la barre du haut : chaque langue écrite dans sa propre langue. */
export function LangPicker() {
  const { lang, setLang, isPro } = useStore();
  const { t } = useT();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
    };
  }, [open]);
  return (
    <div ref={box} className="relative shrink-0">
      <button type="button" aria-haspopup="listbox" aria-expanded={open} aria-label={`${t.common.chooseLanguage} : ${LANG_INFO[lang].name}`} onClick={() => setOpen((o) => !o)} className="press flex h-11 items-center gap-1.5 rounded-full border border-line px-3 text-[14px] font-extrabold uppercase text-fg-dim transition-colors hover:border-line-strong hover:text-fg">
        <IoLanguage size={17} />
        {lang}
        <IoChevronDown size={13} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <ul role="listbox" aria-label={t.common.language} className="absolute end-0 top-[52px] z-50 w-[200px] overflow-hidden rounded-[18px] border border-line-strong bg-sheet/95 p-1.5 shadow-[0_24px_60px_rgba(0,0,0,0.55)] backdrop-blur-xl">
          {langsFor(isPro).map((l) => (
            <li key={l}>
              <button
                type="button"
                role="option"
                aria-selected={l === lang}
                lang={l}
                dir={LANG_INFO[l].dir}
                onClick={() => {
                  setLang(l);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-start text-[15px] font-bold transition-colors hover:bg-white/[0.07] ${l === lang ? 'text-leaf' : 'text-fg'}`}
              >
                {LANG_INFO[l].name}
                <span className="text-[12px] font-extrabold uppercase text-fg-faint">{l}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
