import type { CSSProperties, ReactNode } from 'react';
import { motion } from 'framer-motion';

/**
 * Briques visuelles de l'application (Test-app-tropicaura), reprises à l'identique pour le web :
 * mêmes couleurs, rayons, halos et ressorts (components/Glow, Backdrop, BrandLogo, RoundButton).
 */
export const C = {
  bg: '#0B0E09',
  surface: 'rgba(255,255,255,0.055)',
  line: 'rgba(255,255,255,0.08)',
  lineStrong: 'rgba(255,255,255,0.16)',
  text: '#F5F2E9',
  textDim: '#B9BDAB',
  textFaint: '#8D927F',
  leaf: '#A8D54F',
  leafWash: 'rgba(168,213,79,0.14)',
  onLeaf: '#11180A',
  olive: '#5E4E1F',
  moss: '#33501C',
  bar: '#1A1F14',
};
export const PAD = 20;
/** Ressorts de l'application (Reanimated) : pages, appuis, rebonds. */
export const SETTLE = { type: 'spring', stiffness: 260, damping: 30, mass: 1 } as const;
export const PRESS = { type: 'spring', stiffness: 260, damping: 14 } as const;

function rgba(hex: string, a: number) {
  let h = hex.replace('#', '');
  if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  const n = parseInt(h, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${Math.round(a * 1000) / 1000})`;
}

/** Halo radial de la teinte (components/Glow.tsx de l'app). */
export function Glow({ color, width, height = width, opacity = 0.5, style }: { color: string; width: number; height?: number; opacity?: number; style?: CSSProperties }) {
  const backgroundImage = `radial-gradient(ellipse closest-side, ${rgba(color, opacity)} 0%, ${rgba(color, opacity * 0.42)} 45%, ${rgba(color, opacity * 0.12)} 75%, ${rgba(color, 0)} 100%)`;
  return <span aria-hidden style={{ position: 'absolute', width, height, pointerEvents: 'none', backgroundImage, ...style }} />;
}

/** Fond d'écran de l'app : noir végétal, lueur olive, lueur mousse en haut à gauche. */
export function Backdrop({ tint }: { tint?: string }) {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" style={{ background: C.bg }}>
      <Glow color={tint ?? C.olive} width={680} height={600} opacity={tint ? 0.3 : 0.62} style={{ left: '50%', top: '12%', transform: 'translateX(-50%)' }} />
      <Glow color={C.moss} width={470} opacity={0.42} style={{ left: -215, top: -200 }} />
    </div>
  );
}

/** Emplacement du logo (tant que le logo définitif n'est pas fourni), comme dans l'app. */
export function LogoSlot({ width }: { width: number }) {
  return (
    <span aria-label="TROPICAURA" role="img" className="flex h-12 shrink-0 items-center justify-center rounded-[14px] border border-dashed" style={{ width, borderColor: C.lineStrong }}>
      <span className="font-label text-[13px] font-black tracking-[0.12em]" style={{ color: C.text }}>TROPICAURA</span>
    </span>
  );
}

/** Bouton rond de l'app (RoundButton), avec pastille. */
export function RoundButton({ children, label, onClick, badge = 0, size = 46 }: { children: ReactNode; label: string; onClick: () => void; badge?: number; size?: number }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-label={badge ? `${label}, ${badge}` : label}
      whileTap={{ scale: 0.9 }}
      transition={PRESS}
      className="relative grid shrink-0 place-items-center rounded-full border"
      style={{ width: size, height: size, background: C.surface, borderColor: C.line, color: C.text }}
    >
      {children}
      {badge > 0 && (
        <span className="absolute -right-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full border-2 px-1 text-[9.5px] font-extrabold" style={{ background: C.leaf, color: C.onLeaf, borderColor: C.bg }}>
          {badge > 9 ? '9+' : badge}
        </span>
      )}
    </motion.button>
  );
}
