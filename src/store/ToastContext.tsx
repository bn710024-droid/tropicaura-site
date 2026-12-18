import React, { createContext, useCallback, useContext, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Heart, Info, Trash2, X } from 'lucide-react';
import { toastVariants } from '../lib/motion';
import { useT } from '../i18n';

type ToastAction = { label: string; onPress: () => void };
type ToastOptions = {
  icon?: 'heart' | 'check' | 'info' | 'trash';
  action?: ToastAction;
  durationMs?: number;
};
type ToastItem = { id: number; message: string } & ToastOptions;

type ToastValue = (message: string, options?: ToastOptions) => void;

const ToastContext = createContext<ToastValue | null>(null);

const ICONS = {
  heart: Heart,
  check: CheckCircle2,
  info: Info,
  trash: Trash2,
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const idRef = useRef(0);
  const { t } = useT();

  const toast = useCallback<ToastValue>((message, options) => {
    const id = ++idRef.current;
    setItems((list) => [...list, { id, message, ...options }]);
    const duration = options?.durationMs ?? 3800;
    window.setTimeout(() => {
      setItems((list) => list.filter((i) => i.id !== id));
    }, duration);
  }, []);

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div
        className="pointer-events-none fixed inset-x-0 bottom-20 z-[90] flex flex-col items-center gap-2 px-4 transition-[bottom] duration-300 lg:bottom-[var(--dock-space,24px)]"
        aria-live="polite"
      >
        <AnimatePresence>
          {items.map((item) => {
            const Icon = ICONS[item.icon ?? 'info'];
            return (
              <motion.div
                key={item.id}
                layout
                variants={toastVariants}
                initial="hidden"
                animate="show"
                exit="exit"
                className="pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-2xl border border-line bg-sheet/95 px-4 py-3 shadow-2xl backdrop-blur"
              >
                <Icon size={18} className="shrink-0 text-leaf" />
                <p className="flex-1 text-sm font-medium text-fg">{item.message}</p>
                {item.action && (
                  <button
                    onClick={item.action.onPress}
                    className="shrink-0 text-sm font-bold text-leaf hover:underline"
                  >
                    {item.action.label}
                  </button>
                )}
                <button
                  onClick={() => setItems((list) => list.filter((i) => i.id !== item.id))}
                  className="shrink-0 text-fg-faint hover:text-fg"
                  aria-label={t.common.close}
                >
                  <X size={14} />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
