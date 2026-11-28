/**
 * Teinte d'un produit → dégradé de page en OKLCH, 4 arrêts de la même famille (même teinte,
 * chroma conservé) : éclaircie en haut à gauche → teinte → assombrie → très profonde en bas.
 * Jamais de passage par le gris ni par le noir neutre (la chroma ne descend pas sous un plancher).
 */
type Oklch = { l: number; c: number; h: number };

const toLinear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);

export function hexToOklch(hex: string): Oklch {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  const n = m ? parseInt(m[1], 16) : 0x7aaa2c;
  const r = toLinear(((n >> 16) & 255) / 255);
  const g = toLinear(((n >> 8) & 255) / 255);
  const b = toLinear((n & 255) / 255);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const mm = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * mm - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * mm + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * mm - 0.808675766 * s;
  return { l: L, c: Math.sqrt(A * A + B * B), h: ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360 };
}

const css = ({ l, c, h }: Oklch) => `oklch(${(Math.max(0, Math.min(1, l)) * 100).toFixed(1)}% ${c.toFixed(3)} ${h.toFixed(1)})`;

/** Les 4 arrêts du dégradé, de la même famille de teinte. */
export function tintStops(hex: string): [string, string, string, string] {
  const t = hexToOklch(hex);
  const c = Math.max(t.c, 0.06); // plancher de chroma : jamais de gris
  return [
    css({ l: Math.min(0.86, t.l + 0.16), c: c * 0.85, h: t.h }),
    css({ l: Math.max(0.42, Math.min(0.72, t.l)), c, h: t.h }),
    css({ l: 0.3, c: c * 0.8, h: t.h }),
    css({ l: 0.14, c: Math.max(0.045, c * 0.55), h: t.h }),
  ];
}

/** Dégradé de page, interpolé en OKLCH. */
export function tintGradient(hex: string): string {
  const [a, b, c, d] = tintStops(hex);
  return `linear-gradient(155deg in oklch, ${a} 0%, ${b} 32%, ${c} 68%, ${d} 100%)`;
}

/** Halo d'une carte au survol, dans la teinte du produit. */
export function tintGlow(hex: string, alpha = 0.45): string {
  const t = hexToOklch(hex);
  return `0 18px 48px -12px ${css({ l: Math.max(0.5, t.l), c: Math.max(t.c, 0.08), h: t.h }).replace(')', ` / ${alpha})`)}`;
}

/**
 * Encre du grand titre posé sur le haut du dégradé : blanc sur une teinte soutenue, encre très
 * sombre de la même famille sur une teinte claire (jaune, crème) — jamais de blanc illisible.
 */
export function tintInk(hex: string): string {
  const t = hexToOklch(hex);
  return t.l > 0.66 ? css({ l: 0.2, c: Math.max(0.05, t.c * 0.6), h: t.h }) : '#ffffff';
}
