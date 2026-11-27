import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export const SERENE_EASE = [0.22, 1, 0.36, 1] as const;

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

/**
 * Contenedor de entrada activado por scroll (GPU-only: opacity + transform).
 */
export function Reveal({
  children,
  className = '',
  delay = 0,
  y = 14,
}: RevealProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.55, delay, ease: SERENE_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
