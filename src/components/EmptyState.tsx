import type { ReactNode } from 'react';

type Props = {
  title: string;
  body: string;
  cta?: string;
  onPress?: () => void;
  icon?: ReactNode;
  /** Page à décor : le texte commence sous la photo, sans l'icône. */
  underPhoto?: boolean;
};

export function EmptyState({ title, body, cta, onPress, icon, underPhoto = false }: Props) {
  return (
    <div className={`mx-auto flex max-w-md flex-col items-center px-6 pb-12 text-center ${underPhoto ? 'pt-[clamp(36px,calc(62vh-310px),270px)]' : 'pt-12'}`}>
      {icon && <div className="mb-5 flex h-24 w-24 items-center justify-center rounded-full bg-leaf-wash text-leaf">{icon}</div>}
      <h2 className="font-display text-2xl text-fg">{title}</h2>
      <p className="mt-2 max-w-xs text-sm leading-relaxed text-fg-dim">{body}</p>
      {cta && onPress && (
        <button
          onClick={onPress}
          className="press mt-6 w-full rounded-full bg-leaf px-6 py-3 text-sm font-extrabold text-on-leaf hover:brightness-110"
        >
          {cta}
        </button>
      )}
    </div>
  );
}
