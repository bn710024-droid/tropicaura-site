import { Info } from 'lucide-react';

export function DemoBadge({ text = "Données de démonstration — à remplacer par le catalogue réel publié par la tour de contrôle." }: { text?: string }) {
  return (
    <div className="flex items-start gap-2 rounded-xl border border-line bg-surface px-3 py-2 text-xs text-fg-faint">
      <Info size={14} className="mt-0.5 shrink-0" />
      <span>{text}</span>
    </div>
  );
}

export function Pill({ children, tone = 'default' }: { children: React.ReactNode; tone?: 'default' | 'leaf' | 'star' | 'danger' }) {
  const tones: Record<string, string> = {
    default: 'bg-surface border-line text-fg-dim',
    leaf: 'bg-leaf-wash border-leaf/40 text-leaf',
    star: 'bg-star-wash border-star/40 text-star',
    danger: 'bg-danger-wash border-danger/40 text-danger',
  };
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold ${tones[tone]}`}>
      {children}
    </span>
  );
}
