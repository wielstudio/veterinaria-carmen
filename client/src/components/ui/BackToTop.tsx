import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { SERENE_EASE } from './Reveal';

/**
 * Botón flotante "Volver arriba" que aparece suavemente al hacer scroll.
 */
export function BackToTop() {
  const [visible, setVisible] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 420);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          onClick={scrollToTop}
          aria-label="Volver arriba"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0, y: 14 }}
          transition={{ duration: 0.25, ease: SERENE_EASE }}
          whileHover={prefersReducedMotion ? undefined : { y: -2 }}
          whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
          className="fixed bottom-5 right-5 z-40 inline-flex h-11 w-11 items-center justify-center border border-[#cf9c72] bg-[#30504a]/95 text-[#f2ede4] shadow-md backdrop-blur-sm transition-colors hover:bg-[#cf9c72] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#cf9c72] sm:bottom-7 sm:right-7"
        >
          <span aria-hidden="true" className="text-base leading-none">
            ↑
          </span>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
