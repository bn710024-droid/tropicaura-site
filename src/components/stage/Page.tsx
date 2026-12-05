import { useContext, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { NavContext, readLogicalScroll } from './context';
import { motion, useIsPresent } from 'framer-motion';

/**
 * Passage d'une page à l'autre, « en rideau » (vidéo de référence du 04/12/2026) :
 *  - en avant (fiche, page plus loin dans la barre du haut) : la nouvelle page arrive par la
 *    droite PAR-DESSUS l'ancienne, bord gauche arrondi et ombré ; l'ancienne recule d'un tiers
 *    vers la gauche en s'assombrissant ; 600 ms, très rapide au début, très lent à la fin ;
 *  - en arrière : la page du dessus repart à droite et découvre la précédente, qui revient de la
 *    gauche en s'éclaircissant ; plus vif (460 ms).
 * Au pavé tactile, le geste commencé aux doigts est repris là où les doigts l'ont laissé (`fromX`).
 *
 * La page qui sort est figée à l'endroit exact où on la voyait (position fixe + décalage du
 * défilement) : le saut en haut de la nouvelle page ne la fait pas bouger.
 */

const CURTAIN = [0.22, 1, 0.36, 1] as const; // out-quint : la douceur de la vidéo
const FORWARD_S = 0.6;
const BACK_S = 0.46;
const PARALLAX = 0.3; // l'ancienne page recule d'un tiers
const SHADE = 0.42; // et s'assombrit
const EDGE = 28; // rayon du bord qui arrive

export function Page({ children, className = '' }: { children: ReactNode; className?: string }) {
  const isPresent = useIsPresent();
  const nav = useContext(NavContext);
  const [atMount] = useState(nav);
  // Défilement au moment où la page commence à sortir : elle reste figée à cet endroit.
  const [frozenY, setFrozenY] = useState<number | null>(null);
  if (!isPresent && frozenY === null) setFrozenY(readLogicalScroll());
  const w = window.innerWidth;

  const enterFwd = atMount.dir > 0;
  const exitFwd = nav.dir > 0;
  // Page du dessus : celle qui entre en avant, ou celle qui sort en arrière.
  const onTop = isPresent ? enterFwd : !exitFwd;
  const seconds = (fwd: boolean) => (fwd ? FORWARD_S : BACK_S);

  // Pendant le passage seulement : fond opaque et ombre du bord pour la page du dessus. Au repos,
  // la page redevient transparente sur le fond de <html> (lueurs fixes, comme avant).
  const [moving, setMoving] = useState(false);
  const curtain = onTop && (moving || !isPresent);

  const initial = enterFwd ? { x: w, borderTopLeftRadius: EDGE } : { x: -PARALLAX * w, borderTopLeftRadius: 0 };
  const animate = {
    x: 0,
    // Départ après la première image de la page (son montage est lourd) : le début du geste n'est pas sauté.
    transition: { duration: seconds(enterFwd), ease: CURTAIN, delay: 0.05 },
    transitionEnd: { borderTopLeftRadius: 0 },
  };
  // Geste repris des doigts : la page reste là où ils l'ont laissée dès la première image (sans
  // ça, elle revenait une image à sa place avant de partir).
  const el = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!isPresent && nav.fromX && el.current) el.current.style.transform = `translateX(${nav.fromX}px)`;
  }, [isPresent, nav.fromX]);

  const exit = exitFwd
    ? // Tirée plus loin que d'un tiers par les doigts : elle ne revient pas en arrière, elle continue
      // un peu sur sa lancée (une sortie sans chemin à faire se terminait sur-le-champ : la page
      // disparaissait d'un coup).
      { x: [nav.fromX, Math.min(nav.fromX - 0.1 * w, -PARALLAX * w)], transition: { duration: seconds(true), ease: CURTAIN } }
    : { x: [nav.fromX, w], borderTopLeftRadius: EDGE, transition: { duration: seconds(false), ease: CURTAIN } };

  return (
    <motion.div
      ref={el}
      data-page
      initial={initial}
      animate={animate}
      exit={exit}
      onAnimationStart={() => setMoving(true)}
      onAnimationComplete={() => setMoving(false)}
      className={`min-h-dvh ${className}`}
      style={{
        ...(isPresent
          ? { position: 'relative', zIndex: onTop ? 2 : 1, overflow: 'clip' }
          : { position: 'fixed', inset: 0, zIndex: onTop ? 3 : 1, overflow: 'hidden', pointerEvents: 'none' }),
        background: curtain ? 'var(--page-bg)' : undefined,
        willChange: moving || !isPresent ? 'transform' : undefined,
      }}
    >
      {/* Ombre du bord qui arrive : sur la hauteur de l'écran seulement (une ombre sur toute la page coûte cher). */}
      {curtain && <span aria-hidden className="pointer-events-none absolute left-0 top-0 z-[71] h-dvh w-10 shadow-[-26px_0_60px_rgba(0,0,0,0.5)]" />}
      <div style={{ marginTop: isPresent ? 0 : -(frozenY ?? 0) }}>{children}</div>
      {/* Voile de la page du dessous : elle s'assombrit en reculant, s'éclaircit en revenant. */}
      {!onTop && (
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-[70] bg-black"
          initial={{ opacity: isPresent ? SHADE : 0 }}
          animate={{ opacity: isPresent ? 0 : SHADE, transition: { duration: seconds(isPresent ? enterFwd : exitFwd), ease: CURTAIN } }}
        />
      )}
    </motion.div>
  );
}
