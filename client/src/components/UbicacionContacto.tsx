import { useState, type FormEvent } from 'react';
import { CLINICA, buildWhatsappUrl, telHref } from '../data/clinica';
import { useConfig } from '../lib/ConfigContext';
import { resumenHorarios } from '../lib/tiempo';
import { BotanicalSprig } from './Header';
import { Reveal } from './ui/Reveal';

export function UbicacionContacto() {
  const { config } = useConfig();
  const [nombre, setNombre] = useState('');
  const [mascota, setMascota] = useState('');
  const [consulta, setConsulta] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const partes = [
      'Hola, escribo desde la web de Centro Veterinario del Carmen.',
      nombre.trim() ? `Soy ${nombre.trim()}.` : '',
      mascota.trim() ? `Mi mascota: ${mascota.trim()}.` : '',
      consulta.trim() ? `Consulta: ${consulta.trim()}` : '',
    ].filter(Boolean);

    setFeedback('Abriendo WhatsApp con tu consulta...');
    window.open(buildWhatsappUrl(partes.join(' ')), '_blank', 'noopener,noreferrer');
    window.setTimeout(() => setFeedback(null), 4000);
  };

  const mapEmbedUrl = `https://maps.google.com/maps?q=${CLINICA.coordenadas.lat},${CLINICA.coordenadas.lng}&z=16&output=embed`;
  const urgentWhatsappUrl = buildWhatsappUrl(
    'Hola, necesito hacer una consulta urgente para mi mascota.'
  );

  return (
    <>
      {/* Sección Visitanos en sage suave (#b5cab4) */}
      <section
        id="ubicacion"
        className="trama-huellas relative overflow-hidden bg-sage px-5 py-20 sm:px-[5.6%] lg:py-28"
      >
        <BotanicalSprig className="pointer-events-none absolute right-[4%] top-12 h-48 w-48 text-pine/[0.06]" />

        <div className="relative mx-auto max-w-[1440px]">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
            {/* Izquierda: Titular editorial + horarios + mini-form */}
            <Reveal className="space-y-9 lg:col-span-6">
              <div>
                <div className="flex items-center gap-3 text-[9px] font-medium uppercase tracking-[0.2em] text-pine/75">
                  <span className="h-px w-6 bg-pine/40" aria-hidden="true" />
                  <span>Visitanos en {CLINICA.barrio}</span>
                </div>
                <h2 className="font-editorial mt-4 text-[clamp(2.04rem,3.23vw,3.06rem)] font-normal leading-[1.06] tracking-[-0.025em] text-pine">
                  Vení como estás.
                  <br />
                  <em className="italic">Traé a quien más querés.</em>
                </h2>
                <p className="mt-4 max-w-[380px] text-[13.5px] leading-[1.85] text-pine/80">
                  Te esperamos en {CLINICA.direccion} ({CLINICA.codigoPostal})
                  para consultas clínicas, controles y vacunación.
                </p>
              </div>

              {/* Horarios limpios */}
              <div>
                <p className="mb-3 text-[9px] font-medium uppercase tracking-[0.2em] text-pine/70">
                  Horarios de atención
                </p>
                <table className="w-full max-w-md border-collapse text-left text-[13px]">
                  <tbody className="divide-y divide-pine/16">
                    {resumenHorarios(config.horarios).map((fila) => (
                      <tr key={fila.dias}>
                        <th
                          scope="row"
                          className="py-3 font-medium text-pine"
                        >
                          {fila.dias}
                        </th>
                        <td className="py-3 text-right text-pine/80">
                          {fila.franjas.join('  ·  ')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mini-form de 3 líneas */}
              <form onSubmit={handleSubmit} className="max-w-md pt-1">
                <p className="text-[9px] font-medium uppercase tracking-[0.2em] text-pine/70">
                  Consulta rápida por WhatsApp
                </p>

                <div className="mt-4 space-y-4">
                  <label className="block">
                    <span className="block text-[11px] text-pine/75">
                      Tu nombre
                    </span>
                    <input
                      type="text"
                      value={nombre}
                      onChange={(e) => setNombre(e.target.value)}
                      placeholder="Ej: Laura"
                      className="mt-1 min-h-[42px] w-full border-b border-pine/28 bg-transparent py-1.5 text-[15px] text-pine transition-colors placeholder:text-pine/45 focus:border-pine focus:outline-none"
                    />
                  </label>

                  <label className="block">
                    <span className="block text-[11px] text-pine/75">
                      Mascota
                    </span>
                    <input
                      type="text"
                      value={mascota}
                      onChange={(e) => setMascota(e.target.value)}
                      placeholder="Ej: Simón, gato"
                      className="mt-1 min-h-[42px] w-full border-b border-pine/28 bg-transparent py-1.5 text-[15px] text-pine transition-colors placeholder:text-pine/45 focus:border-pine focus:outline-none"
                    />
                  </label>

                  <label className="block">
                    <span className="block text-[11px] text-pine/75">
                      Motivo de la consulta
                    </span>
                    <input
                      type="text"
                      value={consulta}
                      onChange={(e) => setConsulta(e.target.value)}
                      placeholder="Contanos brevemente qué necesitás"
                      className="mt-1 min-h-[42px] w-full border-b border-pine/28 bg-transparent py-1.5 text-[15px] text-pine transition-colors placeholder:text-pine/45 focus:border-pine focus:outline-none"
                    />
                  </label>
                </div>

                <div className="mt-7 flex flex-wrap items-center gap-4">
                  <button
                    type="submit"
                    className="inline-flex min-h-[46px] items-center justify-center border border-pine bg-transparent px-7 py-3 text-[12px] font-medium text-pine transition-all duration-200 hover:bg-pine hover:text-cream active:scale-[0.98]"
                  >
                    Coordinar primera visita ↗
                  </button>
                  {feedback && (
                    <span
                      role="status"
                      className="text-[12px] font-medium text-pine"
                    >
                      {feedback}
                    </span>
                  )}
                </div>
              </form>
            </Reveal>

            {/* Derecha: Teléfono directo + mapa sereno */}
            <Reveal
              delay={0.08}
              className="flex flex-col justify-between gap-8 lg:col-span-6"
            >
              <div className="grid grid-cols-1 gap-6 border-b border-pine/18 pb-6 sm:grid-cols-2">
                <div>
                  <p className="text-[9px] font-medium uppercase tracking-[0.2em] text-pine/70">
                    Un saludo directo
                  </p>
                  <a
                    href={telHref(config.contacto.telefonoDisplay)}
                    className="mt-2 inline-flex min-h-[40px] items-center text-[15px] font-medium text-pine underline decoration-pine/35 underline-offset-4 hover:decoration-pine"
                  >
                    Tel. {config.contacto.telefonoDisplay} ↗
                  </a>
                </div>

                <div>
                  <p className="text-[9px] font-medium uppercase tracking-[0.2em] text-pine/70">
                    Dirección
                  </p>
                  <p className="mt-2 text-[14px] font-medium text-pine">
                    {CLINICA.direccion}, {CLINICA.barrio}
                  </p>
                </div>
              </div>

              <div className="min-h-[380px] flex-1 overflow-hidden border border-pine/18">
                <iframe
                  title="Mapa de Centro Veterinario del Carmen en Emilio Mitre 1334"
                  src={mapEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="map-studio-bw h-full min-h-[380px] w-full border-0"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-[11px] text-pine/70">
                  {CLINICA.coordenadas.lat}, {CLINICA.coordenadas.lng}
                </span>

                <a
                  href={CLINICA.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center border-b border-pine pb-0.5 text-[12px] font-medium text-pine transition-opacity hover:opacity-75"
                >
                  Abrir en Google Maps ↗
                </a>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Banda de Urgencias / Atención Prioritaria en verde pino (#30504a) */}
      <section className="trama-huellas trama-clara bg-pine px-5 py-14 text-cream sm:px-[5.6%] sm:py-16">
        <Reveal className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
          <div className="flex items-start gap-5">
            <span
              className="mt-1 inline-flex h-10 w-10 shrink-0 items-center justify-center border border-caramel/60 text-lg text-caramel"
              aria-hidden="true"
            >
              +
            </span>
            <div>
              <p className="text-[9px] font-medium uppercase tracking-[0.2em] text-caramel">
                Cuando no puede esperar
              </p>
              <h3 className="font-editorial mt-2 text-[clamp(1.49rem,2.21vw,1.87rem)] font-normal leading-[1.15] tracking-[-0.015em] text-cream">
                Una mano firme. Cuando más lo necesitás.
              </h3>
              <p className="mt-2 max-w-lg text-[13px] leading-[1.8] text-cream/75">
                Si tu mascota necesita atención prioritaria dentro de nuestros
                horarios, escribinos directo por WhatsApp o llamanos para
                recibirte sin demoras.
              </p>
            </div>
          </div>

          <a
            href={urgentWhatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[46px] shrink-0 items-center justify-center bg-caramel px-7 py-3 text-[12px] font-medium text-on-caramel transition-all duration-200 hover:bg-caramel-hover active:scale-[0.98]"
          >
            Consultar atención prioritaria ↗
          </a>
        </Reveal>
      </section>
    </>
  );
}
