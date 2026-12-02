import { asset } from '../../lib/asset';
/**
 * Logo de Del Carmen (SVG de un solo color, sin fondo). Se dibuja como máscara,
 * así toma el color del texto (`text-pine`, `text-cream`…) y cambia con la paleta.
 */
export function LogoCarmen({ className = '' }: { className?: string }) {
  const mask = `url('${asset('/logo-carmen.svg')}') center / contain no-repeat`;
  return (
    <span
      role="img"
      aria-label="Del Carmen — Clínica integral veterinaria"
      className={`inline-block aspect-[1812/876] bg-current ${className}`}
      style={{ mask, WebkitMask: mask }}
    />
  );
}
