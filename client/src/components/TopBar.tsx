import { useEffect, useState } from 'react';
import { CLINICA, telHref } from '../data/clinica';
import { useConfig } from '../lib/ConfigContext';
import { getEstadoApertura, resumenHorarios } from '../lib/tiempo';

const ABREV: [string, string][] = [
  ['Miércoles', 'Mié'],
  ['Domingos', 'Dom'],
  ['Sábados', 'Sáb'],
  ['Lunes', 'Lun'],
  ['Martes', 'Mar'],
  ['Jueves', 'Jue'],
  ['Viernes', 'Vie'],
  ['Domingo', 'Dom'],
  ['Sábado', 'Sáb'],
];

/** "Lun a Vie 9:00 a 12:00 · 16:00 a 19:30  |  Sáb 10:00 a 14:00" (los días cerrados no se listan). */
function horarioCorto(filas: ReturnType<typeof resumenHorarios>) {
  return filas
    .filter((f) => f.franjas[0] !== 'Cerrado')
    .map((f) => `${ABREV.reduce((t, [a, b]) => t.replace(a, b), f.dias)} ${f.franjas.join(' · ')}`)
    .join('  |  ');
}

/** Barra sobre el menú: dirección, teléfono, franja horaria y si estamos abiertos ahora. */
export function TopBar() {
  const { config } = useConfig();
  const [estado, setEstado] = useState(() => getEstadoApertura(config.horarios));

  useEffect(() => {
    const tick = () => setEstado(getEstadoApertura(config.horarios));
    tick();
    const id = window.setInterval(tick, 60_000);
    return () => window.clearInterval(id);
  }, [config.horarios]);

  const { contacto } = config;
  const item = 'inline-flex items-center gap-1.5 transition-colors hover:text-caramel focus:outline-none focus-visible:text-caramel';

  return (
    <div className="bg-pine-dark text-[13px] text-cream/90">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-x-6 gap-y-1 px-5 py-2 sm:px-[5.6%]">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
          <a href={CLINICA.googleMapsUrl} target="_blank" rel="noopener noreferrer" className={`${item} hidden md:inline-flex`}>
            <span aria-hidden="true">⌖</span>
            {contacto.direccion}
          </a>
          <a href={telHref(contacto.telefonoDisplay)} className={item}>
            <span aria-hidden="true">☎</span>
            {contacto.telefonoDisplay}
          </a>
          <span className="hidden items-center gap-1.5 lg:inline-flex" title="Horario en hora de Buenos Aires">
            <span aria-hidden="true">◷</span>
            {horarioCorto(resumenHorarios(config.horarios))}
          </span>
        </div>

        <span className="inline-flex items-center gap-2 font-medium uppercase tracking-[0.12em]" role="status">
          <span
            aria-hidden="true"
            className={`h-2 w-2 rounded-full ${estado.abierto ? 'bg-[#4ade80] shadow-[0_0_0_3px_rgba(74,222,128,0.25)]' : 'bg-caramel'}`}
          />
          <span>{estado.etiqueta}</span>
          <span className="hidden font-normal normal-case tracking-normal text-cream/70 sm:inline">· {estado.detalle}</span>
        </span>
      </div>
    </div>
  );
}
