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
  const prefersReducedMotion = useReducedMotion();
  const [heroLoaded, setHeroLoaded] = useState(false);

  const whatsappUrl = buildWhatsappUrl(
    'Hola, quiero sacar un turno en Centro Veterinario del Carmen.'
  );

  return (
    <section id="inicio">
      {/* Primera imagen y primer texto (intactos) */}
      <div className="relative min-h-[560px] overflow-hidden bg-[#233c37] sm:min-h-[640px] lg:min-h-[700px]">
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
          className="absolute inset-0 bg-gradient-to-r from-[#233c37]/95 via-[#30504a]/80 to-[#30504a]/25"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#233c37]/65 via-transparent to-transparent"
          aria-hidden="true"
        />

        <div className="relative mx-auto flex min-h-[560px] max-w-[1440px] flex-col justify-between px-5 py-14 sm:min-h-[640px] sm:px-[5.6%] sm:py-20 lg:min-h-[700px] lg:py-24">
          <div className="max-w-[660px] pt-4 sm:pt-8">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: SERENE_EASE }}
              className="flex items-center gap-3 text-[9px] font-medium uppercase tracking-[0.2em] text-[#f2ede4]/80"
            >
              <span className="h-px w-6 bg-[#cf9c72]" aria-hidden="true" />
              <span>Un poco distinto. Mucho corazón.</span>
            </motion.div>

            <motion.h1
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.08, ease: SERENE_EASE }}
              className="font-editorial mt-6 text-[clamp(3.1rem,6.5vw,6.4rem)] font-normal leading-[0.98] tracking-[-0.03em] text-[#f2ede4]"
            >
              Donde cada mascota
              <br />
              se siente <em className="italic">en calma.</em>
            </motion.h1>

            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.16, ease: SERENE_EASE }}
              className="mt-6 max-w-[380px] text-[13.5px] font-normal leading-[1.85] text-[#f2ede4]/85"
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
                className="inline-flex min-h-[48px] items-center justify-center bg-[#f2ede4] px-7 py-3 text-[12px] font-medium text-[#30504a] transition-all duration-200 hover:bg-[#eae3d5] active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#cf9c72]"
              >
                Descubrí nuestra atención →
              </a>

              <a
                href={CLINICA.googleMapsReviewsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] items-center justify-center border border-[#cf9c72]/80 px-6 py-3 text-[12px] font-medium text-[#f2ede4] backdrop-blur-[2px] transition-all duration-200 hover:bg-[#cf9c72]/20 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#cf9c72]"
              >
                {CLINICA.reputacion.etiqueta}
              </a>
            </motion.div>
          </div>

          <div className="mt-12 flex flex-wrap items-end justify-between gap-4 border-t border-[#f2ede4]/15 pt-5">
            <div className="flex items-center gap-3 text-[9px] font-medium uppercase tracking-[0.18em] text-[#f2ede4]/75">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#cf9c72]/70 text-[11px] text-[#cf9c72]">
                ★
              </span>
              <span>
                Mascotas tranquilas · Familias acompañadas · Parque Chacabuco
              </span>
            </div>

            <a
              href="#bienvenida"
              className="text-[12px] font-normal text-[#f2ede4]/85 transition-colors hover:text-[#f2ede4]"
            >
              Sentite como en casa ↓
            </a>
          </div>
        </div>
      </div>

      {/* Franja sage de 3 pilares */}
      <div className="bg-[#b5cab4] px-5 py-5 sm:px-[5.6%]">
        <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-center gap-3 text-center sm:flex-row sm:gap-12">
          {TRUST_ITEMS.map((item, idx) => (
            <div key={item} className="flex items-center gap-12">
              <span className="text-[12px] font-normal tracking-[0.01em] text-[#30504a]">
                {item}
              </span>
              {idx < TRUST_ITEMS.length - 1 && (
                <span
                  className="hidden h-3 w-px bg-[#30504a]/25 sm:inline-block"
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
        className="relative overflow-hidden bg-[#f2ede4] px-5 py-20 sm:px-[5.6%] lg:py-28"
      >
        <BotanicalSprig className="pointer-events-none absolute right-[4%] top-8 h-52 w-52 text-[#30504a]/[0.05]" />

        <div className="relative mx-auto max-w-[1440px]">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end lg:gap-16">
            <Reveal className="lg:col-span-6">
              <div className="flex items-center gap-3 text-[9px] font-medium uppercase tracking-[0.2em] text-[#30504a]/70">
                <span className="h-px w-6 bg-[#cf9c72]" aria-hidden="true" />
                <span>Centro Veterinario del Carmen · {CLINICA.barrio}</span>
              </div>

              <h2 className="font-editorial mt-5 text-[clamp(2.4rem,3.9vw,3.8rem)] font-normal leading-[1.06] tracking-[-0.025em] text-[#30504a]">
                Para su bienestar.
                <br />Y tu <em className="italic">tranquilidad.</em>
              </h2>
            </Reveal>

            <Reveal delay={0.08} className="lg:col-span-6">
              <p className="text-[14px] leading-[1.9] text-[#30504a]/85">
                Sabemos que ir al veterinario puede generar nervios tanto en tu
                mascota como en vos. Por eso en {CLINICA.direccion} trabajamos
                con consultas sin apuros, escuchando cada detalle que observás en
                casa y explicando cada paso en un lenguaje claro y honesto.
              </p>
              <p className="mt-4 text-[14px] leading-[1.9] text-[#30504a]/85">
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
                className="border border-[rgba(48,80,74,0.14)] bg-[#eae3d5]/65 p-7 transition-colors duration-300 hover:border-[#cf9c72]"
              >
                <span className="font-editorial text-4xl font-normal text-[#30504a]">
                  {item.valor}
                </span>
                <p className="mt-3 text-[10px] font-medium uppercase tracking-[0.18em] text-[#cf9c72]">
                  {item.etiqueta}
                </p>
                <p className="mt-2.5 text-[13px] leading-[1.8] text-[#30504a]/80">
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
