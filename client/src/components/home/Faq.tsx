import { useId, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useConfig } from '../../lib/ConfigContext';
import { PlusIcon } from '../ui/Icons';
import { Reveal, SERENE_EASE } from '../ui/Reveal';
import { eyebrow, titulo } from '../ui/estilos';

function Item({ pregunta, respuesta }: { pregunta: string; respuesta: string }) {
  const [abierto, setAbierto] = useState(false);
  const reduced = useReducedMotion();
  const id = useId();

  return (
    <div className="border-b border-pine/15">
      <h3>
        <button
          type="button"
          aria-expanded={abierto}
          aria-controls={id}
          onClick={() => setAbierto((a) => !a)}
          className="flex w-full items-center justify-between gap-6 py-5 text-left font-editorial text-[22px] leading-snug text-pine transition-colors hover:text-caramel-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-caramel md:text-[26px]"
        >
          {pregunta}
          <span
            className={`grid h-9 w-9 shrink-0 place-items-center border border-caramel text-pine transition-transform duration-300 ${
              abierto ? 'rotate-45 bg-caramel text-on-caramel' : ''
            }`}
          >
            <PlusIcon size={15} />
          </span>
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {abierto && (
          <motion.div
            id={id}
            role="region"
            initial={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
            animate={reduced ? { opacity: 1 } : { height: 'auto', opacity: 1 }}
            exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: SERENE_EASE }}
            className="overflow-hidden"
          >
            <p className="max-w-[70ch] pb-6 text-[14px] leading-[1.85] text-pine/80">{respuesta}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Faq() {
  const { config } = useConfig();
  if (config.faqs.length === 0) return null;

  return (
    <section id="preguntas" className="trama-huellas trama-grande bg-oat px-5 py-20 sm:px-[5.6%] lg:py-28">
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
        <Reveal className="lg:col-span-4">
          <div className={eyebrow}>
            <span className="h-px w-6 bg-caramel" aria-hidden="true" />
            <span>Preguntas frecuentes</span>
          </div>
          <h2 className={`${titulo} mt-4 text-[clamp(2.3rem,3.6vw,3.3rem)]`}>
            Lo que nos <em className="italic">preguntan siempre.</em>
          </h2>
          <p className="mt-4 max-w-[36ch] text-[13.5px] leading-[1.85] text-pine/80">
            ¿No encontrás lo que buscás? Preguntale a nuestro asistente o escribinos por WhatsApp.
          </p>
        </Reveal>
        <Reveal delay={0.06} className="lg:col-span-8">
          <div className="border-t border-pine/15">
            {config.faqs.map((f) => (
              <Item key={f.pregunta} {...f} />
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
