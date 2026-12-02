import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Hueso, Huella } from './ui/Decoracion';
import { PROMOS } from '../data/promos';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

const CADA_MS = 5500;


function Decoracion() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <Hueso className="absolute left-[3%] top-1/2 h-9 -translate-y-1/2 -rotate-[24deg] text-white/60" />
      <Huella className="absolute left-[13%] top-[-8px] h-10 rotate-[18deg] text-on-caramel/25" />
      <Hueso className="absolute bottom-[-8px] left-[24%] h-8 rotate-[20deg] text-white/50" />
      <Huella className="absolute bottom-[-12px] left-[36%] h-11 -rotate-[14deg] text-on-caramel/20" />
      <Hueso className="absolute left-[48%] top-[-10px] h-8 -rotate-[10deg] text-white/45" />
      <Huella className="absolute left-[60%] top-1/2 h-9 -translate-y-1/2 rotate-[24deg] text-on-caramel/25" />
      <Hueso className="absolute bottom-[-8px] left-[72%] h-9 rotate-[16deg] text-white/60" />
      <Huella className="absolute left-[84%] top-[-10px] h-11 -rotate-[20deg] text-on-caramel/20" />
      <Hueso className="absolute right-[2%] top-1/2 h-9 -translate-y-1/2 rotate-[28deg] text-white/60" />
    </div>
  );
}

/** Barra de promociones rotativas debajo del menú. */
export function PromoBar() {
  const [i, setI] = useState(0);
  const [pausa, setPausa] = useState(false);
  const reduced = useReducedMotion();

  const ir = useCallback((n: number) => setI((n + PROMOS.length) % PROMOS.length), []);

  useEffect(() => {
    if (pausa || reduced) return;
    const id = window.setInterval(() => setI((x) => (x + 1) % PROMOS.length), CADA_MS);
    return () => window.clearInterval(id);
  }, [pausa, reduced]);

  const p = PROMOS[i];

  return (
    <div
      role="region"
      aria-roledescription="carrusel"
      aria-label="Promociones"
      onMouseEnter={() => setPausa(true)}
      onMouseLeave={() => setPausa(false)}
      onFocus={() => setPausa(true)}
      onBlur={() => setPausa(false)}
      className="relative overflow-hidden bg-gradient-to-r from-caramel via-[#f7b955] to-caramel text-on-caramel shadow-[inset_0_-3px_0_rgba(42,22,112,0.18)]"
    >
      <Decoracion />
      <div className="relative mx-auto flex max-w-[1440px] items-center gap-3 px-3 py-1.5 sm:px-[5.6%]">
        <button
          type="button"
          onClick={() => ir(i - 1)}
          aria-label="Promoción anterior"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-base hover:bg-on-caramel/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-on-caramel"
        >
          ‹
        </button>

        <div className="relative flex min-h-[40px] flex-1 items-center justify-center overflow-hidden text-center" aria-live={pausa ? 'polite' : 'off'}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={i}
              initial={reduced ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="flex flex-wrap items-center justify-center gap-x-3 gap-y-0.5 rounded-full bg-caramel/80 px-5 py-1 text-[12.5px] backdrop-blur-[2px]"
            >
              <strong className="font-semibold uppercase tracking-[0.08em]">{p.texto}</strong>
              <span className="hidden sm:inline">{p.detalle}</span>
              <Link to={p.to} className="font-semibold underline underline-offset-4 hover:no-underline focus:outline-none focus-visible:ring-2 focus-visible:ring-on-caramel">
                {p.cta} →
              </Link>
            </motion.p>
          </AnimatePresence>
        </div>

        <Link
          to="/promociones"
          className="hidden min-h-[28px] shrink-0 items-center rounded-full bg-on-caramel px-3.5 text-[11px] font-semibold text-caramel shadow-boton transition-transform hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-on-caramel focus-visible:ring-offset-2 focus-visible:ring-offset-caramel md:inline-flex"
        >
          Ver todas
        </Link>

        <div className="hidden items-center gap-1.5 lg:flex" aria-hidden="true">
          {PROMOS.map((_, n) => (
            <span key={n} className={`h-1.5 rounded-full transition-all ${n === i ? 'w-5 bg-on-caramel' : 'w-1.5 bg-on-caramel/35'}`} />
          ))}
        </div>

        <button
          type="button"
          onClick={() => ir(i + 1)}
          aria-label="Promoción siguiente"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-base hover:bg-on-caramel/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-on-caramel"
        >
          ›
        </button>
      </div>
    </div>
  );
}
