import { useConfig } from '../lib/ConfigContext';
import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { CLINICA, buildWhatsappUrl } from '../data/clinica';
import { BotanicalSprig } from './Header';
import { Reveal, SERENE_EASE } from './ui/Reveal';

const TRUST_ITEMS = [
  'Atención que se siente cercana',
  'Medicina con criterio y suavidad',
  'Tranquilidad en cada visita',
];

const HIGHLIGHTS = [
  {
    valor: '4.9 ★',
    etiqueta: 'Calificación en Google Maps',
    detalle: 'Más de 380 reseñas reales de vecinos de Parque Chacabuco y CABA.',
  },
  {
    valor: '100%',
    etiqueta: 'Historia clínica unificada',
    detalle: 'Seguimiento continuo entre clínica médica, estudios y especialistas.',
  },
  {
    valor: 'Sin apuros',
    etiqueta: 'Manejo respetuoso',
    detalle: 'Consultas pensadas para reducir el estrés de perros y gatos.',
  },
];

export function Hero() {
  useConfig(); // re-renderiza si cambia el WhatsApp desde /admin
  const prefersReducedMotion = useReducedMotion();
  const [heroLoaded, setHeroLoaded] = useState(false);

  const whatsappUrl = buildWhatsappUrl(
    'Hola, quiero sacar un turno en Centro Veterinario del Carmen.'
  );

  return (
    <section id="inicio">
      {/* Primera imagen y primer texto (intactos) */}
      <div className="relative min-h-[460px] overflow-hidden bg-pine-dark sm:min-h-[480px] lg:min-h-[500px]">
        <img
          src={CLINICA.hero.imagen}
          alt={CLINICA.hero.imagenAlt}
          decoding="async"
          fetchPriority="high"
          onLoad={() => setHeroLoaded(true)}
          className={`photo-serene absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700 ${
            heroLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        />

        <div
          className="absolute inset-0 bg-gradient-to-r from-pine-dark/95 via-pine/80 to-pine/25"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-pine-dark/65 via-transparent to-transparent"
          aria-hidden="true"
        />

        <div className="relative mx-auto flex min-h-[460px] max-w-[1440px] flex-col justify-between px-5 py-10 sm:min-h-[480px] sm:px-[5.6%] sm:py-12 lg:min-h-[500px] lg:py-14">
          <div className="max-w-[660px] pt-4 sm:pt-8">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: SERENE_EASE }}
              className="flex items-center gap-3 text-[9px] font-medium uppercase tracking-[0.2em] text-cream/80"
            >
              <span className="h-px w-6 bg-caramel" aria-hidden="true" />
              <span>Un poco distinto. Mucho corazón.</span>
            </motion.div>

            <motion.h1
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.08, ease: SERENE_EASE }}
              className="font-editorial mt-6 text-[clamp(2.63rem,5.52vw,5.44rem)] font-normal leading-[0.98] tracking-[-0.03em] text-cream"
            >
              Donde cada mascota
              <br />
              se siente <em className="italic">en calma.</em>
            </motion.h1>

            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.16, ease: SERENE_EASE }}
              className="mt-6 max-w-[380px] text-[13.5px] font-normal leading-[1.85] text-cream/85"
            >
              Medicina veterinaria sin apuros en {CLINICA.direccion}, Parque
              Chacabuco. Cuidamos la salud de tu perro o gato con paciencia,
              criterio clínico y trato humano.
            </motion.p>

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.22, ease: SERENE_EASE }}
              className="mt-8 flex flex-wrap items-center gap-4"
            >
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] items-center justify-center bg-cream px-7 py-3 text-[12px] font-medium text-pine transition-all duration-200 hover:bg-oat active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-caramel"
              >
                Descubrí nuestra atención →
              </a>

              <a
                href={CLINICA.googleMapsReviewsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] items-center justify-center border border-caramel/80 px-6 py-3 text-[12px] font-medium text-cream backdrop-blur-[2px] transition-all duration-200 hover:bg-caramel/20 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-caramel"
              >
                {CLINICA.reputacion.etiqueta}
              </a>
            </motion.div>
          </div>

          <div className="mt-12 flex flex-wrap items-end justify-between gap-4 border-t border-cream/15 pt-5">
            <div className="flex items-center gap-3 text-[9px] font-medium uppercase tracking-[0.18em] text-cream/75">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-caramel/70 text-[11px] text-caramel">
                ★
              </span>
              <span>
                Mascotas tranquilas · Familias acompañadas · Parque Chacabuco
              </span>
            </div>

            <a
              href="#bienvenida"
              className="text-[12px] font-normal text-cream/85 transition-colors hover:text-cream"
            >
              Sentite como en casa ↓
            </a>
          </div>
        </div>
      </div>

      {/* Franja sage de 3 pilares */}
      <div className="bg-sage px-5 py-5 sm:px-[5.6%]">
        <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-center gap-3 text-center sm:flex-row sm:gap-12">
          {TRUST_ITEMS.map((item, idx) => (
            <div key={item} className="flex items-center gap-12">
              <span className="text-[12px] font-normal tracking-[0.01em] text-pine">
                {item}
              </span>
              {idx < TRUST_ITEMS.length - 1 && (
                <span
                  className="hidden h-3 w-px bg-pine/25 sm:inline-block"
                  aria-hidden="true"
                />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Bienvenida rediseñada con mayor profundidad editorial y métricas */}
      <div
        id="bienvenida"
        className="relative overflow-hidden bg-cream px-5 py-20 sm:px-[5.6%] lg:py-28"
      >
        <BotanicalSprig className="pointer-events-none absolute right-[4%] top-8 h-52 w-52 text-pine/[0.05]" />

        <div className="relative mx-auto max-w-[1440px]">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end lg:gap-16">
            <Reveal className="lg:col-span-6">
              <div className="flex items-center gap-3 text-[9px] font-medium uppercase tracking-[0.2em] text-pine/70">
                <span className="h-px w-6 bg-caramel" aria-hidden="true" />
                <span>Centro Veterinario del Carmen · {CLINICA.barrio}</span>
              </div>

              <h2 className="font-editorial mt-5 text-[clamp(2.04rem,3.31vw,3.23rem)] font-normal leading-[1.06] tracking-[-0.025em] text-pine">
                Para su bienestar.
                <br />Y tu <em className="italic">tranquilidad.</em>
              </h2>
            </Reveal>

            <Reveal delay={0.08} className="lg:col-span-6">
              <p className="text-[14px] leading-[1.9] text-pine/85">
                Sabemos que ir al veterinario puede generar nervios tanto en tu
                mascota como en vos. Por eso en {CLINICA.direccion} trabajamos
                con consultas sin apuros, escuchando cada detalle que observás en
                casa y explicando cada paso en un lenguaje claro y honesto.
              </p>
              <p className="mt-4 text-[14px] leading-[1.9] text-pine/85">
                Combinamos medicina clínica preventiva, interconsultas con
                especialistas, diagnóstico de precisión, cirugía segura y
                farmacia veterinaria en un espacio sereno pensado para perros y
                gatos.
              </p>
            </Reveal>
          </div>

          {/* 3 tarjetas modernas de respaldo editorial */}
          <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
            {HIGHLIGHTS.map((item, idx) => (
              <Reveal
                key={item.etiqueta}
                delay={idx * 0.08}
                className="border border-pine/14 bg-oat/65 p-7 transition-colors duration-300 hover:border-caramel"
              >
                <span className="font-editorial text-4xl font-normal text-pine">
                  {item.valor}
                </span>
                <p className="mt-3 text-[10px] font-medium uppercase tracking-[0.18em] text-caramel">
                  {item.etiqueta}
                </p>
                <p className="mt-2.5 text-[13px] leading-[1.8] text-pine/80">
                  {item.detalle}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
