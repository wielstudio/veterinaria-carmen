import { useState, type FormEvent } from 'react';
import { CLINICA, buildWhatsappUrl } from '../data/clinica';
import { BotanicalSprig } from './Header';
import { Reveal } from './ui/Reveal';

export function UbicacionContacto() {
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
        className="relative overflow-hidden bg-[#b5cab4] px-5 py-20 sm:px-[5.6%] lg:py-28"
      >
        <BotanicalSprig className="pointer-events-none absolute right-[4%] top-12 h-48 w-48 text-[#30504a]/[0.06]" />

        <div className="relative mx-auto max-w-[1440px]">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
            {/* Izquierda: Titular editorial + horarios + mini-form */}
            <Reveal className="space-y-9 lg:col-span-6">
              <div>
                <div className="flex items-center gap-3 text-[9px] font-medium uppercase tracking-[0.2em] text-[#30504a]/75">
                  <span className="h-px w-6 bg-[#30504a]/40" aria-hidden="true" />
                  <span>Visitanos en {CLINICA.barrio}</span>
                </div>
                <h2 className="font-editorial mt-4 text-[clamp(2.4rem,3.8vw,3.6rem)] font-normal leading-[1.06] tracking-[-0.025em] text-[#30504a]">
                  Vení como estás.
                  <br />
                  <em className="italic">Traé a quien más querés.</em>
                </h2>
                <p className="mt-4 max-w-[380px] text-[13.5px] leading-[1.85] text-[#30504a]/80">
                  Te esperamos en {CLINICA.direccion} ({CLINICA.codigoPostal})
                  para consultas clínicas, controles y vacunación.
                </p>
              </div>

              {/* Horarios limpios */}
              <div>
                <p className="mb-3 text-[9px] font-medium uppercase tracking-[0.2em] text-[#30504a]/70">
                  Horarios de atención
                </p>
                <table className="w-full max-w-md border-collapse text-left text-[13px]">
                  <tbody className="divide-y divide-[rgba(48,80,74,0.16)]">
                    {CLINICA.horariosTabla.map((fila) => (
                      <tr key={fila.dias}>
                        <th
                          scope="row"
                          className="py-3 font-medium text-[#30504a]"
                        >
                          {fila.dias}
                        </th>
                        <td className="py-3 text-right text-[#30504a]/80">
                          {fila.franjas.join('  ·  ')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mini-form de 3 líneas */}
              <form onSubmit={handleSubmit} className="max-w-md pt-1">
                <p className="text-[9px] font-medium uppercase tracking-[0.2em] text-[#30504a]/70">
                  Consulta rápida por WhatsApp
                </p>

                <div className="mt-4 space-y-4">
                  <label className="block">
                    <span className="block text-[11px] text-[#30504a]/75">
                      Tu nombre
                    </span>
                    <input
                      type="text"
                      value={nombre}
                      onChange={(e) => setNombre(e.target.value)}
                      placeholder="Ej: Laura"
                      className="mt-1 min-h-[42px] w-full border-b border-[rgba(48,80,74,0.28)] bg-transparent py-1.5 text-[15px] text-[#30504a] transition-colors placeholder:text-[#30504a]/45 focus:border-[#30504a] focus:outline-none"
                    />
                  </label>

                  <label className="block">
                    <span className="block text-[11px] text-[#30504a]/75">
                      Mascota
                    </span>
                    <input
                      type="text"
                      value={mascota}
                      onChange={(e) => setMascota(e.target.value)}
                      placeholder="Ej: Simón, gato"
                      className="mt-1 min-h-[42px] w-full border-b border-[rgba(48,80,74,0.28)] bg-transparent py-1.5 text-[15px] text-[#30504a] transition-colors placeholder:text-[#30504a]/45 focus:border-[#30504a] focus:outline-none"
                    />
                  </label>

                  <label className="block">
                    <span className="block text-[11px] text-[#30504a]/75">
                      Motivo de la consulta
                    </span>
                    <input
                      type="text"
                      value={consulta}
                      onChange={(e) => setConsulta(e.target.value)}
                      placeholder="Contanos brevemente qué necesitás"
                      className="mt-1 min-h-[42px] w-full border-b border-[rgba(48,80,74,0.28)] bg-transparent py-1.5 text-[15px] text-[#30504a] transition-colors placeholder:text-[#30504a]/45 focus:border-[#30504a] focus:outline-none"
                    />
                  </label>
                </div>

                <div className="mt-7 flex flex-wrap items-center gap-4">
                  <button
                    type="submit"
                    className="inline-flex min-h-[46px] items-center justify-center border border-[#30504a] bg-transparent px-7 py-3 text-[12px] font-medium text-[#30504a] transition-all duration-200 hover:bg-[#30504a] hover:text-[#f2ede4] active:scale-[0.98]"
                  >
                    Coordinar primera visita ↗
                  </button>
                  {feedback && (
                    <span
                      role="status"
                      className="text-[12px] font-medium text-[#30504a]"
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
              <div className="grid grid-cols-1 gap-6 border-b border-[rgba(48,80,74,0.18)] pb-6 sm:grid-cols-2">
                <div>
                  <p className="text-[9px] font-medium uppercase tracking-[0.2em] text-[#30504a]/70">
                    Un saludo directo
                  </p>
                  <a
                    href={CLINICA.telefonoHref}
                    className="mt-2 inline-flex min-h-[40px] items-center text-[15px] font-medium text-[#30504a] underline decoration-[#30504a]/35 underline-offset-4 hover:decoration-[#30504a]"
                  >
                    Tel. {CLINICA.telefonoDisplay} ↗
                  </a>
                </div>

                <div>
                  <p className="text-[9px] font-medium uppercase tracking-[0.2em] text-[#30504a]/70">
                    Dirección
                  </p>
                  <p className="mt-2 text-[14px] font-medium text-[#30504a]">
                    {CLINICA.direccion}, {CLINICA.barrio}
                  </p>
                </div>
              </div>

              <div className="min-h-[380px] flex-1 overflow-hidden border border-[rgba(48,80,74,0.18)]">
                <iframe
                  title="Mapa de Centro Veterinario del Carmen en Emilio Mitre 1334"
                  src={mapEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="map-studio-bw h-full min-h-[380px] w-full border-0"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-[11px] text-[#30504a]/70">
                  {CLINICA.coordenadas.lat}, {CLINICA.coordenadas.lng}
                </span>

                <a
                  href={CLINICA.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center border-b border-[#30504a] pb-0.5 text-[12px] font-medium text-[#30504a] transition-opacity hover:opacity-75"
                >
                  Abrir en Google Maps ↗
                </a>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Banda de Urgencias / Atención Prioritaria en verde pino (#30504a) */}
      <section className="bg-[#30504a] px-5 py-14 text-[#f2ede4] sm:px-[5.6%] sm:py-16">
        <Reveal className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
          <div className="flex items-start gap-5">
            <span
              className="mt-1 inline-flex h-10 w-10 shrink-0 items-center justify-center border border-[#cf9c72]/60 text-lg text-[#cf9c72]"
              aria-hidden="true"
            >
              +
            </span>
            <div>
              <p className="text-[9px] font-medium uppercase tracking-[0.2em] text-[#cf9c72]">
                Cuando no puede esperar
              </p>
              <h3 className="font-editorial mt-2 text-[clamp(1.75rem,2.6vw,2.2rem)] font-normal leading-[1.15] tracking-[-0.015em] text-[#f2ede4]">
                Una mano firme. Cuando más lo necesitás.
              </h3>
              <p className="mt-2 max-w-lg text-[13px] leading-[1.8] text-[#f2ede4]/75">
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
            className="inline-flex min-h-[46px] shrink-0 items-center justify-center bg-[#cf9c72] px-7 py-3 text-[12px] font-medium text-[#f2ede4] transition-all duration-200 hover:bg-[#bd885c] active:scale-[0.98]"
          >
            Consultar atención prioritaria ↗
          </a>
        </Reveal>
      </section>
    </>
  );
}
