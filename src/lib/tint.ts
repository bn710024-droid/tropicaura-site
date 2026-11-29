/**
 * Teinte d'un produit → fond de la fiche, en OKLCH, 4 arrêts de la même famille (même teinte,
 * chroma conservé) : éclaircie en haut à gauche → teinte → assombrie → très profonde en bas.
 * Jamais de passage par le gris ni par le noir neutre (plancher de chroma).
 *
 * L'encre du grand titre est vérifiée par calcul : contraste WCAG ≥ 4,5:1 contre le fond derrière
 * le titre (les deux premiers arrêts). Si ce n'est pas le cas, le fond est ajusté jusqu'à l'être.
 */
type Oklch = { l: number; c: number; h: number };

const toLinear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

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

/** Luminance relative WCAG d'une couleur OKLCH (sRGB linéaire, couleurs hors gamut ramenées). */
function luminance({ l, c, h }: Oklch) {
  const hr = (h * Math.PI) / 180;
  const a = c * Math.cos(hr);
  const b = c * Math.sin(hr);
  const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s_ = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const r = clamp01(4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_);
  const g = clamp01(-1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_);
  const bl = clamp01(-0.0041960863 * l_ - 0.7034186147 * m_ + 1.707815401 * s_);
  return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
}
const contrast = (x: Oklch, y: Oklch) => {
  const [a, b] = [luminance(x), luminance(y)].sort((p, q) => q - p);
  return (a + 0.05) / (b + 0.05);
};

const css = ({ l, c, h }: Oklch, alpha?: number) =>
  `oklch(${(clamp01(l) * 100).toFixed(1)}% ${c.toFixed(3)} ${h.toFixed(1)}${alpha === undefined ? '' : ` / ${alpha}`})`;

const WHITE: Oklch = { l: 1, c: 0, h: 0 };

export type PageTheme = {
  /** Fond de toute la page (à poser sur un calque qui couvre toute sa hauteur). */
  background: string;
  /** Encre du grand titre et de la ligne fine. */
  ink: string;
  /** Contraste mesuré entre l'encre et le fond derrière le titre (le plus faible). */
  contrast: number;
  /** Teinte de la famille, pour les halos et les vignettes. */
  accent: string;
};

/**
 * Fond et encre de la fiche. Une teinte claire (jaune, crème) garde un haut clair et une encre
 * foncée de la même famille ; une teinte soutenue, un haut plus profond et une encre blanche.
 */
export function pageTheme(hex: string): PageTheme {
  const t = hexToOklch(hex);
  const c = Math.max(t.c, 0.06);
  const light = t.l > 0.62;
  let top: Oklch = { l: light ? Math.max(0.84, t.l + 0.1) : Math.min(0.62, t.l + 0.1), c: c * 0.85, h: t.h };
  let mid: Oklch = { l: light ? Math.max(0.74, t.l) : Math.min(0.5, t.l), c, h: t.h };
  const ink: Oklch = light ? { l: 0.2, c: Math.max(0.05, c * 0.6), h: t.h } : WHITE;
  // Ajustement jusqu'au contraste demandé (≥ 4,5:1) contre les deux arrêts derrière le titre.
  for (let i = 0; i < 30 && Math.min(contrast(ink, top), contrast(ink, mid)) < 4.5; i++) {
    const step = light ? 0.02 : -0.02;
    top = { ...top, l: clamp01(top.l + step) };
    mid = { ...mid, l: clamp01(mid.l + step) };
  }
  const deep: Oklch = { l: 0.26, c: c * 0.75, h: t.h };
  const deepest: Oklch = { l: 0.12, c: Math.max(0.04, c * 0.5), h: t.h };
  const glow: Oklch = { ...top, l: Math.min(0.95, top.l + 0.08) };
  const background =
    `radial-gradient(70vw 60vh at 8% 0%, ${css(glow, 0.9)}, ${css(glow, 0)} 70%), ` +
    `linear-gradient(180deg in oklch, ${css(top)} 0, ${css(mid)} 70vh, ${css(deep)} 135vh, ${css(deepest)} 100%)`;
  return { background, ink: ink === WHITE ? '#ffffff' : css(ink), contrast: Math.round(Math.min(contrast(ink, top), contrast(ink, mid)) * 100) / 100, accent: css({ l: 0.72, c, h: t.h }) };
}

/** Halo d'une carte au survol, dans la teinte du produit. */
export function tintGlow(hex: string, alpha = 0.45): string {
  const t = hexToOklch(hex);
  return `0 18px 48px -12px ${css({ l: Math.max(0.5, t.l), c: Math.max(t.c, 0.08), h: t.h }, alpha)}`;
}
