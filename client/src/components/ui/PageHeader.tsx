import type { ReactNode } from 'react';
import { Reveal } from './Reveal';
import { eyebrow, titulo } from './estilos';

interface Props {
  rotulo: string;
  children: ReactNode;
  descripcion?: ReactNode;
}

/** Encabezado de las páginas interiores (tienda, turnos). */
export function PageHeader({ rotulo, children, descripcion }: Props) {
  return (
    <Reveal className="border-b border-pine/15 pb-10">
      <div className={eyebrow}>
        <span className="h-px w-6 bg-caramel" aria-hidden="true" />
        <span>{rotulo}</span>
      </div>
      <h1 className={`${titulo} mt-4 text-[clamp(2.6rem,4.6vw,4.2rem)]`}>{children}</h1>
      {descripcion && <p className="mt-4 max-w-[58ch] text-[14px] leading-[1.85] text-pine/80">{descripcion}</p>}
    </Reveal>
  );
}
