import { useEffect, useState } from 'react';

/**
 * Photo détourée posée à une SURFACE VISIBLE constante : on mesure la partie opaque de l'image
 * (canal alpha), puis on l'agrandit pour que cette partie occupe `targetArea` px², sans dépasser
 * `maxW` × `maxH`. Une mangue et un sachet paraissent ainsi de même poids dans la scène, quel que
 * soit le vide autour du sujet dans le fichier.
 */
type Bounds = { x: number; y: number; w: number; h: number; iw: number; ih: number };

/** Côté maximal de l'image réduite sur laquelle on cherche les pixels opaques. */
const SCAN = 256;
const ALPHA_MIN = 10;
const cache = new Map<string, Promise<Bounds | null>>();

function loadImage(src: string, cors: boolean): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (cors) img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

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
    return whole; // image d'un autre site sans CORS : on garde le cadre entier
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

function measure(src: string): Promise<Bounds | null> {
  const known = cache.get(src);
  if (known) return known;
  const job = loadImage(src, true)
    .then(opaqueBounds)
    // Sans en-tête CORS l'image refuse de charger en mode anonyme : on la recharge pour sa taille.
    .catch(() => loadImage(src, false).then((img) => ({ x: 0, y: 0, w: img.naturalWidth, h: img.naturalHeight, iw: img.naturalWidth, ih: img.naturalHeight })))
    .catch(() => {
      cache.delete(src); // échec passager : on remesurera au prochain affichage
      return null;
    });
  cache.set(src, job);
  return job;
}

function useBounds(src: string) {
  const [bounds, setBounds] = useState<{ src: string; b: Bounds | null } | null>(null);
  useEffect(() => {
    let alive = true;
    measure(src).then((b) => alive && setBounds({ src, b: b && b.w > 0 && b.h > 0 ? b : null }));
    return () => {
      alive = false;
    };
  }, [src]);
  // undefined : mesure en cours ; null : mesure impossible.
  return bounds?.src === src ? bounds.b : undefined;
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
  const b = useBounds(src);
  // Mesure en cours : image cachée (pas de saut de taille) ; impossible : image entière, visible.
  if (!b) {
    return <img src={src} alt={alt} draggable={false} fetchPriority={priority ? 'high' : undefined} className="h-full w-full object-contain" style={{ opacity: b === undefined ? 0 : 1 }} />;
  }
  let scale = Math.sqrt(targetArea / (b.w * b.h));
  scale = Math.min(scale, maxW / b.w, maxH / b.h);
  const left = (width - b.w * scale) / 2 - b.x * scale;
  const top = (anchor === 'bottom' ? height - b.h * scale : (height - b.h * scale) / 2) - b.y * scale;
  return (
    <div className="relative" style={{ width, height }}>
      <img
        src={src}
        alt={alt}
        draggable={false}
        fetchPriority={priority ? 'high' : undefined}
        className="absolute max-w-none"
        style={{ left, top, width: b.iw * scale, height: b.ih * scale }}
      />
    </div>
  );
}
