import { useEffect } from 'react';
import { Agenda } from '../components/turnos/Agenda';
import { PageHeader } from '../components/ui/PageHeader';
import { buildWhatsappUrl, telHref } from '../data/clinica';
import { useConfig } from '../lib/ConfigContext';

export function Turnos() {
  const { config } = useConfig();

  useEffect(() => {
    document.title = 'Sacar turno — Centro Veterinario del Carmen';
  }, []);

  return (
    <section className="trama-huellas trama-grande px-5 pb-24 pt-12 sm:px-[5.6%] md:pt-16">
      <div className="mx-auto max-w-[1440px]">
        <PageHeader
          rotulo="Turnos online"
          descripcion={
            <>
              Elegí el servicio, el día y el horario que te queden cómodos. ¿Preferís hablar con alguien? Escribinos por{' '}
              <a
                href={buildWhatsappUrl('Hola, quiero sacar un turno.')}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-pine underline decoration-caramel underline-offset-4"
              >
                WhatsApp
              </a>{' '}
              o llamanos al{' '}
              <a href={telHref(config.contacto.telefonoDisplay)} className="font-medium text-pine underline decoration-caramel underline-offset-4">
                {config.contacto.telefonoDisplay}
              </a>
              .
            </>
          }
        >
          Reservá tu turno <em className="italic">en un minuto.</em>
        </PageHeader>
        <div className="mt-10">
          <Agenda />
        </div>
      </div>
    </section>
  );
}
