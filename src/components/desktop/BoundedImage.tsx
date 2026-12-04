import { useState } from 'react';

/**
 * Photo détourée posée à une SURFACE VISIBLE constante : on mesure la partie opaque de l'image
 * (canal alpha), puis on l'agrandit pour que cette partie occupe `targetArea` px², sans dépasser
 * `maxW` × `maxH`. Une mangue et un sachet paraissent ainsi de même poids dans la scène, quel que
 * soit le vide autour du sujet dans le fichier.
 *
 * La mesure se fait sur l'image AFFICHÉE, dès son chargement (un seul téléchargement) : elle
 * apparaît donc à sa place dès qu'elle est là. Image d'un site sans CORS : rechargée sans, et
 * affichée entière (sans mesure).
 */
type Bounds = { x: number; y: number; w: number; h: number; iw: number; ih: number };

/** Côté maximal de l'image réduite sur laquelle on cherche les pixels opaques. */
const SCAN = 256;
const ALPHA_MIN = 10;
const cache = new Map<string, Bounds>();

/** Partie opaque de l'image, en pixels de l'image d'origine ; toute l'image si l'alpha est illisible. */
function opaqueBounds(img: HTMLImageElement): Bounds {
  const iw = img.naturalWidth;
  const ih = img.naturalHeight;
  const whole = { x: 0, y: 0, w: iw, h: ih, iw, ih };
  const k = Math.min(1, SCAN / Math.max(iw, ih));
  const sw = Math.max(1, Math.round(iw * k));
  const sh = Math.max(1, Math.round(ih * k));
  const ctx = Object.assign(document.createElement('canvas'), { width: sw, height: sh }).getContext('2d');
  if (!ctx) return whole;
  ctx.drawImage(img, 0, 0, sw, sh);
  let data: Uint8ClampedArray;
  try {
    data = ctx.getImageData(0, 0, sw, sh).data;
  } catch {
    return whole;
  }
  let minX = sw;
  let minY = sh;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < sh; y++) {
    for (let x = 0; x < sw; x++) {
      if (data[(y * sw + x) * 4 + 3] <= ALPHA_MIN) continue;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }
  if (maxX < 0) return whole;
  return { x: minX / k, y: minY / k, w: (maxX - minX + 1) / k, h: (maxY - minY + 1) / k, iw, ih };
}

type Props = {
  src: string;
  alt?: string;
  /** Cadre réservé dans la scène. */
  width: number;
  height: number;
  /** Surface visible visée (px²), plafonnée par `maxW` × `maxH`. */
  targetArea: number;
  maxW: number;
  maxH: number;
  /** `bottom` : le sujet est posé sur le bas du cadre (ombre au sol) ; sinon centré. */
  anchor?: 'center' | 'bottom';
  priority?: boolean;
};

export function BoundedImage({ src, alt = '', width, height, targetArea, maxW, maxH, anchor = 'center', priority = false }: Props) {
  const [state, setState] = useState<{ src: string; b: Bounds | null; cors: boolean }>(() => ({ src, b: cache.get(src) ?? null, cors: true }));
  // Nouvelle photo : on repart de la mesure gardée en mémoire, s'il y en a une.
  const cur = state.src === src ? state : { src, b: cache.get(src) ?? null, cors: true };
  if (cur !== state) setState(cur);
  const b = cur.b;

  const onLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    if (cache.has(src)) return;
    const img = e.currentTarget;
    const m = cur.cors ? opaqueBounds(img) : { x: 0, y: 0, w: img.naturalWidth, h: img.naturalHeight, iw: img.naturalWidth, ih: img.naturalHeight };
    if (!(m.w > 0 && m.h > 0)) return;
    cache.set(src, m);
    setState({ src, b: m, cors: cur.cors });
  };
  // Refus CORS : on recharge sans, l'image s'affiche entière.
  const onError = () => cur.cors && setState({ src, b: null, cors: false });

  let style: React.CSSProperties = { left: 0, top: 0, width, height, objectFit: 'contain', opacity: 0 };
  if (b) {
    let scale = Math.sqrt(targetArea / (b.w * b.h));
    scale = Math.min(scale, maxW / b.w, maxH / b.h);
    const left = (width - b.w * scale) / 2 - b.x * scale;
    const top = (anchor === 'bottom' ? height - b.h * scale : (height - b.h * scale) / 2) - b.y * scale;
    style = { left, top, width: b.iw * scale, height: b.ih * scale };
  }
  return (
    <div className="relative" style={{ width, height }}>
      <img
        key={`${src}#${cur.cors ? 'cors' : 'simple'}`}
        src={src}
        alt={alt}
        crossOrigin={cur.cors ? 'anonymous' : undefined}
        draggable={false}
        fetchPriority={priority ? 'high' : undefined}
        onLoad={onLoad}
        onError={onError}
        className="absolute max-w-none"
        style={style}
      />
    </div>
  );
}
