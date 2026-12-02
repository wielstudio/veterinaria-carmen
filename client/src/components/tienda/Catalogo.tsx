import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { useConfig } from '../../lib/ConfigContext';
import { CATEGORIAS, ESPECIES, sinAcentos, type CategoriaId, type Especie } from '../../lib/productos';
import { campo, chip, chipActivo, chipInactivo } from '../ui/estilos';
import { ProductoCard } from './ProductoCard';

type OrdenPrecio = 'destacados' | 'menor' | 'mayor';

export function Catalogo() {
  const { config } = useConfig();
  const productosTodos = config.productos;
  const [params, setParams] = useSearchParams();
  const catParam = params.get('categoria');
  const categoria: CategoriaId | 'todas' = CATEGORIAS.some((c) => c.id === catParam) ? (catParam as CategoriaId) : 'todas';
  const [especie, setEspecie] = useState<Especie | 'todas'>('todas');
  const [orden, setOrden] = useState<OrdenPrecio>('destacados');
  const [busqueda, setBusqueda] = useState('');

  const elegirCategoria = (c: CategoriaId | 'todas') =>
    setParams(c === 'todas' ? {} : { categoria: c }, { replace: true });

  const productos = useMemo(() => {
    const q = sinAcentos(busqueda.trim());
    const filtrados = productosTodos.filter((p) => {
      if (categoria !== 'todas' && p.categoria !== categoria) return false;
      if (especie !== 'todas' && p.especie !== especie && p.especie !== 'ambos') return false;
      if (!q) return true;
      return sinAcentos(`${p.nombre} ${p.marca} ${p.presentacion} ${p.descripcion}`).includes(q);
    });
    if (orden === 'menor') return [...filtrados].sort((a, b) => a.precio - b.precio);
    if (orden === 'mayor') return [...filtrados].sort((a, b) => b.precio - a.precio);
    // "Destacados" primero, conservando el orden del catálogo
    return [...filtrados].sort((a, b) => Number(!!b.destacado) - Number(!!a.destacado));
  }, [productosTodos, categoria, especie, orden, busqueda]);

  const conteo = (id: CategoriaId | 'todas') =>
    id === 'todas' ? productosTodos.length : productosTodos.filter((p) => p.categoria === id).length;

  const opciones: { id: CategoriaId | 'todas'; nombre: string }[] = [{ id: 'todas', nombre: 'Todos los productos' }, ...CATEGORIAS];

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-10">
      <aside aria-label="Categorías de la tienda" className="lg:sticky lg:top-[130px] lg:col-span-3">
        <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-pine/70">Categorías</p>
        <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:gap-0 lg:overflow-visible lg:border-y lg:border-pine/15 lg:pb-0" role="group" aria-label="Categoría">
          {opciones.map((c) => {
            const activo = categoria === c.id;
            return (
              <button
                key={c.id}
                type="button"
                aria-pressed={activo}
                onClick={() => elegirCategoria(c.id)}
                className={`flex min-h-[44px] shrink-0 items-center justify-between gap-4 border px-4 text-[13px] font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-caramel lg:border-0 lg:border-b lg:border-pine/15 lg:px-3 lg:last:border-b-0 ${
                  activo ? 'border-pine bg-pine text-cream' : 'border-pine/25 text-pine hover:bg-caramel/15'
                }`}
              >
                <span>{c.nombre}</span>
                <span className={`text-[11px] ${activo ? 'text-cream/70' : 'text-pine/55'}`}>{conteo(c.id)}</span>
              </button>
            );
          })}
        </div>
      </aside>

      <div className="lg:col-span-9">
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="flex gap-2" role="group" aria-label="Especie">
            {ESPECIES.map((e) => (
              <button
                key={e.id}
                type="button"
                aria-pressed={especie === e.id}
                onClick={() => setEspecie(e.id)}
                className={`${chip} ${especie === e.id ? chipActivo : chipInactivo}`}
              >
                {e.nombre}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <select
              value={orden}
              onChange={(e) => setOrden(e.target.value as OrdenPrecio)}
              aria-label="Ordenar"
              className={`${campo} min-h-[44px] py-2 sm:w-auto`}
            >
              <option value="destacados">Orden: destacados</option>
              <option value="menor">Precio: menor a mayor</option>
              <option value="mayor">Precio: mayor a menor</option>
            </select>
            <input
              type="search"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar producto o marca"
              aria-label="Buscar producto o marca"
              className={`${campo} min-h-[44px] py-2 sm:w-60`}
            />
          </div>
        </div>

        <p className="mt-5 text-[12px] text-pine/65" aria-live="polite">
          {productos.length} {productos.length === 1 ? 'producto' : 'productos'}
        </p>

        {productos.length === 0 ? (
          <div className="mt-5 border border-pine/15 bg-oat p-10 text-center">
            <p className="font-editorial text-3xl text-pine">No encontramos ese producto</p>
            <p className="mt-2 text-[13.5px] text-pine/75">
              Probá con otra búsqueda o consultanos por WhatsApp: si no lo tenemos, lo conseguimos.
            </p>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            <AnimatePresence mode="popLayout" initial={false}>
              {productos.map((p) => (
                <ProductoCard key={p.id} producto={p} />
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
