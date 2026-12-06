import { forwardRef, useId, type CSSProperties } from 'react';
import { inset, quadMatrix, type Quad } from '../../lib/suivi/geometry';

const MARK_W = 400;
const MARK_H = 170;

/**
 * Marque d'encre « ✓ VALIDÉ » / « ✓ LIVRÉ » : cadre arrondi double, cercle avec coche, texte en
 * gras, encre #187032 en mode multiply, texture irrégulière (bruit). Elle épouse le
 * quadrilatère de l'étiquette (marge intérieure 13 %, rotation −3°) grâce à `matrix3d`.
 * Coordonnées : celles de l'image de la scène (le parent est à l'échelle de l'image).
 */
/** `settled` : marque déjà posée (étapes suivantes), visible tout de suite, sans animation. */
export const InkMark = forwardRef<HTMLDivElement, { label: string; quad: Quad; glowRef?: React.Ref<HTMLDivElement>; settled?: boolean }>(function InkMark({ label, quad, glowRef, settled = false }, ref) {
  const id = useId().replace(/:/g, '');
  const m = quadMatrix(MARK_W, MARK_H, inset(quad, 0.13));
  const place: CSSProperties = { position: 'absolute', left: 0, top: 0, width: MARK_W, height: MARK_H, transformOrigin: '0 0', transform: `matrix3d(${m.join(',')})` };
  const art = (stroke: string, textured: boolean) => (
    <svg viewBox={`0 0 ${MARK_W} ${MARK_H}`} width={MARK_W} height={MARK_H} style={{ overflow: 'visible', display: 'block' }} aria-hidden>
      {textured && (
        <defs>
          <filter id={`ink-${id}`} x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="4" result="grain" />
            <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.6 2.05" result="holes" />
            <feComposite in="SourceGraphic" in2="holes" operator="in" result="inked" />
            <feTurbulence type="turbulence" baseFrequency="0.045" numOctaves="2" seed="9" result="warp" />
            <feDisplacementMap in="inked" in2="warp" scale="5" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      )}
      <g transform={`rotate(-3 ${MARK_W / 2} ${MARK_H / 2})`} filter={textured ? `url(#ink-${id})` : undefined} fill="none" stroke={stroke}>
        <rect x="6" y="6" width="388" height="158" rx="24" strokeWidth="8" />
        <rect x="20" y="20" width="360" height="130" rx="15" strokeWidth="3.5" />
        <circle cx="88" cy="85" r="43" strokeWidth="8" />
        <path d="M66 86 L82 102 L112 68" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
        <text x="150" y="112" fill={stroke} stroke="none" fontFamily="Manrope, sans-serif" fontWeight={800} fontSize="70" textLength="218" lengthAdjust="spacingAndGlyphs">
          {label}
        </text>
      </g>
    </svg>
  );
  return (
    <>
      <div ref={glowRef} style={{ ...place, opacity: 0, filter: 'blur(12px)' }}>{art('#3CAA46', false)}</div>
      <div ref={ref} style={{ ...place, opacity: settled ? 0.9 : 0, mixBlendMode: 'multiply' }}>{art('#187032', true)}</div>
    </>
  );
});

/** Ombre floue noire (sous la cagette, ou ombre de contact sous un produit). */
export function Shadow({ cx, cy, w, h, opacity, blur, innerRef }: { cx: number; cy: number; w: number; h: number; opacity: number; blur: number; innerRef?: React.Ref<HTMLDivElement> }) {
  return <div ref={innerRef} aria-hidden style={{ position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, borderRadius: '50%', background: '#000', opacity, filter: `blur(${blur}px)` }} />;
}

