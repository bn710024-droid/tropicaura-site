import { motion } from 'framer-motion';
import { IoCheckmark } from 'react-icons/io5';
import { ORDER_STEPS, type TrackedStatus } from '../../lib/follow';
import { useT } from '../../i18n';

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Frise du suivi, à l'horizontale (vidéo de référence : « Confirmed · Preparing · On the way ·
 * Delivered ») : les vraies étapes de la tour, avec leur heure. Le trait se remplit jusqu'à
 * l'étape atteinte, les pastilles arrivent l'une après l'autre, l'étape en cours respire.
 * Rien d'inventé : ni carte, ni livreur, ni minutes restantes (la tour ne les connaît pas).
 */
export function StepFrieze({ status, dateOf, delay = 0.3 }: { status: TrackedStatus; dateOf: (id: TrackedStatus) => string; delay?: number }) {
  const reached = Math.max(0, ORDER_STEPS.findIndex((s) => s.id === status));
  const last = ORDER_STEPS.length - 1;
  const { t, fmt } = useT();
  const time = (iso: string) => (iso ? fmt.date(iso, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '');
  return (
    <ol className="relative grid" style={{ gridTemplateColumns: `repeat(${ORDER_STEPS.length}, minmax(0, 1fr))` }} aria-label={t.cart.friezeLabel}>
      {/* Trait de fond, puis trait vert jusqu'à l'étape atteinte (de centre de pastille à centre de pastille). */}
      <span aria-hidden className="absolute top-[17px] h-[3px] rounded-full bg-line-strong" style={{ left: `${50 / ORDER_STEPS.length}%`, right: `${50 / ORDER_STEPS.length}%` }} />
      <motion.span
        aria-hidden
        className="absolute top-[17px] h-[3px] origin-left rounded-full bg-leaf rtl:origin-right"
        style={{ insetInlineStart: `${50 / ORDER_STEPS.length}%`, width: `${(reached / last) * (100 - 100 / ORDER_STEPS.length)}%` }}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1, transition: { delay: delay + 0.15, duration: 0.9, ease: EASE } }}
      />
      {ORDER_STEPS.map((s, i) => {
        const done = i <= reached;
        const current = i === reached;
        const at = done ? time(dateOf(s.id)) : '';
        return (
          <motion.li
            key={s.id}
            className="relative flex flex-col items-center text-center"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0, transition: { delay: delay + i * 0.09, duration: 0.45, ease: EASE } }}
            aria-current={current ? 'step' : undefined}
          >
            <span className="relative grid h-9 w-9 place-items-center">
              {current && (
                <motion.span
                  aria-hidden
                  className="absolute inset-0 rounded-full bg-leaf"
                  animate={{ scale: [1, 1.7], opacity: [0.45, 0] }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut', delay: delay + 0.8 }}
                />
              )}
              <span className={`relative grid h-9 w-9 place-items-center rounded-full ${done ? 'bg-leaf text-on-leaf' : 'border-2 border-line-strong bg-sheet'}`}>
                {done && <IoCheckmark size={18} />}
              </span>
            </span>
            <span className={`mt-3 text-[15px] ${current ? 'font-extrabold text-fg' : done ? 'font-bold text-fg' : 'font-semibold text-fg-faint'}`}>{s.label}</span>
            {at && <span className="mt-0.5 text-[14px] tabular-nums text-fg-faint">{at}</span>}
          </motion.li>
        );
      })}
    </ol>
  );
}
