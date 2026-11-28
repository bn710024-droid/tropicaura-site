import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

/**
 * Reprend le « BumpText » de l'application de référence : un léger coup de zoom quand la
 * valeur affichée change (prix, quantité, total) — retour tactile clair sans être criard.
 */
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
  const prev = useRef(value);
  const [bump, setBump] = useState(0);

  useEffect(() => {
    if (prev.current !== value) {
      prev.current = value;
      setBump((b) => b + 1);
    }
  }, [value]);

  const Component = motion[As];
  return (
    <Component
      key={bump}
      className={className}
      aria-live={ariaLive}
      initial={{ scale: 1.14 }}
      animate={{ scale: 1 }}
      transition={{ type: 'spring', stiffness: 420, damping: 16 }}
    >
      {value}
    </Component>
  );
}
