import { useEffect } from 'react';
import { animate, motion, useMotionValue, useTransform, type MotionValue } from 'framer-motion';
import type { Product } from '../lib/types';

/**
 * Carrousel en arc de l'application (components/ArcCarousel.tsx), pour le web : les produits
 * voyagent sur un demi-cercle. Celui du sommet est en grand ; ses deux voisins attendent, réduits,
 * près des extrémités de l'arc (80°). Tout suit la position continue `progress` (le doigt).
 */
export const REST_ANGLE = (80 * Math.PI) / 180;

export function ringDelta(i: number, p: number, n: number) {
  let d = (i - p) % n;
  if (d > n / 2) d -= n;
  if (d <= -n / 2) d += n;
  return d;
}

function Item({ product, index, count, size, thumb, radius, progress, float, blur, image }: {
  product: Product;
  index: number;
  count: number;
  size: number;
  thumb: number;
  radius: number;
  progress: MotionValue<number>;
  float: MotionValue<number>;
  blur: boolean;
  image: string;
}) {
  const thumbScale = thumb / size;
  const transform = useTransform([progress, float], ([p, f]: number[]) => {
    const d = count > 1 ? ringDelta(index, p, count) : 0;
    const ad = Math.abs(d);
    if (ad > 1.3) return `translate(-50%,-50%) translate(0px,${radius}px) scale(0)`;
    const angle = d * REST_ANGLE;
    const c = Math.max(0, 1 - ad * 2);
    const bob = (f - 0.5) * c;
    const s = ad <= 1 ? 1 + (thumbScale - 1) * ad : thumbScale - (thumbScale * 0.4 * (ad - 1)) / 0.3;
    return `translate(-50%,-50%) translate(${radius * Math.sin(angle)}px,${radius * (1 - Math.cos(angle)) + bob * -14}px) rotate(${angle * 0.22 + bob * 0.045}rad) scale(${s})`;
  });
  const opacity = useTransform(progress, (p) => {
    const ad = Math.abs(count > 1 ? ringDelta(index, p, count) : 0);
    return ad <= 1 ? 1 - 0.08 * ad : Math.max(0, 0.92 * (1 - (ad - 1) / 0.25));
  });
  const filter = useTransform(progress, (p) => {
    if (!blur) return 'none';
    const ad = Math.min(1, Math.abs(count > 1 ? ringDelta(index, p, count) : 0));
    return `blur(${(ad * 3).toFixed(2)}px)`;
  });
  const zIndex = useTransform(progress, (p) => (Math.abs(count > 1 ? ringDelta(index, p, count) : 0) > 0.5 ? 2 : 1));
  return (
    <motion.div className="pointer-events-none absolute left-0 top-0" style={{ width: size, height: size, transform, opacity, filter, zIndex }}>
      <img src={image} alt={product.name} draggable={false} className="h-full w-full object-contain drop-shadow-[0_30px_40px_rgba(0,0,0,0.35)]" />
    </motion.div>
  );
}

/** Flottement lent du produit (aller-retour, 3,4 s), comme dans l'application. */
export function useFloat() {
  const float = useMotionValue(0.5);
  useEffect(() => {
    const c = animate(float, [0.5, 1, 0, 0.5], { duration: 6.8, repeat: Infinity, ease: 'easeInOut' });
    return () => c.stop();
  }, [float]);
  return float;
}

export function ArcRing({ ring, progress, size, thumb = 64, radius, active, imageOf, blur = false }: {
  ring: Product[];
  progress: MotionValue<number>;
  size: number;
  thumb?: number;
  radius: number;
  active: number;
  imageOf: (p: Product) => string;
  blur?: boolean;
}) {
  const float = useFloat();
  const n = ring.length;
  return (
    <div className="relative h-0 w-0">
      {ring.map((p, i) => {
        const gap = Math.abs(i - active);
        if (Math.min(gap, n - gap) > 2) return null;
        return <Item key={p.id} product={p} index={i} count={n} size={size} thumb={thumb} radius={radius} progress={progress} float={float} blur={blur} image={imageOf(p)} />;
      })}
    </div>
  );
}
