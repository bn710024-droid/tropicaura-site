import { useMemo, useRef } from 'react';
import { useAnimationFrame } from 'framer-motion';
import { CRATE, layoutPieces, leafSpots, quadCenter, rng, seedOf, type Ware } from '../../lib/suivi/geometry';
import { droplet, s1Camera, s1Crate, s1Flash, s1Mark, s1Ring, s1Sheen, s1Stamp, s2Camera, s2Crate, s2Land, s2LastImpact, s2Leaf, s2Piece, S2 } from '../../lib/suivi/timeline';
import { asset, poseCss, put, SCENE_BG } from '../../lib/suivi/assets';
import { InkMark, Shadow } from './parts';
import { useT } from '../../i18n';

/**
 * Scènes composées de la cagette, avec les produits de la commande (§ 4) :
 *  - `S0` « En validation » : la cagette arrive, étiquette vierge ;
 *  - `S1` « Validée » : le tampon s'abat, la marque « ✓ VALIDÉ » épouse l'étiquette ;
 *  - `S2` « Préparation » : les produits tombent un à un dans la cagette.
 * Couches (de l'arrière vers l'avant) : fond de scène, ombre, cagette-fond, produits,
 * cagette-avant, marque. Coordonnées : pixels de l'image 1536×1024, mises à l'échelle `k`.
 */

const [CW, CH] = CRATE.size;
/**
 * Les distances du cahier (tampon de 210 px, chute de 720 px, rebond de 18 px…) sont en pixels de
 * la vidéo de référence (720 px de large) ; `U` les convertit en pixels de l'image de la cagette.
 */
const U = CW / (0.88 * 720);
const STAMP_W = 210 * U;
const STAMP_H = (STAMP_W * 1304) / 1206;
const LEAF_LEN = 300;

type Props = { mode: 'S0' | 'S1' | 'S2'; wares: Ware[]; seed: string; fresh: boolean; width: number };

export function CrateScene({ mode, wares, seed, fresh, width }: Props) {
  const { t: words } = useT();
  const W = width;
  const H = width * 1.25;
  const k = (0.88 * W) / CW;
  /** Pixels de la vidéo de référence → pixels de la scène. */
  const v = W / 720;
  const left = (W - CW * k) / 2;
  const top = 0.62 * H - (CH * k) / 2;

  const pieces = useMemo(() => layoutPieces(CRATE, wares, seed), [wares, seed]);
  const leaves = fresh ? leafSpots(CRATE, LEAF_LEN) : [];
  const label = quadCenter(CRATE.label);
  // Gouttelettes : 60 d'encre (S1), 14 d'eau (S2), tirées une fois pour toutes par commande.
  const drops = useMemo(() => {
    const r = rng(seedOf(`${seed}-gouttes`));
    const ink = Array.from({ length: 60 }, () => ({ vx: (r() * 2 - 1) * 0.5, vy: -0.1 - r() * 0.5, size: (3 + r() * 6) * U }));
    const water = Array.from({ length: 14 }, () => ({ vx: (r() * 2 - 1) * 0.22, vy: -0.22 - r() * 0.25, size: (2.5 + r() * 3) * U }));
    return { ink, water };
  }, [seed]);

  const camera = useRef<HTMLDivElement>(null);
  const crate = useRef<HTMLDivElement>(null);
  const pieceEls = useRef<(HTMLDivElement | null)[]>([]);
  const pieceShadows = useRef<(HTMLDivElement | null)[]>([]);
  const leafEls = useRef<(HTMLImageElement | null)[]>([]);
  const stamp = useRef<HTMLImageElement>(null);
  const mark = useRef<HTMLDivElement>(null);
  const glow = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const flash = useRef<HTMLDivElement>(null);
  const sheen = useRef<HTMLDivElement>(null);
  const inkEls = useRef<(HTMLDivElement | null)[]>([]);
  const waterEls = useRef<(HTMLDivElement | null)[]>([]);
  const t0 = useRef<number | null>(null);

  useAnimationFrame((now) => {
    if (t0.current === null) t0.current = now;
    const t = now - t0.current;
    if (mode === 'S2') {
      put(camera.current, { transform: poseCss(s2Camera(t), v) });
      put(crate.current, { transform: poseCss(s2Crate(t, pieces.length), U) });
      pieces.forEach((p, i) => {
        const pose = s2Piece(t, i);
        put(pieceEls.current[i], {
          transform: `translate(-50%, -50%) ${poseCss(pose, U)} rotate(${p.rot}deg)`,
          opacity: String(pose.o),
          filter: `brightness(${p.shade})${pose.blur > 0.2 ? ` blur(${pose.blur}px)` : ''}`,
        });
        const landed = t >= s2Land(i) ? 1 : 0;
        put(pieceShadows.current[i], { opacity: String(0.45 * landed) });
      });
      const last = s2LastImpact(t, pieces.length);
      const s = last < 0 ? -1 : t - s2Land(last);
      const at = last < 0 ? null : pieces[last];
      drops.water.forEach((d, i) => {
        const pose = droplet(s, d.vx, d.vy, 0.0016, 500, 0.7);
        put(waterEls.current[i], { opacity: String(at ? pose.o : 0), transform: at ? `translate(${at.x + pose.x * U - d.size / 2}px, ${at.y - at.size * 0.25 + pose.y * U}px)` : 'none' });
      });
      leaves.forEach((_, i) => {
        const pose = s2Leaf(t, S2.leaves[i]);
        put(leafEls.current[i], { opacity: String(pose.o), transform: `translate(-50%, -50%) ${poseCss(pose, U)} rotate(${leaves[i].rot}deg)` });
      });
      return;
    }
    const stamped = mode === 'S1';
    put(camera.current, { transform: poseCss(s1Camera(t, stamped), v) });
    const c = s1Crate(t, stamped);
    put(crate.current, { transform: poseCss(c, U), opacity: String(c.o) });
    const sh = s1Sheen(t);
    put(sheen.current, { opacity: String(sh.o * 0.55), transform: `translateX(${sh.pos * CW}px) skewX(-22deg)` });
    if (!stamped) return;
    const sp = s1Stamp(t);
    put(stamp.current, { opacity: String(sp.o), transform: `translate(${sp.x * U}px, ${sp.y * U}px) rotate(${sp.r}deg) scale(${sp.sx}, ${sp.sy})`, filter: sp.blur > 0.3 ? `blur(${sp.blur * U}px)` : 'none' });
    put(flash.current, { opacity: String(s1Flash(t)) });
    const rg = s1Ring(t);
    put(ring.current, { opacity: String(rg.o), transform: `translate(-50%, -50%) scale(${rg.scale})` });
    const mk = s1Mark(t);
    put(mark.current, { opacity: String(0.9 * mk.o) });
    put(glow.current, { opacity: String(mk.glow * mk.o) });
    const s = t - 1380;
    drops.ink.forEach((d, i) => {
      const pose = droplet(s, d.vx, d.vy, 0.0018, 700, 1);
      put(inkEls.current[i], { opacity: String(pose.o), transform: `translate(${pose.x * U}px, ${pose.y * U}px)` });
    });
  });

  const box = (x: number, y: number, size: number) => ({ position: 'absolute' as const, left: x - size / 2, top: y - size / 2, width: size, height: size });

  return (
    <div className="absolute inset-0 overflow-hidden" style={SCENE_BG}>
      <div ref={camera} className="absolute inset-0" style={{ transformOrigin: `50% 62%`, willChange: 'transform' }}>
        <div className="absolute" style={{ left, top, width: CW, height: CH, transform: `scale(${k})`, transformOrigin: '0 0' }}>
          <div ref={crate} className="absolute inset-0" style={{ transformOrigin: '50% 100%', willChange: 'transform', opacity: mode === 'S2' ? 1 : 0 }}>
            <Shadow cx={CW / 2} cy={CH - 40} w={CW * 0.86} h={130} opacity={0.55} blur={28} />
            <img src={asset.crateBack} alt="" draggable={false} className="absolute inset-0 h-full w-full" />
            {/* Récit logique : la cagette reste vide jusqu'à la préparation, où les produits tombent dedans. */}
            {mode === 'S2' && pieces.map((p, i) => (
              <div key={p.id}>
                <Shadow innerRef={(el) => void (pieceShadows.current[i] = el)} cx={p.x} cy={p.y + p.size * 0.3} w={p.size * 0.8} h={p.size * 0.24} opacity={mode === 'S2' ? 0 : 0.45} blur={14} />
                <div
                  ref={(el) => void (pieceEls.current[i] = el)}
                  style={{ ...box(p.x, p.y, p.size), left: p.x, top: p.y, transform: `translate(-50%, -50%) rotate(${p.rot}deg)`, filter: `brightness(${p.shade})`, opacity: mode === 'S2' ? 0 : 1, transformOrigin: '50% 80%', willChange: mode === 'S2' ? 'transform' : undefined }}
                >
                  <img src={p.src} alt="" draggable={false} className="h-full w-full object-contain" />
                </div>
              </div>
            ))}
            {mode === 'S2' && leaves.map((l, i) => (
              <img
                key={l.id}
                ref={(el) => void (leafEls.current[i] = el)}
                src={asset.leaf(l.file === 'feuille-1' ? 1 : 4)}
                alt=""
                draggable={false}
                style={{ position: 'absolute', left: l.x, top: l.y, height: l.length, transform: `translate(-50%, -50%) rotate(${l.rot}deg)`, opacity: mode === 'S2' ? 0 : 1 }}
              />
            ))}
            <img src={asset.crateFront} alt="" draggable={false} className="absolute inset-0 h-full w-full" />
            {mode === 'S1' && <InkMark ref={mark} glowRef={glow} label={words.suivi.stampValidated} quad={CRATE.label} />}
            {/* Préparation : la commande a été validée, la marque reste sur l'étiquette. */}
            {mode === 'S2' && <InkMark label={words.suivi.stampValidated} quad={CRATE.label} settled />}
            {mode !== 'S2' && (
              // Reflet de lumière diagonal, découpé à la forme de la cagette.
              <div className="pointer-events-none absolute inset-0 overflow-hidden" style={{ WebkitMaskImage: `url(${asset.crateBack})`, maskImage: `url(${asset.crateBack})`, WebkitMaskSize: '100% 100%', maskSize: '100% 100%' }}>
                <div ref={sheen} className="absolute inset-y-0 left-0" style={{ width: CW * 0.28, opacity: 0, background: 'linear-gradient(90deg, rgba(255,240,210,0), rgba(255,240,210,0.9), rgba(255,240,210,0))', mixBlendMode: 'soft-light' }} />
              </div>
            )}
            {mode === 'S2' &&
              drops.water.map((d, i) => (
                <div key={i} ref={(el) => void (waterEls.current[i] = el)} style={{ position: 'absolute', left: 0, top: 0, width: d.size, height: d.size * 1.25, borderRadius: '50%', background: '#fff', opacity: 0 }} />
              ))}
          </div>
          {mode === 'S1' && (
            <>
              <div ref={ring} style={{ position: 'absolute', left: label[0], top: label[1], width: 760, height: 760, borderRadius: '50%', border: '10px solid #3CAA46', opacity: 0, boxShadow: '0 0 40px rgba(60,170,70,0.6)' }} />
              {drops.ink.map((d, i) => (
                <div key={i} style={{ position: 'absolute', left: label[0] - d.size / 2, top: label[1] - d.size / 2 }}>
                  <div ref={(el) => void (inkEls.current[i] = el)} style={{ width: d.size, height: d.size, borderRadius: '50%', background: '#3CAA46', opacity: 0 }} />
                </div>
              ))}
              <div style={{ position: 'absolute', left: label[0] - STAMP_W / 2, top: label[1] - STAMP_H + 12 }}>
                <img ref={stamp} src={asset.stamp} alt="" draggable={false} style={{ width: STAMP_W, height: STAMP_H, opacity: 0, transformOrigin: '50% 100%' }} />
              </div>
            </>
          )}
        </div>
      </div>
      {mode === 'S1' && <div ref={flash} className="pointer-events-none absolute inset-0" style={{ opacity: 0, background: `radial-gradient(circle at 50% ${((top + label[1] * k) / H) * 100}%, #fff, rgba(255,255,255,0) 60%)` }} />}
    </div>
  );
}
