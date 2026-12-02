import { Link } from 'react-router-dom';
import { useConfig } from '../../lib/ConfigContext';
import { Reveal } from '../ui/Reveal';
import { btnPrimario, eyebrow, titulo } from '../ui/estilos';

/** Invitación a sacar turno online, con acceso directo a cada servicio. */
export function CtaTurnos() {
  const { config } = useConfig();

  return (
    <section id="turnos" className="trama-huellas trama-clara bg-pine px-5 py-20 text-cream sm:px-[5.6%] lg:py-24">
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
        <Reveal className="lg:col-span-6">
          <div className={`${eyebrow} !text-sage`}>
            <span className="h-px w-6 bg-caramel" aria-hidden="true" />
            <span>Turnos online</span>
          </div>
          <h2 className={`${titulo} mt-4 text-[clamp(2.3rem,3.8vw,3.4rem)] !text-cream`}>
            Reservá tu turno <em className="italic">en un minuto.</em>
          </h2>
          <p className="mt-5 max-w-[48ch] text-[14px] leading-[1.85] text-cream/80">
            Elegí el servicio, el día y el horario que te queden cómodos. Ya sea una consulta, un control de rutina o un estudio, te
            esperamos sin apuros en un ambiente tranquilo para tu perro o gato.
          </p>
          <Link to="/turnos" className={`${btnPrimario} mt-8 !bg-caramel !text-on-caramel hover:!bg-caramel-hover`}>
            Reservar turno →
          </Link>
        </Reveal>

        <Reveal delay={0.08} className="lg:col-span-6">
          <ul className="grid grid-cols-1 border-t border-cream/20 sm:grid-cols-2 sm:gap-x-8">
            {config.serviciosTurno.map((s) => (
              <li key={s.id} className="border-b border-cream/20">
                <Link
                  to={`/turnos?servicio=${s.id}`}
                  className="group flex min-h-[56px] items-center justify-between gap-3 py-3 text-[14px] text-cream transition-colors hover:text-caramel focus:outline-none focus-visible:ring-2 focus-visible:ring-caramel"
                >
                  <span>
                    {s.nombre}
                    <span className="ml-2 text-[11px] text-cream/55">{s.duracion}′</span>
                  </span>
                  <span aria-hidden="true" className="text-caramel transition-transform group-hover:translate-x-1">
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
