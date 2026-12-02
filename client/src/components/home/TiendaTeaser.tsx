import { Link } from 'react-router-dom';
import { CLINICA } from '../../data/clinica';
import { useConfig } from '../../lib/ConfigContext';
import { CATEGORIAS } from '../../lib/productos';
import { ProductoCard } from '../tienda/ProductoCard';
import { Reveal } from '../ui/Reveal';
import { btnContorno, eyebrow, titulo } from '../ui/estilos';

/** Adelanto de la tienda en la home: categorías + productos recomendados. */
export function TiendaTeaser() {
  const { config } = useConfig();
  const destacados = config.productos.filter((p) => p.destacado).slice(0, 4);

  return (
    <section id="tienda" className="trama-huellas bg-cream px-5 py-20 sm:px-[5.6%] lg:py-28">
      <div className="mx-auto max-w-[1440px]">
        <Reveal className="flex flex-col justify-between gap-6 border-b border-pine/15 pb-10 lg:flex-row lg:items-end">
          <div>
            <div className={eyebrow}>
              <span className="h-px w-6 bg-caramel" aria-hidden="true" />
              <span>Farmacia y tienda</span>
            </div>
            <h2 className={`${titulo} mt-4 text-[clamp(2.4rem,3.8vw,3.6rem)]`}>
              Todo para su día a día, <em className="italic">elegido por veterinarios.</em>
            </h2>
            <p className="mt-4 max-w-[54ch] text-[13.5px] leading-[1.85] text-pine/80">
              Alimentos, farmacia, accesorios e higiene. Armá tu carrito y retiralo en {CLINICA.direccion} o pedí envío.
            </p>
          </div>
          <Link to="/tienda" className={btnContorno}>
            Ver toda la tienda →
          </Link>
        </Reveal>

        <Reveal delay={0.05}>
          <div className="mt-8 grid grid-cols-2 border border-pine/15 md:grid-cols-4">
            {CATEGORIAS.map((c) => (
              <Link
                key={c.id}
                to={`/tienda?categoria=${c.id}`}
                className="group flex min-h-[84px] items-center justify-between border-pine/15 px-5 font-editorial text-[24px] text-pine transition-colors hover:bg-oat max-md:odd:border-r max-md:[&:nth-child(-n+2)]:border-b md:border-r md:last:border-r-0"
              >
                {c.nombre}
                <span aria-hidden="true" className="text-sm text-caramel transition-transform group-hover:translate-x-1">
                  →
                </span>
              </Link>
            ))}
          </div>
        </Reveal>

        {destacados.length > 0 && (
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {destacados.map((p) => (
              <ProductoCard key={p.id} producto={p} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
