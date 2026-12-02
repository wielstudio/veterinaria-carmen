import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { asset } from '../lib/asset';

const KEY = 'carmen-popup-promo';

/** Pop up de bienvenida con la promo principal: aparece al entrar, una vez por sesión. */
export function PromoPopup() {
  const [abierto, setAbierto] = useState(false);
  const cerrarRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let visto = false;
    try {
      visto = sessionStorage.getItem(KEY) === '1';
    } catch {
      // sin storage: se muestra igual
    }
    if (visto) return;
    const t = window.setTimeout(() => setAbierto(true), 900);
    return () => window.clearTimeout(t);
  }, []);

  const cerrar = () => {
    setAbierto(false);
    try {
      sessionStorage.setItem(KEY, '1');
    } catch {
      // se ignora
    }
  };

  useEffect(() => {
    if (!abierto) return;
    cerrarRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && cerrar();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [abierto]);

  return (
    <AnimatePresence>
      {abierto && (
        <motion.div
          className="fixed inset-0 z-[70] grid place-items-center bg-pine-dark/70 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={cerrar}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Promoción"
            initial={{ opacity: 0, y: 24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ type: 'spring', damping: 22, stiffness: 260 }}
            onClick={(e) => e.stopPropagation()}
            className="trama-huellas trama-clara relative w-full max-w-[460px] overflow-hidden rounded-[2rem] bg-pine text-center text-white shadow-card-hover [--trama-opacidad:0.12]"
          >
            <img src={asset('/promos/perro-gato.jpg')} alt="Perro y gatito" className="mx-auto mt-8 h-40 w-40 rounded-full border-[5px] border-[#ffd84d] object-cover shadow-card" />
            <div className="px-7 pb-8 pt-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#ffd84d]">¡Promo del mes!</p>
              <h2 className="font-editorial mt-2 text-[2.8rem] leading-[0.95]">
                <span className="text-[#ffd84d]">15% OFF</span> en vacunas
              </h2>
              <p className="mx-auto mt-3 max-w-[34ch] text-[13.5px] leading-relaxed text-white/90">
                Séxtuple + antirrábica para perros, triple felina + antirrábica para gatos. Abonando en efectivo, transferencia o débito.
              </p>
              <div className="mt-6 flex flex-col items-center gap-3">
                <Link
                  to="/turnos?servicio=vacunacion"
                  onClick={cerrar}
                  className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-[#ffd84d] px-8 text-[13.5px] font-extrabold text-[#2b1f6e] shadow-boton transition-all hover:-translate-y-0.5"
                >
                  Reservar turno →
                </Link>
                <Link to="/promociones" onClick={cerrar} className="text-[12.5px] font-semibold underline underline-offset-4">
                  Ver todas las promos
                </Link>
              </div>
            </div>
            <button
              ref={cerrarRef}
              type="button"
              onClick={cerrar}
              aria-label="Cerrar promoción"
              className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-lg text-[#2b1f6e] shadow-boton transition-transform hover:scale-105"
            >
              ✕
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
