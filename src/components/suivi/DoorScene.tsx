import { useEffect, useMemo, useRef, useState } from 'react';
import { useAnimationFrame } from 'framer-motion';
import { DOOR, layoutPieces, leafSpots, quadCenter, rng, seedOf, type Piece, type Ware } from '../../lib/suivi/geometry';
import { s4Camera, s4Foliage, s4Leaf, sparkle } from '../../lib/suivi/timeline';
import { asset, poseCss, put } from '../../lib/suivi/assets';
import { InkMark } from './parts';
import { useT } from '../../i18n';

/**
 * Scène S4 « Livrée » composée (§ 4.5) : porte-fond → produits de la commande → porte-avant,
 * calculée une fois sur un canevas hors écran et gardée par commande ; puis, par-dessus, la marque
 * « ✓ LIVRÉ », l'ombre du feuillage, 4 feuilles qui tombent sur les bords et 28 scintillements.
 */

const [DW, DH] = DOOR.size;
const LEAF_LEN = 120;
const cache = new Map<string, string>();
/** Six portes gardées au plus ; la plus ancienne est libérée. */
const CACHE_MAX = 6;
function remember(key: string, url: string) {
  cache.set(key, url);
  while (cache.size > CACHE_MAX) {
    const [oldKey, oldUrl] = cache.entries().next().value as [string, string];
    cache.delete(oldKey);
    URL.revokeObjectURL(oldUrl);
  }
}

/** Image décodée hors du fil principal (pas de blocage de la page pendant le calcul). */
async function load(src: string): Promise<ImageBitmap> {
  const r = await fetch(src);
  if (!r.ok) throw new Error(src);
  return createImageBitmap(await r.blob());
}

/** Produit assombri selon sa couche (équivalent de `brightness`), sans filtre de canevas (lent). */
function shaded(img: ImageBitmap, w: number, h: number, shade: number) {
  const c = document.createElement('canvas');
  c.width = Math.ceil(w);
  c.height = Math.ceil(h);
  const x = c.getContext('2d');
  if (!x) return null;
  x.drawImage(img, 0, 0, w, h);
  if (shade < 1) {
    x.globalCompositeOperation = 'source-atop';
    x.fillStyle = `rgba(0,0,0,${1 - shade})`;
    x.fillRect(0, 0, w, h);
  }
  return c;
}

async function compose(pieces: Piece[], leaves: ReturnType<typeof leafSpots>): Promise<string> {
  const [back, front, ...rest] = await Promise.all([load(asset.doorBack), load(asset.doorFront), ...pieces.map((p) => load(p.src)), ...leaves.map((l) => load(asset.leaf(l.file === 'feuille-1' ? 1 : 4)))]);
  const canvas = document.createElement('canvas');
  canvas.width = DW;
  canvas.height = DH;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canevas indisponible');
  ctx.drawImage(back, 0, 0, DW, DH);
  pieces.forEach((p, i) => {
    const img = rest[i];
    const scale = p.size / Math.max(img.width, img.height);
    const w = img.width * scale;
    const h = img.height * scale;
    // Ombre de contact (ellipse floue en dégradé radial), puis le produit assombri selon sa couche.
    ctx.save();
    ctx.translate(p.x, p.y + p.size * 0.3);
    ctx.scale(1, 0.3);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, p.size * 0.4);
    g.addColorStop(0, 'rgba(0,0,0,0.45)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(-p.size * 0.4, -p.size * 0.4, p.size * 0.8, p.size * 0.8);
    ctx.restore();
    const piece = shaded(img, w, h, p.shade);
    if (!piece) return;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate((p.rot * Math.PI) / 180);
    ctx.drawImage(piece, -w / 2, -h / 2, w, h);
    ctx.restore();
  });
  leaves.forEach((l, i) => {
    const img = rest[pieces.length + i];
    const scale = l.length / Math.max(img.width, img.height);
    ctx.save();
    ctx.translate(l.x, l.y);
    ctx.rotate((l.rot * Math.PI) / 180);
    ctx.drawImage(img, (-img.width * scale) / 2, (-img.height * scale) / 2, img.width * scale, img.height * scale);
    ctx.restore();
  });
  ctx.drawImage(front, 0, 0, DW, DH);
  // La porte est opaque : JPEG, rapide à encoder.
  const blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, 'image/jpeg', 0.9));
  if (!blob) throw new Error('image non calculée');
  return URL.createObjectURL(blob);
}

type Props = { wares: Ware[]; seed: string; fresh: boolean; width: number; onFail: () => void };

export function DoorScene({ wares, seed, fresh, width, onFail }: Props) {
  const { t: words } = useT();
  const k = width / DW;
  const pieces = useMemo(() => layoutPieces(DOOR, wares, seed), [wares, seed]);
  const leaves = useMemo(() => (fresh ? leafSpots(DOOR, LEAF_LEN) : []), [fresh]);
  const cacheKey = `${seed}|${pieces.map((p) => p.src).join(',')}|${fresh}`;
  const [made, setMade] = useState<{ key: string; url: string } | null>(null);
  const image = cache.get(cacheKey) ?? (made?.key === cacheKey ? made.url : '');
  const failRef = useRef(onFail);
  useEffect(() => {
    failRef.current = onFail;
  });

  useEffect(() => {
    if (cache.has(cacheKey)) return;
    let alive = true;
    compose(pieces, leaves).then(
      (url) => {
        remember(cacheKey, url);
        if (alive) setMade({ key: cacheKey, url });
      },
      () => alive && failRef.current(),
    );
    return () => {
      alive = false;
    };
  }, [cacheKey, pieces, leaves]);

  // 28 scintillements posés sur les fruits, 4 feuilles sur les bords (jamais devant l'étiquette).
  const fx = useMemo(() => {
    const r = rng(seedOf(`${seed}-porte`));
    const sparks = Array.from({ length: 28 }, (_, i) => {
      const p = pieces[i % Math.max(1, pieces.length)];
      return { x: (p?.x ?? DW / 2) + (r() * 2 - 1) * 70, y: (p?.y ?? 880) + (r() * 2 - 1) * 55, size: 10 + r() * 16, period: 1600 + r() * 2600, phase: r() * 4000 };
    });
    const falling = [0, 1, 2, 3].map((i) => ({ x: i < 2 ? 40 + r() * 170 : DW - 210 + r() * 170, drift: (i % 2 ? -1 : 1) * (25 + r() * 20), period: 5200 + r() * 2400, phase: r() * 6000, file: [0, 2, 3, 5][i], len: 70 + r() * 30 }));
    return { sparks, falling };
  }, [seed, pieces]);

  const camera = useRef<HTMLDivElement>(null);
  const foliage = useRef<HTMLImageElement>(null);
  const mark = useRef<HTMLDivElement>(null);
  const glow = useRef<HTMLDivElement>(null);
  const sparkEls = useRef<(HTMLDivElement | null)[]>([]);
  const leafEls = useRef<(HTMLImageElement | null)[]>([]);
  const t0 = useRef<number | null>(null);

  useAnimationFrame((now) => {
    if (!image) return;
    if (t0.current === null) t0.current = now;
    const t = now - t0.current;
    put(camera.current, { transform: poseCss(s4Camera(t)) });
    const f = s4Foliage(t);
    put(foliage.current, { transform: poseCss(f), opacity: String(0.6 * f.o) });
    const reveal = Math.min(1, t / 500);
    put(mark.current, { opacity: String(0.88 * reveal) });
    put(glow.current, { opacity: String((0.22 + 0.12 * Math.sin((t / 2200) * 2 * Math.PI)) * reveal) });
    fx.sparks.forEach((s, i) => {
      const v = sparkle(t, s.period, s.phase);
      put(sparkEls.current[i], { opacity: String(v), transform: `translate(-50%, -50%) scale(${0.4 + v * 0.8}) rotate(${45 * v}deg)` });
    });
    fx.falling.forEach((l, i) => {
      const pose = s4Leaf(t, l.period, l.phase, l.drift, DH + 200);
      put(leafEls.current[i], { opacity: String(pose.o), transform: `translate(${pose.x}px, ${pose.y}px) rotate(${pose.r}deg) scaleX(${pose.sx})` });
    });
  });

  const center = quadCenter(DOOR.label);
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#2a1a10]">
      {image && (
        <div ref={camera} className="absolute inset-0" style={{ transformOrigin: `${center[0] * k}px ${center[1] * k}px`, willChange: 'transform' }}>
          <div className="absolute left-0 top-0" style={{ width: DW, height: DH, transform: `scale(${k})`, transformOrigin: '0 0' }}>
            <img src={image} alt="" draggable={false} className="absolute inset-0 h-full w-full" />
            <img ref={foliage} src={asset.foliage} alt="" draggable={false} className="absolute -left-[100px] -top-[100px]" style={{ width: DW + 200, height: DH + 200, mixBlendMode: 'multiply', opacity: 0.6 }} />
            <InkMark ref={mark} glowRef={glow} label={words.suivi.stampDelivered} quad={DOOR.label} />
            {fx.sparks.map((s, i) => (
              <div
                key={i}
                ref={(el) => void (sparkEls.current[i] = el)}
                style={{ position: 'absolute', left: s.x, top: s.y, width: s.size, height: s.size, opacity: 0, background: 'radial-gradient(circle, #fff 0 18%, rgba(255,255,255,0.55) 30%, rgba(255,255,255,0) 70%)', clipPath: 'polygon(50% 0, 60% 40%, 100% 50%, 60% 60%, 50% 100%, 40% 60%, 0 50%, 40% 40%)' }}
              />
            ))}
            {fx.falling.map((l, i) => (
              <img key={i} ref={(el) => void (leafEls.current[i] = el)} src={asset.leaf(l.file)} alt="" draggable={false} style={{ position: 'absolute', left: l.x, top: -160, height: l.len, opacity: 0 }} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
