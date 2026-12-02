import { Link } from 'react-router-dom';
import { CLINICA, buildWhatsappUrl, telHref } from '../data/clinica';
import { useConfig } from '../lib/ConfigContext';
import { resumenHorarios } from '../lib/tiempo';
import { NAV_LINKS } from './Header';
import { LogoCarmen } from './ui/LogoCarmen';

const rotulo = 'text-[9px] font-medium uppercase tracking-[0.2em] text-pine/70';

export function Footer() {
  const { config } = useConfig();
  const { contacto } = config;
  const redes = [
    { label: 'Instagram', href: contacto.instagramUrl },
    { label: 'Facebook', href: contacto.facebookUrl },
  ].filter((r) => r.href);

  return (
    <footer className="border-t border-pine/16 bg-cream px-5 pb-8 pt-14 sm:px-[5.6%]">
      <div className="mx-auto max-w-[1440px]">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <LogoCarmen className="h-[84px] text-pine" />
            <p className="mt-5 max-w-[34ch] text-[13px] leading-[1.8] text-pine/75">
              Un lugar más sereno para quienes más querés. Medicina veterinaria sin apuros en {CLINICA.barrio}.
            </p>
          </div>

          <nav aria-label="Navegación del pie" className="lg:col-span-2">
            <p className={rotulo}>Sitio</p>
            <ul className="mt-4 space-y-2.5 text-[13px] text-pine">
              {NAV_LINKS.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="transition-colors hover:text-caramel">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-3">
            <p className={rotulo}>Horarios</p>
            <ul className="mt-4 space-y-2.5 text-[13px] text-pine">
              {resumenHorarios(config.horarios).map((f) => (
                <li key={f.dias} className="flex flex-col">
                  <span className="font-medium">{f.dias}</span>
                  <span className="text-pine/75">{f.franjas.join(' · ')}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <p className={rotulo}>Contacto</p>
            <ul className="mt-4 space-y-2.5 text-[13px] text-pine">
              <li>{contacto.direccion}</li>
              <li>
                <a href={telHref(contacto.telefonoDisplay)} className="transition-colors hover:text-caramel">
                  Tel. {contacto.telefonoDisplay}
                </a>
              </li>
              <li>
                <a
                  href={buildWhatsappUrl('Hola, quiero hacer una consulta en Centro Veterinario del Carmen.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-caramel"
                >
                  WhatsApp ↗
                </a>
              </li>
              {contacto.email && (
                <li>
                  <a href={`mailto:${contacto.email}`} className="transition-colors hover:text-caramel">
                    {contacto.email}
                  </a>
                </li>
              )}
              {redes.map((r) => (
                <li key={r.label}>
                  <a href={r.href} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-caramel">
                    {r.label} ↗
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-pine/14 pt-6 text-[12px] text-pine/70 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {CLINICA.nombre}
          </p>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="font-medium text-pine transition-colors hover:text-caramel"
          >
            Volver arriba ↑
          </button>
        </div>
      </div>
    </footer>
  );
}
