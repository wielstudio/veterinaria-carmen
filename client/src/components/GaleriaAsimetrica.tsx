import { useConfig } from '../lib/ConfigContext';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { GALERIA_FOTOS, buildWhatsappUrl, type FotoGaleria } from '../data/clinica';
import { Reveal, SERENE_EASE } from './ui/Reveal';
import { SereneImage } from './ui/SereneImage';

const CROP_CLASSES = [
  'arch-top',
  'rounded-[3px]',
  'rounded-tl-[110px] rounded-tr-[3px] rounded-b-[3px]',
  'arch-bottom',
  'rounded-[3px]',
  'arch-top',
];

export function GaleriaAsimetrica() {
  useConfig(); // re-renderiza si cambia el WhatsApp desde /admin
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const total = GALERIA_FOTOS.length;

  const scrollToSlide = useCallback(
    (index: number) => {
      const nextIndex = (index + total) % total;
      setActiveIndex(nextIndex);
      const container = scrollContainerRef.current;
      if (!container) return;
      const card = container.children[nextIndex] as HTMLElement | undefined;
      if (card) {
        container.scrollTo({
          left: card.offsetLeft - container.offsetLeft,
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
        });
      }
    },
    [prefersReducedMotion, total]
  );

  useEffect(() => {
    if (prefersReducedMotion || isPaused || lightboxIndex !== null) return;
    const timer = window.setInterval(() => {
      scrollToSlide(activeIndex + 1);
    }, 4800);
    return () => window.clearInterval(timer);
  }, [activeIndex, isPaused, lightboxIndex, prefersReducedMotion, scrollToSlide]);

  const handleScroll = () => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const children = Array.from(container.children) as HTMLElement[];
    if (!children.length) return;
    const scrollLeft = container.scrollLeft;
    let closestIdx = 0;
    let minDiff = Infinity;
    children.forEach((child, idx) => {
      const diff = Math.abs(child.offsetLeft - container.offsetLeft - scrollLeft);
      if (diff < minDiff) {
        minDiff = diff;
        closestIdx = idx;
      }
    });
    setActiveIndex(closestIdx);
  };

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % total));
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + total) % total
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, total]);

  const activeFoto: FotoGaleria | null =
    lightboxIndex !== null ? GALERIA_FOTOS[lightboxIndex] : null;

  const whatsappUrl = buildWhatsappUrl(
    'Hola, me gustaría coordinar una visita en Centro Veterinario del Carmen.'
  );

  return (
    <section
      id="galeria"
      className="trama-huellas trama-grande bg-cream px-5 py-20 sm:px-[5.6%] lg:py-28"
    >
      <div className="mx-auto max-w-[1440px]">
        <Reveal className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center gap-3 text-[9px] font-medium uppercase tracking-[0.2em] text-pine/70">
              <span className="h-px w-6 bg-caramel" aria-hidden="true" />
              <span>Nuestros espacios</span>
            </div>
            <h2 className="font-editorial mt-3 text-[clamp(1.95rem,3.15vw,3.02rem)] font-normal leading-[1.09] tracking-[-0.025em] text-pine">
              Un día en <em className="italic">nuestros consultorios.</em>
            </h2>
            <p className="mt-3 max-w-lg text-[13.5px] leading-[1.8] text-pine/80">
              Recorré cada sector de la clínica: luz natural, consultorios
              ordenados, sala de diagnóstico, quirófano y farmacia.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setIsPaused((prev) => !prev)}
              aria-label={isPaused ? 'Reanudar carrusel' : 'Pausar carrusel'}
              className="inline-flex h-10 items-center justify-center border border-caramel px-4 text-[10px] font-medium uppercase tracking-[0.14em] text-pine transition-colors hover:bg-caramel hover:text-on-caramel"
            >
              {isPaused ? 'Reanudar' : 'Pausar'}
            </button>
            <button
              type="button"
              onClick={() => scrollToSlide(activeIndex - 1)}
              aria-label="Foto anterior"
              className="inline-flex h-10 w-10 items-center justify-center border border-caramel text-pine transition-colors hover:bg-caramel hover:text-on-caramel active:scale-95"
            >
              ←
            </button>
            <button
              type="button"
              onClick={() => scrollToSlide(activeIndex + 1)}
              aria-label="Siguiente foto"
              className="inline-flex h-10 w-10 items-center justify-center border border-caramel text-pine transition-colors hover:bg-caramel hover:text-on-caramel active:scale-95"
            >
              →
            </button>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-1 inline-flex min-h-[40px] items-center border-b border-caramel pb-1 text-[12px] font-medium text-pine transition-opacity hover:opacity-75"
            >
              Coordinar visita ↗
            </a>
          </div>
        </Reveal>

        {/* Carrusel horizontal de 6 espacios */}
        <div
          role="region"
          aria-roledescription="carrusel"
          aria-label="Galería de espacios de la clínica"
          tabIndex={0}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocus={() => setIsPaused(true)}
          onBlur={() => setIsPaused(false)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') {
              e.preventDefault();
              scrollToSlide(activeIndex + 1);
            }
            if (e.key === 'ArrowLeft') {
              e.preventDefault();
              scrollToSlide(activeIndex - 1);
            }
          }}
          className="mt-12 focus:outline-none"
        >
          <div
            ref={scrollContainerRef}
            onScroll={handleScroll}
            className="no-scrollbar flex snap-x snap-mandatory gap-7 overflow-x-auto pb-4"
          >
            {GALERIA_FOTOS.map((foto, index) => {
              const cropClass = CROP_CLASSES[index % CROP_CLASSES.length];

              return (
                <button
                  key={foto.id}
                  type="button"
                  onClick={() => setLightboxIndex(index)}
                  aria-label={`Ampliar imagen: ${foto.titulo}`}
                  className="group w-[80vw] shrink-0 snap-start text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-caramel sm:w-[44vw] lg:w-[310px] xl:w-[340px]"
                >
                  <SereneImage
                    src={foto.src}
                    alt={foto.alt}
                    className={cropClass}
                    imgClassName="transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                  />

                  <div className="mt-4 border-t border-pine/16 pt-3">
                    <div className="flex items-baseline justify-between">
                      <span className="font-editorial text-2xl font-normal text-pine">
                        {foto.titulo}
                      </span>
                      <span className="text-sm text-caramel transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                        ↗
                      </span>
                    </div>
                    <span className="mt-0.5 block text-[9px] font-medium uppercase tracking-[0.18em] text-caramel">
                      {foto.categoria}
                    </span>
                    <p className="mt-2 text-[12.5px] leading-[1.7] text-pine/75">
                      {foto.descripcion}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Indicadores de paginación */}
          <div
            className="mt-6 flex items-center justify-center gap-2.5"
            aria-label="Paginación de galería"
          >
            {GALERIA_FOTOS.map((foto, idx) => (
              <button
                key={foto.id}
                type="button"
                onClick={() => scrollToSlide(idx)}
                aria-label={`Ir a foto ${idx + 1}: ${foto.titulo}`}
                aria-current={activeIndex === idx ? 'true' : undefined}
                className={`h-2 rounded-full transition-all duration-300 ${
                  activeIndex === idx
                    ? 'w-7 bg-pine'
                    : 'w-2 bg-pine/25 hover:bg-caramel'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Lightbox sereno animado */}
      <AnimatePresence>
        {activeFoto && (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={() => setLightboxIndex(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-pine-dark/85 p-4 backdrop-blur-[2px] sm:p-8"
          >
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.24, ease: SERENE_EASE }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label={activeFoto.titulo}
              className="w-full max-w-4xl border border-pine/20 bg-cream p-5 sm:p-7"
            >
              <div className="mb-4 flex items-center justify-between gap-4 border-b border-pine/14 pb-3">
                <div>
                  <span className="text-[9px] font-medium uppercase tracking-[0.18em] text-caramel">
                    {activeFoto.categoria}
                  </span>
                  <p className="font-editorial text-2xl text-pine">
                    {activeFoto.titulo}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex((prev) =>
                        prev === null ? 0 : (prev - 1 + total) % total
                      )
                    }
                    aria-label="Foto anterior"
                    className="inline-flex h-11 w-11 items-center justify-center border border-caramel text-pine transition-colors hover:bg-caramel hover:text-on-caramel"
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex((prev) =>
                        prev === null ? 0 : (prev + 1) % total
                      )
                    }
                    aria-label="Siguiente foto"
                    className="inline-flex h-11 w-11 items-center justify-center border border-caramel text-pine transition-colors hover:bg-caramel hover:text-on-caramel"
                  >
                    →
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(null)}
                    aria-label="Cerrar"
                    className="inline-flex h-11 w-11 items-center justify-center bg-pine text-cream transition-colors hover:bg-pine-dark"
                  >
                    ✕
                  </button>
                </div>
              </div>

              <div className="max-h-[68vh] overflow-hidden">
                <img
                  src={activeFoto.src}
                  alt={activeFoto.alt}
                  className="photo-serene max-h-[68vh] w-full object-contain"
                />
              </div>
              <p className="mt-4 text-[13px] text-pine/80">
                {activeFoto.descripcion}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
