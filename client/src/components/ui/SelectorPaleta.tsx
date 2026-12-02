import { PALETAS, setPaleta, usePaleta } from '../../lib/paleta';

/** Botones "Paleta 1 / Paleta 2": cambian los colores de todo el sitio y recuerdan la elección. */
export function SelectorPaleta({ className = '' }: { className?: string }) {
  const activa = usePaleta();

  return (
    <div role="group" aria-label="Paleta de colores del sitio" className={`inline-flex overflow-hidden rounded-full border border-pine/25 ${className}`}>
      {PALETAS.map((p) => {
        const on = p.id === activa;
        return (
          <button
            key={p.id}
            type="button"
            aria-pressed={on}
            title={`${p.nombre} · ${p.detalle}`}
            onClick={() => setPaleta(p.id)}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-full px-4 text-[13px] font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-caramel ${
              on ? 'bg-pine text-cream' : 'text-pine hover:bg-caramel/15'
            }`}
          >
            <span aria-hidden="true" className="flex">
              {p.muestra.map((c) => (
                <span key={c} className="-ml-1 h-3 w-3 rounded-full border border-pine/30 first:ml-0" style={{ background: c }} />
              ))}
            </span>
            {p.nombre}
          </button>
        );
      })}
    </div>
  );
}
