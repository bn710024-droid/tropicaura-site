import { motion } from 'framer-motion';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { BumpText } from './BumpText';
import { springSnap } from '../lib/motion';
import { useT } from '../i18n';

type Props = {
  label: string;
  onMinus: () => void;
  onPlus: () => void;
  minusRemoves?: boolean;
  canPlus?: boolean;
  compact?: boolean;
};

export function Stepper({ label, onMinus, onPlus, minusRemoves, canPlus = true, compact }: Props) {
  const s = useT().t.cart.stepper;
  return (
    <div
      className={`inline-flex items-center gap-1 rounded-full border border-line bg-surface ${compact ? 'h-9 px-1' : 'h-11 px-1.5'}`}
    >
      <motion.button
        transition={springSnap}
        type="button"
        onClick={onMinus}
        aria-label={minusRemoves ? s.remove(label) : s.decrease(label)}
        className={`flex items-center justify-center rounded-full ${compact ? 'h-7 w-7' : 'h-8 w-8'} ${
          minusRemoves ? 'text-danger hover:bg-danger-wash' : 'text-fg hover:bg-white/10'
        }`}
      >
        {minusRemoves ? <Trash2 size={15} /> : <Minus size={15} />}
      </motion.button>
      <BumpText
        value={label}
        ariaLive="polite"
        className="tabular-nums block min-w-[4.5rem] text-center text-sm font-bold text-fg"
      />
      <motion.button
        transition={springSnap}
        type="button"
        onClick={onPlus}
        disabled={!canPlus}
        aria-label={s.increase(label)}
        className={`flex items-center justify-center rounded-full ${compact ? 'h-7 w-7' : 'h-8 w-8'} text-on-leaf bg-leaf hover:brightness-110 disabled:opacity-40`}
      >
        <Plus size={15} />
      </motion.button>
    </div>
  );
}
