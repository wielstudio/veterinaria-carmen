import { MinusIcon, PlusIcon } from '../ui/Icons';

interface Props {
  cantidad: number;
  onRestar: () => void;
  onSumar: () => void;
  nombre: string;
  chico?: boolean;
}

export function QtyStepper({ cantidad, onRestar, onSumar, nombre, chico = false }: Props) {
  const btn = `grid place-items-center rounded-none transition-colors hover:bg-caramel/20 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-caramel ${
    chico ? 'h-9 w-9' : 'h-11 w-11'
  }`;
  return (
    <div className="inline-flex items-center overflow-hidden rounded-lg border border-pine bg-cream text-pine">
      <button type="button" onClick={onRestar} aria-label={`Quitar uno de ${nombre}`} className={btn}>
        <MinusIcon size={chico ? 14 : 16} />
      </button>
      <span className="min-w-[1.9rem] text-center text-sm font-medium tabular-nums" aria-live="polite">
        {cantidad}
      </span>
      <button type="button" onClick={onSumar} aria-label={`Agregar uno de ${nombre}`} className={btn}>
        <PlusIcon size={chico ? 14 : 16} />
      </button>
    </div>
  );
}
