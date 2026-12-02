import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Hueso, Huella } from './ui/Decoracion';
import { buildWhatsappUrl } from '../data/clinica';
import { asset } from '../lib/asset';

interface Slide {
  id: string;
  fondo: string;
  tinte: string;
  contenido: ReactNode;
  foto?: { src: string; alt: string; forma: 'circulo' | 'polaroid' };
}

const Chip = ({ children, rot = 0 }: { children: ReactNode; rot?: number }) => (
  <span
    style={{ transform: `rotate(${rot}deg)` }}
    className="inline-flex rounded-xl bg-[#ffd84d] px-3.5 py-1.5 text-[12px] font-extrabold uppercase tracking-wide text-[#3b2a8f] shadow-boton"
  >
    {children}
  </span>
);

const btn =
  'inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#ffd84d] px-6 text-[13px] font-extrabold text-[#2b1f6e] shadow-boton transition-all hover:-translate-y-0.5 hover:shadow-boton-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-white';

/**
 * [PLACEHOLDER_PROMOS] Textos tomados de las gráficas de promociones cargadas por la clínica.
 * Las vigencias de las gráficas originales ya pasaron: actualizar antes de publicar.
 */
export const SLIDES: Slide[] = [
  {
    id: 'vacunas-15',
    fondo: asset('/images/servicio-vacunas.jpg'),
    tinte: 'from-pine/95 via-pine/80 to-pine/30',
    foto: { src: asset('/promos/perro-gato.jpg'), alt: 'Perro y gatito listos para vacunarse', forma: 'circulo' },
    contenido: (
      <>
        <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-[#ffd84d]">Del 17 al 30 de junio</p>
        <h2 className="font-editorial mt-2 text-[clamp(2.4rem,5.6vw,4.6rem)] leading-[0.95] text-white">
          <span className="text-[#ffd84d]">15% OFF</span> en vacunas
        </h2>
        <div className="mt-4 flex flex-wrap gap-2.5">
          <Chip rot={-2}>Séxtuple + antirrábica</Chip>
          <Chip rot={2}>Triple felina + antirrábica</Chip>
        </div>
        <p className="mt-3 max-w-[48ch] text-[12.5px] leading-relaxed text-white/90">
          Válido para caninos y felinos adultos que se den ambas vacunas juntas, abonando en efectivo, transferencia o tarjeta de débito.
        </p>
        <Link to="/turnos?servicio=vacunacion" className={`${btn} mt-5`}>
          Reservar turno →
        </Link>
      </>
    ),
  },
  {
    id: 'peluqueria',
    fondo: asset('/images/galeria-recepcion.jpg'),
    tinte: 'from-[#0f4aa8]/95 via-[#1558c0]/88 to-[#1558c0]/45',
    foto: { src: asset('/promos/antes-despues.jpg'), alt: 'Perro antes y después de la peluquería', forma: 'polaroid' },
    contenido: (
      <>
        <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-[#ffd84d]">Mirá los trabajos de la semana</p>
        <h2 className="font-editorial mt-2 text-[clamp(2.4rem,5.6vw,4.6rem)] leading-[0.95] text-white">
          Peluquería <span className="text-[#ffd84d]">canina</span>
        </h2>
        <p className="mt-4 max-w-[44ch] text-[14px] leading-relaxed text-white/90">
          Baño, corte y mucho mimo: tu perro vuelve prolijo, perfumado y feliz.
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <a
            href={buildWhatsappUrl('Hola, quiero sacar turno para peluquería canina.')}
            target="_blank"
            rel="noopener noreferrer"
            className={btn}
          >
            Turnos por WhatsApp ↗
          </a>
          <span className="text-[13px] font-semibold text-white">o llamá al 15 3083 5443</span>
        </div>
      </>
    ),
  },
  {
    id: 'vacunas-perros-gatos',
    fondo: asset('/images/galeria-gato.jpg'),
    tinte: 'from-[#0c3a8a]/95 via-[#1654b8]/88 to-[#1654b8]/40',
    contenido: (
      <>
        <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-[#ffd84d]">Del 5 al 15 de marzo</p>
        <h2 className="font-editorial mt-2 text-[clamp(2.2rem,5.2vw,4.2rem)] leading-[0.95] text-white">
          Vacunas para <span className="text-[#ffd84d]">caninos y felinos</span> al 15% de dto.
        </h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl bg-white/15 p-4 backdrop-blur-sm">
            <p className="text-[11px] font-extrabold uppercase tracking-widest text-[#ffd84d]">Perros</p>
            <p className="mt-1.5 text-[13px] leading-snug text-white">Quíntuple · Séxtuple · Antirrábica</p>
          </div>
          <div className="rounded-2xl bg-white/15 p-4 backdrop-blur-sm">
            <p className="text-[11px] font-extrabold uppercase tracking-widest text-[#ffd84d]">Gatos</p>
            <p className="mt-1.5 text-[13px] leading-snug text-white">Triple felina · Antirrábica</p>
          </div>
        </div>
        <Link to="/turnos?servicio=vacunacion" className={`${btn} mt-5`}>
          Reservar turno →
        </Link>
      </>
    ),
  },
];

function Huellas() {
  const huellas = [
    { x: '4%', y: '10%', h: 56, r: -20 },
    { x: '13%', y: '70%', h: 38, r: 15 },
    { x: '47%', y: '6%', h: 32, r: 25 },
    { x: '57%', y: '78%', h: 62, r: -12 },
    { x: '91%', y: '8%', h: 42, r: 18 },
    { x: '79%', y: '55%', h: 30, r: -30 },
  ];
  const huesos = [
    { x: '30%', y: '84%', h: 36, r: -18 },
    { x: '70%', y: '10%', h: 32, r: 22 },
    { x: '88%', y: '80%', h: 40, r: -26 },
  ];
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {huellas.map((p, i) => (
        <Huella key={i} className="absolute text-white/20" style={{ left: p.x, top: p.y, height: p.h, rotate: `${p.r}deg` }} />
      ))}
      {huesos.map((p, i) => (
        <Hueso key={i} className="absolute text-[#ffd84d]/40" style={{ left: p.x, top: p.y, height: p.h, rotate: `${p.r}deg` }} />
      ))}
    </div>
  );
}

/** Carrusel de promociones con foto de fondo, textos superpuestos y decoración de huellas y huesos. */
export function PromoCarousel() {
  const [i, setI] = useState(0);
  const [pausa, setPausa] = useState(false);
  const reduced = useReducedMotion();
  const ir = useCallback((n: number) => setI((n + SLIDES.length) % SLIDES.length), []);

  useEffect(() => {
    if (pausa || reduced) return;
    const id = window.setInterval(() => setI((x) => (x + 1) % SLIDES.length), 7000);
    return () => window.clearInterval(id);
  }, [pausa, reduced]);

  const s = SLIDES[i];

  return (
    <section
      aria-roledescription="carrusel"
      aria-label="Promociones destacadas"
      onMouseEnter={() => setPausa(true)}
      onMouseLeave={() => setPausa(false)}
      onFocus={() => setPausa(true)}
      onBlur={() => setPausa(false)}
      className="bg-oat px-3 py-4 sm:px-[5.6%] sm:py-6"
    >
      <div className="relative mx-auto max-w-[1440px] overflow-hidden rounded-[2rem] bg-pine shadow-card">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={s.id}
            initial={reduced ? false : { opacity: 0, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduced ? undefined : { opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="relative min-h-[460px] sm:min-h-[400px]"
          >
            <img src={s.fondo} alt="" className="absolute inset-0 h-full w-full object-cover" />
            <div className={`absolute inset-0 bg-gradient-to-r ${s.tinte}`} />
            <Huellas />
            <div className="relative grid items-center gap-6 px-6 py-10 sm:px-14 sm:py-12 lg:grid-cols-[1.25fr_0.75fr]">
              <div>{s.contenido}</div>
              {s.foto && (
                <div className="hidden justify-self-center lg:block">
                  {s.foto.forma === 'circulo' ? (
                    <img src={s.foto.src} alt={s.foto.alt} className="h-72 w-72 rounded-full border-[6px] border-[#ffd84d] object-cover shadow-card-hover" />
                  ) : (
                    <img src={s.foto.src} alt={s.foto.alt} className="w-80 rotate-3 rounded-2xl border-[8px] border-white object-cover shadow-card-hover" />
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </AnimatePresence>

        <button type="button" onClick={() => ir(i - 1)} aria-label="Promoción anterior" className="absolute left-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-pine shadow-boton transition-transform hover:scale-105">
          ‹
        </button>
        <button type="button" onClick={() => ir(i + 1)} aria-label="Promoción siguiente" className="absolute right-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-pine shadow-boton transition-transform hover:scale-105">
          ›
        </button>

        <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
          {SLIDES.map((x, n) => (
            <button
              key={x.id}
              type="button"
              onClick={() => setI(n)}
              aria-label={`Ir a la promoción ${n + 1}`}
              aria-current={n === i}
              className={`h-2.5 rounded-full transition-all ${n === i ? 'w-8 bg-[#ffd84d]' : 'w-2.5 bg-white/60'}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
