import { motion, useReducedMotion } from 'framer-motion';
import { useCart } from '../../lib/cart';
import { formatARS, getCategoria, type Producto } from '../../lib/productos';
import { SERENE_EASE } from '../ui/Reveal';
import { PlusIcon } from '../ui/Icons';
import { btnPrimario } from '../ui/estilos';
import { ProductoVisual } from './ProductoVisual';
import { QtyStepper } from './QtyStepper';

const ESPECIE_LABEL = { perro: 'perros', gato: 'gatos', ambos: 'perros y gatos' } as const;

export function ProductoCard({ producto }: { producto: Producto }) {
  const { agregar, cambiarCantidad, cantidadDe, listo } = useCart();
  const reduced = useReducedMotion();
  const cantidad = cantidadDe(producto.id);

  return (
    <motion.article
      layout={!reduced}
      initial={reduced ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.4, ease: SERENE_EASE }}
      className="group flex flex-col overflow-hidden rounded-3xl border border-pine/10 bg-white shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:shadow-card-hover"
    >
      <div className="relative">
        <ProductoVisual producto={producto} className="aspect-square w-full" />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span className="rounded-full border border-pine/15 bg-cream px-2.5 py-1 text-[9.5px] font-medium uppercase tracking-[0.14em] text-pine">
            {getCategoria(producto.categoria).nombre}
          </span>
          {producto.destacado && (
            <span className="rounded-full bg-caramel px-2.5 py-1 text-[9.5px] font-medium uppercase tracking-[0.14em] text-on-caramel">
              Recomendado
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col border-t border-pine/15 p-5">
        <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-pine/65">{producto.marca}</p>
        <h3 className="font-editorial mt-1.5 text-[24px] font-normal leading-tight tracking-[-0.01em] text-pine">
          {producto.nombre}
        </h3>
        <p className="mt-1 text-[13px] font-medium text-pine">{producto.presentacion}</p>
        <p className="mt-2 text-[13px] leading-relaxed text-pine/75">{producto.descripcion}</p>
        <p className="mt-2 text-[11.5px] text-pine/60">Para {ESPECIE_LABEL[producto.especie]}</p>
        {producto.requiereReceta && (
          <p className="mt-2.5 inline-flex self-start border border-caramel px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-pine">
            Requiere receta veterinaria
          </p>
        )}

        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <p className="font-editorial text-[28px] font-normal leading-none text-pine">{formatARS(producto.precio)}</p>
          {listo && cantidad > 0 ? (
            <QtyStepper
              chico
              nombre={producto.nombre}
              cantidad={cantidad}
              onRestar={() => cambiarCantidad(producto.id, -1)}
              onSumar={() => cambiarCantidad(producto.id, 1)}
            />
          ) : (
            <button type="button" onClick={() => agregar(producto.id)} className={`${btnPrimario} min-h-[44px] px-5`}>
              <PlusIcon size={14} /> Agregar
            </button>
          )}
        </div>
      </div>
    </motion.article>
  );
}
