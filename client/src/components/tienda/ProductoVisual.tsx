import type { Producto } from '../../lib/productos';
import { CategoriaIcon } from '../ui/Icons';

/** Foto del producto, o un ícono de línea de su categoría mientras no haya foto real. */
export function ProductoVisual({ producto, className = '' }: { producto: Producto; className?: string }) {
  if (producto.imagen) {
    return (
      <div className={`relative overflow-hidden bg-white ${className}`}>
        <img
          src={producto.imagen}
          alt={producto.nombre}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-contain p-2"
        />
      </div>
    );
  }
  return (
    <div className={`relative grid place-items-center overflow-hidden bg-oat text-pine ${className}`}>
      <CategoriaIcon categoria={producto.categoria} className="h-[42%] w-[42%] max-h-24 max-w-24" />
    </div>
  );
}
