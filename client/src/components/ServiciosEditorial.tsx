import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { SERVICIOS, buildWhatsappUrl } from '../data/clinica';
import { BotanicalSprig } from './Header';
import { Reveal, SERENE_EASE } from './ui/Reveal';
import { SereneImage } from './ui/SereneImage';

const PILARES = [
  {
    numero: '01',
    titulo: 'A su ritmo.',
    descripcion:
      'Nos tomamos el tiempo necesario para que tu perro o gato baje la ansiedad antes de empezar cada revisión, respetando su lenguaje corporal.',
  },
  {
    numero: '02',
    titulo: 'Siempre al tanto.',
    descripcion:
      'Explicamos cada estudio, diagnóstico y tratamiento sin tecnicismos innecesarios, acompañando la evolución de cerca después de cada visita.',
  },
  {
    numero: '03',
    titulo: 'Caras conocidas.',
    descripcion:
      'Un equipo estable en Parque Chacabuco que conoce la historia clínica, el carácter y las rutinas de tu mascota desde el primer día.',
  },
];

export function ServiciosEditorial() {
  const [activoId, setActivoId] = useState<string>(SERVICIOS[0].id);
  const prefersReducedMotion = useReducedMotion();

  const servicioActivo =
    SERVICIOS.find((s) => s.id === activoId) ?? SERVICIOS[0];

  return (
    <>
      {/* Rediseño moderno interactivo de Servicios */}
      <section
        id="servicios"
        className="bg-[#eae3d5] px-5 py-20 sm:px-[5.6%] lg:py-28"
      >
        <div className="mx-auto max-w-[1440px]">
          <Reveal className="flex flex-col justify-between gap-6 border-b border-[rgba(48,80,74,0.16)] pb-10 lg:flex-row lg:items-end">
            <div>
              <div className="flex items-center gap-3 text-[9px] font-medium uppercase tracking-[0.2em] text-[#30504a]/70">
                <span className="h-px w-6 bg-[#cf9c72]" aria-hidden="true" />
                <span>Áreas de atención integral</span>
              </div>
              <h2 className="font-editorial mt-4 text-[clamp(2.4rem,3.8vw,3.6rem)] font-normal leading-[1.06] tracking-[-0.025em] text-[#30504a]">
                Todo lo que necesitan.
                <br />
                <em className="italic">En un mismo lugar.</em>
              </h2>
            </div>

            <p className="max-w-[440px] text-[13.5px] leading-[1.85] text-[#30504a]/80">
              Seleccioná cada especialidad para conocer qué incluye la consulta,
              cómo preparamos el ambiente y coordinar tu turno directo por
              WhatsApp.
            </p>
          </Reveal>

          {/* Selector moderno 12 columnas: lista izquierda + tarjeta protagonista derecha */}
          <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch lg:gap-12">
            {/* Lista interactiva de 6 áreas */}
            <div className="flex flex-col justify-between divide-y divide-[rgba(48,80,74,0.14)] border-y border-[rgba(48,80,74,0.14)] lg:col-span-5">
              {SERVICIOS.map((servicio) => {
                const isActive = servicio.id === servicioActivo.id;
                return (
                  <button
                    key={servicio.id}
                    type="button"
                    onClick={() => setActivoId(servicio.id)}
                    aria-pressed={isActive}
                    className={`group flex w-full items-center justify-between gap-4 px-3 py-5 text-left transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#cf9c72] sm:px-5 ${
                      isActive
                        ? 'bg-[#30504a] text-[#f2ede4]'
                        : 'bg-transparent text-[#30504a] hover:bg-[#f2ede4]/60'
                    }`}
                  >
                    <div className="flex items-baseline gap-4 sm:gap-6">
                      <span
                        className={`text-[10px] font-medium tracking-[0.18em] ${
                          isActive ? 'text-[#cf9c72]' : 'text-[#30504a]/60'
                        }`}
                      >
                        {servicio.numero}
                      </span>
                      <div>
                        <span className="font-editorial block text-2xl font-normal sm:text-[28px]">
                          {servicio.titulo}
                        </span>
                        <span
                          className={`mt-0.5 block text-[11px] ${
                            isActive
                              ? 'text-[#f2ede4]/75'
                              : 'text-[#30504a]/65'
                          }`}
                        >
                          {servicio.etiqueta}
                        </span>
                      </div>
                    </div>

                    <span
                      aria-hidden="true"
                      className={`text-sm transition-transform duration-300 ${
                        isActive
                          ? 'translate-x-0.5 text-[#cf9c72]'
                          : 'text-[#30504a]/45 group-hover:translate-x-0.5'
                      }`}
                    >
                      →
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Tarjeta protagonista en verde pino (#30504a) */}
            <div className="lg:col-span-7">
              <AnimatePresence mode="wait">
                <motion.article
                  key={servicioActivo.id}
                  initial={
                    prefersReducedMotion ? false : { opacity: 0, y: 10 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  exit={
                    prefersReducedMotion ? undefined : { opacity: 0, y: -8 }
                  }
                  transition={{ duration: 0.3, ease: SERENE_EASE }}
                  className="grid h-full grid-cols-1 items-center gap-8 bg-[#30504a] p-6 text-[#f2ede4] sm:p-10 md:grid-cols-12"
                >
                  <div className="md:col-span-5">
                    <SereneImage
                      src={servicioActivo.imagen}
                      alt={servicioActivo.imagenAlt}
                      className="arch-top"
                      aspectClassName="aspect-[4/5]"
                    />
                  </div>

                  <div className="flex flex-col justify-between md:col-span-7">
                    <div>
                      <div className="flex items-center gap-3 text-[9px] font-medium uppercase tracking-[0.2em] text-[#cf9c72]">
                        <span className="h-px w-5 bg-[#cf9c72]" aria-hidden="true" />
                        <span>
                          {servicioActivo.numero} · {servicioActivo.etiqueta}
                        </span>
                      </div>

                      <h3 className="font-editorial mt-4 text-[clamp(2rem,3vw,2.9rem)] font-normal leading-[1.06] text-[#f2ede4]">
                        {servicioActivo.titulo}
                      </h3>
                      <p className="mt-1.5 text-[12px] font-medium text-[#b5cab4]">
                        {servicioActivo.subtitulo}
                      </p>

                      <p className="mt-5 text-[13.5px] leading-[1.85] text-[#f2ede4]/85">
                        {servicioActivo.descripcion}
                      </p>
                      <p className="mt-3 text-[13px] leading-[1.8] text-[#f2ede4]/70">
                        {servicioActivo.detalleExtendido}
                      </p>

                      <ul className="mt-5 space-y-2 border-t border-[#f2ede4]/15 pt-4">
                        {servicioActivo.incluye.map((punto) => (
                          <li
                            key={punto}
                            className="flex items-start gap-2.5 text-[12.5px] text-[#f2ede4]/85"
                          >
                            <span
                              aria-hidden="true"
                              className="mt-0.5 text-[#cf9c72]"
                            >
                              ✓
                            </span>
                            <span>{punto}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-7 flex flex-wrap items-center gap-4">
                      <a
                        href={buildWhatsappUrl(servicioActivo.consultaWhatsapp)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[46px] items-center justify-center bg-[#cf9c72] px-6 py-3 text-[12px] font-medium text-[#f2ede4] transition-all duration-200 hover:bg-[#bd885c] active:scale-[0.98]"
                      >
                        Consultar por {servicioActivo.titulo} ↗
                      </a>
                    </div>
                  </div>
                </motion.article>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* Sección Nuestro Enfoque en salvia suave (#b5cab4) */}
      <section
        id="enfoque"
        className="bg-[#b5cab4] px-5 py-20 sm:px-[5.6%] lg:py-24"
      >
        <div className="mx-auto max-w-[1440px]">
          <Reveal className="mx-auto max-w-2xl text-center">
            <BotanicalSprig className="mx-auto h-9 w-9 text-[#30504a]/80" />
            <p className="mt-4 text-[9px] font-medium uppercase tracking-[0.2em] text-[#30504a]/75">
              Nuestro enfoque clínico
            </p>
            <h2 className="font-editorial mt-3 text-[clamp(2.4rem,3.7vw,3.55rem)] font-normal leading-[1.09] tracking-[-0.025em] text-[#30504a]">
              Un respiro. <em className="italic">Un poco más de paz.</em>
            </h2>
            <p className="mx-auto mt-4 max-w-[460px] text-[13.5px] leading-[1.85] text-[#30504a]/85">
              Cada consulta está pensada para cuidar la salud física sin
              descuidar el bienestar emocional de quien entra por la puerta.
            </p>
          </Reveal>

          <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-3">
            {PILARES.map((pilar, idx) => (
              <Reveal
                key={pilar.numero}
                delay={idx * 0.08}
                className="border-t border-[rgba(48,80,74,0.22)] bg-[#f2ede4]/45 p-7"
              >
                <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#30504a]/70">
                  {pilar.numero}
                </span>
                <h3 className="font-editorial mt-3 text-3xl font-normal text-[#30504a]">
                  {pilar.titulo}
                </h3>
                <p className="mt-3 text-[13.5px] leading-[1.85] text-[#30504a]/85">
                  {pilar.descripcion}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
