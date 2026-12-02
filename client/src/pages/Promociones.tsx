import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PROMOS } from '../data/promos';
import { PromoCarousel } from '../components/PromoCarousel';
import { Reveal } from '../components/ui/Reveal';
import { PageHeader } from '../components/ui/PageHeader';
import { btnContorno, btnPrimario, contenedor } from '../components/ui/estilos';
import { Hueso } from '../components/ui/Decoracion';
import { buildWhatsappUrl } from '../data/clinica';

/** Landing de promociones: todas las ofertas vigentes con su condición y un botón directo. */
export function Promociones() {
  useEffect(() => {
    document.title = 'Promociones — Centro Veterinario del Carmen';
  }, []);

  const [principal, ...resto] = PROMOS;

  return (
    <main className="trama-huellas trama-grande bg-cream pb-24 pt-10">
      <div className={contenedor}>
        <PageHeader
          rotulo="Promociones"
          descripcion="Beneficios para cuidar a tu perro o gato sin que el bolsillo se resienta. Mostralas en la clínica o reservalas online."
        >
          Mimos que <em>se notan</em> en la cuenta.
        </PageHeader>

        <div className="-mx-5 mt-6 sm:-mx-[5.6%]"><PromoCarousel /></div>

        <Reveal className="mt-4">
          <article className="trama-huellas trama-clara relative overflow-hidden rounded-[2rem] bg-pine p-8 text-cream shadow-card sm:p-12 [--trama-opacidad:0.1]">
            <Hueso className="absolute -right-4 top-6 h-20 rotate-[18deg] text-caramel/90" />
            <span className="inline-flex rounded-full bg-caramel px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-on-caramel">Destacada · {principal.vigencia}</span>
            <p className="font-editorial mt-5 text-[clamp(3rem,8vw,6rem)] leading-none text-caramel">{principal.destacado}</p>
            <h2 className="font-editorial mt-3 text-[clamp(1.6rem,3vw,2.4rem)] text-cream">{principal.texto}</h2>
            <p className="mt-4 max-w-[52ch] text-[14.5px] leading-[1.8] text-cream/85">{principal.detalle}</p>
            <p className="mt-2 text-[12px] text-cream/65">{principal.condiciones}</p>
            <Link to={principal.to} className={`${btnPrimario} mt-8 !bg-caramel !text-on-caramel shadow-boton hover:!bg-caramel-hover`}>
              {principal.cta} →
            </Link>
          </article>
        </Reveal>

        <ul className="mt-8 grid gap-6 sm:grid-cols-2">
          {resto.map((p, n) => (
            <li key={p.id}>
              <Reveal delay={n * 0.06} className="h-full">
                <article className="group flex h-full flex-col rounded-3xl border border-pine/10 bg-white p-6 shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:shadow-card-hover">
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-oat px-3 py-1 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-pine">{p.tipo === 'tienda' ? 'Tienda' : 'Turnos'}</span>
                    <Hueso className="h-6 text-caramel transition-transform group-hover:rotate-12" />
                  </div>
                  <p className="font-editorial mt-5 text-[2rem] leading-none text-pine">{p.destacado}</p>
                  <h3 className="mt-2 text-[15px] font-semibold text-pine">{p.texto}</h3>
                  <p className="mt-3 flex-1 text-[13.5px] leading-[1.75] text-pine/80">{p.detalle}</p>
                  <p className="mt-4 text-[11.5px] text-pine/60">{p.condiciones} · {p.vigencia}</p>
                  <Link to={p.to} className={`${btnPrimario} mt-5 shadow-boton hover:shadow-boton-hover`}>
                    {p.cta} →
                  </Link>
                </article>
              </Reveal>
            </li>
          ))}
        </ul>

        <Reveal className="mt-12">
          <div className="flex flex-col items-start justify-between gap-5 rounded-3xl bg-oat p-8 shadow-card sm:flex-row sm:items-center">
            <div>
              <h2 className="font-editorial text-[1.7rem] text-pine">¿Dudas sobre una promo?</h2>
              <p className="mt-1 text-[14px] text-pine/80">Escribinos y te contamos cómo aplicarla.</p>
            </div>
            <a href={buildWhatsappUrl('Hola, quiero consultar por las promociones vigentes.')} target="_blank" rel="noopener noreferrer" className={`${btnContorno} shadow-boton`}>
              Consultar por WhatsApp ↗
            </a>
          </div>
        </Reveal>
      </div>
    </main>
  );
}

export default Promociones;
