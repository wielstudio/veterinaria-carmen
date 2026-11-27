import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CLINICA, RESENAS_GOOGLE } from '../data/clinica';
import { Reveal, SERENE_EASE } from './ui/Reveal';

export function ResenasCita() {
  const [indice, setIndice] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const total = RESENAS_GOOGLE.length;
  const actual = RESENAS_GOOGLE[indice];

  const anterior = useCallback(
    () => setIndice((prev) => (prev - 1 + total) % total),
    [total]
  );
  const siguiente = useCallback(
    () => setIndice((prev) => (prev + 1) % total),
    [total]
  );

  useEffect(() => {
    if (prefersReducedMotion || isPaused) return;
    const timer = window.setInterval(siguiente, 6500);
    return () => window.clearInterval(timer);
  }, [isPaused, prefersReducedMotion, siguiente]);

  const tarjetasVisibles = [
    RESENAS_GOOGLE[indice % total],
    RESENAS_GOOGLE[(indice + 1) % total],
    RESENAS_GOOGLE[(indice + 2) % total],
  ];

  return (
    <section
      id="resenas"
      className="bg-[#eae3d5] px-5 py-20 sm:px-[5.6%] lg:py-28"
    >
      <div className="mx-auto max-w-[1440px]">
        {/* Encabezado con resumen Google Maps */}
        <Reveal className="flex flex-col justify-between gap-6 border-b border-[rgba(48,80,74,0.16)] pb-8 lg:flex-row lg:items-end">
          <div>
            <div className="flex items-center gap-3 text-[9px] font-medium uppercase tracking-[0.2em] text-[#30504a]/70">
              <span className="h-px w-6 bg-[#cf9c72]" aria-hidden="true" />
              <span>Reseñas reales en Google Maps</span>
            </div>
            <h2 className="font-editorial mt-3 text-[clamp(2.3rem,3.7vw,3.55rem)] font-normal leading-[1.09] tracking-[-0.025em] text-[#30504a]">
              Lo que cuentan <em className="italic">nuestras familias.</em>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <div className="flex items-center gap-3 border border-[rgba(48,80,74,0.16)] bg-[#f2ede4] px-4 py-2.5">
              <span className="font-editorial text-2xl font-normal text-[#30504a]">
                {CLINICA.reputacion.puntaje}
              </span>
              <div className="leading-tight">
                <span
                  className="block text-[11px] tracking-[0.15em] text-[#cf9c72]"
                  aria-label="5 de 5 estrellas"
                >
                  ★★★★★
                </span>
                <span className="block text-[10px] text-[#30504a]/70">
                  +{CLINICA.reputacion.cantidadResenas} reseñas en Google
                </span>
              </div>
            </div>

            <a
              href={CLINICA.googleMapsReviewsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[42px] items-center border border-[#cf9c72] px-5 py-2 text-[12px] font-medium text-[#30504a] transition-colors hover:bg-[#cf9c72] hover:text-[#f2ede4]"
            >
              Ver en Google Maps ↗
            </a>
          </div>
        </Reveal>

        {/* Carrusel interactivo: cita destacada + grilla de 3 tarjetas Google Maps */}
        <div
          role="region"
          aria-roledescription="carrusel"
          aria-label="Reseñas de Google Maps"
          tabIndex={0}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocus={() => setIsPaused(true)}
          onBlur={() => setIsPaused(false)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') {
              e.preventDefault();
              siguiente();
            }
            if (e.key === 'ArrowLeft') {
              e.preventDefault();
              anterior();
            }
          }}
          className="mt-12 focus:outline-none"
        >
          {/* Cita principal */}
          <div className="mx-auto max-w-4xl pb-12 text-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={actual.id}
                drag={prefersReducedMotion ? false : 'x'}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.2}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -45) siguiente();
                  if (info.offset.x > 45) anterior();
                }}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -10 }}
                transition={{ duration: 0.35, ease: SERENE_EASE }}
                className="cursor-grab active:cursor-grabbing"
              >
                <div
                  className="text-sm tracking-[0.25em] text-[#cf9c72]"
                  aria-label="5 de 5 estrellas"
                >
                  ★★★★★
                </div>

                <blockquote className="font-editorial mt-5 text-[clamp(1.65rem,3.1vw,2.6rem)] font-normal leading-[1.18] text-[#30504a]">
                  “{actual.texto}”
                </blockquote>

                <div className="mt-6">
                  <p className="text-[13.5px] font-medium text-[#30504a]">
                    {actual.autor}
                  </p>
                  <p className="mt-0.5 text-[12px] text-[#30504a]/70">
                    {actual.mascota} · {actual.servicio} · {actual.fecha}
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* 3 tarjetas estilo Google Maps */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {tarjetasVisibles.map((res, idx) => (
              <article
                key={`${res.id}-${idx}`}
                className={`flex flex-col justify-between border p-6 transition-colors duration-300 ${
                  idx === 0
                    ? 'border-[#cf9c72] bg-[#f2ede4]'
                    : 'border-[rgba(48,80,74,0.14)] bg-[#f2ede4]/70'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#30504a] text-[11px] font-medium text-[#f2ede4]">
                        {res.iniciales}
                      </span>
                      <div>
                        <p className="text-[13px] font-medium text-[#30504a]">
                          {res.autor}
                        </p>
                        <p className="text-[11px] text-[#30504a]/65">
                          {res.fecha}
                        </p>
                      </div>
                    </div>
                    <span className="text-[9px] font-medium uppercase tracking-[0.14em] text-[#30504a]/60">
                      Google
                    </span>
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    <span
                      className="text-xs tracking-[0.18em] text-[#cf9c72]"
                      aria-label="5 de 5 estrellas"
                    >
                      ★★★★★
                    </span>
                    <span className="text-[10px] font-medium uppercase tracking-[0.12em] text-[#30504a]/65">
                      {res.servicio}
                    </span>
                  </div>

                  <p className="mt-3 text-[13px] leading-[1.8] text-[#30504a]/85">
                    “{res.texto}”
                  </p>
                </div>

                <p className="mt-5 border-t border-[rgba(48,80,74,0.12)] pt-3 text-[11.5px] text-[#30504a]/70">
                  {res.mascota}
                </p>
              </article>
            ))}
          </div>

          {/* Controles + dots de paginación */}
          <div className="mt-10 flex flex-col items-center gap-4">
            <div className="flex items-center justify-center gap-6">
              <button
                type="button"
                onClick={anterior}
                aria-label="Reseña anterior"
                className="inline-flex min-h-[44px] items-center px-3 text-[12px] font-medium text-[#30504a] transition-colors hover:text-[#cf9c72] active:scale-95"
              >
                ← Anterior
              </button>

              <span className="text-[11px] font-medium tracking-[0.2em] text-[#30504a]/65">
                {String(indice + 1).padStart(2, '0')} /{' '}
                {String(total).padStart(2, '0')}
              </span>

              <button
                type="button"
                onClick={siguiente}
                aria-label="Siguiente reseña"
                className="inline-flex min-h-[44px] items-center px-3 text-[12px] font-medium text-[#30504a] transition-colors hover:text-[#cf9c72] active:scale-95"
              >
                Siguiente →
              </button>
            </div>

            <div className="flex items-center gap-2">
              {RESENAS_GOOGLE.map((res, idx) => (
                <button
                  key={res.id}
                  type="button"
                  onClick={() => setIndice(idx)}
                  aria-label={`Ver reseña ${idx + 1} de ${res.autor}`}
                  aria-current={indice === idx ? 'true' : undefined}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    indice === idx
                      ? 'w-7 bg-[#30504a]'
                      : 'w-2 bg-[#30504a]/25 hover:bg-[#cf9c72]'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
