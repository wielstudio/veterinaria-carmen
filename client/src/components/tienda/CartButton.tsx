import { AnimatePresence, motion } from 'framer-motion';
import { useCart } from '../../lib/cart';
import { BagIcon } from '../ui/Icons';

export function CartButton() {
  const { cantidadTotal, abrir, listo } = useCart();
  const n = listo ? cantidadTotal : 0;

  return (
    <button
      type="button"
      onClick={abrir}
      aria-label={n > 0 ? `Abrir carrito (${n} productos)` : 'Abrir carrito'}
      title="Ver carrito"
      className="relative grid h-11 w-11 place-items-center border border-caramel text-pine transition-colors hover:bg-caramel hover:text-on-caramel focus:outline-none focus-visible:ring-2 focus-visible:ring-caramel"
    >
      <BagIcon size={19} />
      <AnimatePresence>
        {n > 0 && (
          <motion.span
            key={n}
            initial={{ scale: 0.4 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            transition={{ type: 'spring', stiffness: 500, damping: 18 }}
            className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center bg-pine px-1 text-[10.5px] font-medium text-cream"
          >
            {n}
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}
