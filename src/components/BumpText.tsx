import { useEffect, useRef } from 'react';
import { motion, useAnimate } from 'framer-motion';
import { EASE_IN_OUT_QUAD } from '../lib/press';

/**
 * « BumpText » de l'application (components/Motion.tsx) : quand la valeur change (prix,
 * quantité, total), le texte grossit à 1,08 en 90 ms (withTiming), puis revient avec
 * withSpring { damping: 11, stiffness: 260 }. Rien au premier affichage.
 */
const BUMP = { to: 1.08, up: 90, spring: { damping: 11, stiffness: 260 } } as const;

export function BumpText({
  value,
  className,
  as: As = 'span',
  ariaLive,
}: {
  value: string | number;
  className?: string;
  as?: 'span' | 'p';
  ariaLive?: 'polite' | 'off';
}) {
  const [scope, animate] = useAnimate<HTMLElement>();
  const prev = useRef(value);
  useEffect(() => {
    if (prev.current === value || !scope.current) return;
    prev.current = value;
    let alive = true;
    animate(scope.current, { scale: BUMP.to }, { duration: BUMP.up / 1000, ease: EASE_IN_OUT_QUAD }).then(() => {
      if (alive && scope.current) animate(scope.current, { scale: 1 }, { type: 'spring', ...BUMP.spring, mass: 1, velocity: 0 }); // withSpring repart à vitesse nulle après withTiming
    });
    return () => {
      alive = false;
    };
  }, [value, animate, scope]);
  const Component = motion[As];
  return (
    // scope sert au span comme au p : le type exact de l'élément ne change rien à l'animation.
    <Component ref={scope as never} className={className} aria-live={ariaLive} style={{ display: 'inline-block' }}>
      {value}
    </Component>
  );
}
