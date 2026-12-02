import { useEffect } from 'react';
import { Catalogo } from '../components/tienda/Catalogo';
import { PageHeader } from '../components/ui/PageHeader';
import { CLINICA } from '../data/clinica';

export function Tienda() {
  useEffect(() => {
    document.title = 'Tienda y farmacia — Centro Veterinario del Carmen';
  }, []);

  return (
    <section className="trama-huellas trama-grande px-5 pb-24 pt-12 sm:px-[5.6%] md:pt-16">
      <div className="mx-auto max-w-[1440px]">
        <PageHeader
          rotulo="Farmacia y tienda"
          descripcion={`Armá tu pedido, retiralo en ${CLINICA.direccion} o pedí envío a domicilio. Te confirmamos stock por WhatsApp antes de cobrarte.`}
        >
          Todo para tu mascota, <em className="italic">elegido por veterinarios.</em>
        </PageHeader>
        <div className="mt-10">
          <Catalogo />
        </div>
      </div>
    </section>
  );
}
