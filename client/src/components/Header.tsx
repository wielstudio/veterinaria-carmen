import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CLINICA, buildWhatsappUrl } from '../data/clinica';
import { obtenerEstadoApertura } from '../utils/horarios';
import { SERENE_EASE } from './ui/Reveal';

const NAV_LINKS = [
  { label: 'Servicios', href: '#servicios' },
  { label: 'Nuestro enfoque', href: '#enfoque' },
  { label: 'Espacios', href: '#galeria' },
  { label: 'Visitanos', href: '#ubicacion' },
];

export function BotanicalSprig({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M18 32C18 22 18 12 24 5"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M18 24C13 22 10 17 11 12C15 13 18 18 18 24Z"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path
        d="M19 17C24 16 28 12 28 7C23 7 19 11 19 17Z"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Header() {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [estado, setEstado] = useState(() => obtenerEstadoApertura());
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setEstado(obtenerEstadoApertura());
    }, 60_000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuAbierto(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const whatsappUrl = buildWhatsappUrl(
    'Hola, quiero sacar un turno en Centro Veterinario del Carmen.'
  );

  return (
    <>
      <header
        className={`sticky top-0 z-40 border-b transition-all duration-300 ${
          scrolled
            ? 'border-[rgba(48,80,74,0.16)] bg-[#f2ede4]/88 shadow-[0_8px_28px_rgba(35,60,55,0.06)] backdrop-blur-md'
            : 'border-[rgba(48,80,74,0.12)] bg-[#f2ede4]'
        }`}
      >
        <div
          className={`mx-auto flex max-w-[1440px] items-center justify-between gap-6 px-5 transition-[height] duration-300 sm:px-[5.6%] ${
            scrolled ? 'h-[74px] sm:h-[82px]' : 'h-[88px] sm:h-[104px]'
          }`}
        >
          {/* Izquierda: ícono botánico + wordmark serif/sans */}
          <a
            href="#inicio"
            className="flex items-center gap-3 text-[#30504a] transition-opacity hover:opacity-80 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#cf9c72]"
          >
            <BotanicalSprig className="h-7 w-7 text-[#30504a]" />
            <span className="flex flex-col leading-none">
              <span className="font-editorial text-[22px] font-normal tracking-[-0.02em] text-[#30504a] sm:text-[25px]">
                del carmen
              </span>
              <span className="mt-1 text-[8px] font-medium uppercase tracking-[0.22em] text-[#30504a]/75">
                Centro Veterinario
              </span>
            </span>
          </a>

          {/* Centro: 4 links limpios en sentence case */}
          <nav
            aria-label="Navegación principal"
            className="hidden items-center gap-9 lg:flex"
          >
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="relative py-1 text-[12.5px] font-normal text-[#30504a]/85 transition-colors after:absolute after:bottom-0 after:left-0 after:h-px after:w-0 after:bg-[#cf9c72] after:transition-all after:duration-300 hover:text-[#30504a] hover:after:w-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#cf9c72]"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Derecha: estado + botón rectangular delineado en caramelo (#cf9c72) */}
          <div className="flex items-center gap-5">
            <span
              className="hidden items-center gap-2 text-[10px] font-medium uppercase tracking-[0.14em] text-[#30504a]/75 xl:inline-flex"
              title="Horario en hora de Buenos Aires"
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  estado.abierto ? 'bg-[#30504a]' : 'bg-[#cf9c72]'
                }`}
                aria-hidden="true"
              />
              {estado.abierto ? 'Abierto ahora' : 'Cerrado ahora'}
            </span>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden min-h-[43px] items-center justify-center border border-[#cf9c72] bg-transparent px-6 py-2.5 text-[12px] font-medium text-[#30504a] transition-all duration-200 hover:bg-[#cf9c72] hover:text-[#f2ede4] active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#cf9c72] sm:inline-flex"
            >
              Sacar turno ↗
            </a>

            {/* Menú mobile */}
            <button
              type="button"
              onClick={() => setMenuAbierto(true)}
              aria-label="Abrir menú"
              aria-expanded={menuAbierto}
              className="inline-flex h-11 w-11 items-center justify-center border border-[#cf9c72] text-[#30504a] transition-colors hover:bg-[#cf9c72]/15 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#cf9c72] lg:hidden"
            >
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <path
                  d="M2.5 5.5H15.5M2.5 9H15.5M2.5 12.5H15.5"
                  stroke="currentColor"
                  strokeWidth="1.3"
                />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Drawer mobile animado en #f2ede4 */}
      <AnimatePresence>
        {menuAbierto && (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setMenuAbierto(false)}
            className="fixed inset-0 z-50 bg-[#233c37]/45 backdrop-blur-[2px] lg:hidden"
          >
            <motion.aside
              initial={prefersReducedMotion ? false : { x: '100%' }}
              animate={{ x: 0 }}
              exit={prefersReducedMotion ? undefined : { x: '100%' }}
              transition={{ duration: 0.28, ease: SERENE_EASE }}
              onClick={(e) => e.stopPropagation()}
              aria-label="Menú móvil"
              className="ml-auto flex h-full w-[min(86vw,340px)] flex-col justify-between border-l border-[rgba(48,80,74,0.16)] bg-[#f2ede4] p-6"
            >
              <div>
                <div className="flex items-center justify-between border-b border-[rgba(48,80,74,0.14)] pb-4">
                  <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#30504a]/70">
                    Menú
                  </span>
                  <button
                    type="button"
                    onClick={() => setMenuAbierto(false)}
                    aria-label="Cerrar menú"
                    className="inline-flex h-11 w-11 items-center justify-center border border-[#cf9c72] text-[#30504a] transition-colors hover:bg-[#cf9c72] hover:text-[#f2ede4]"
                  >
                    ✕
                  </button>
                </div>

                <div className="mt-5 flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.14em] text-[#30504a]">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      estado.abierto ? 'bg-[#30504a]' : 'bg-[#cf9c72]'
                    }`}
                  />
                  <span>
                    {estado.etiqueta} · {estado.detalle}
                  </span>
                </div>

                <nav className="mt-6 flex flex-col divide-y divide-[rgba(48,80,74,0.14)] border-y border-[rgba(48,80,74,0.14)]">
                  {NAV_LINKS.map((item) => (
                    <a
                      key={item.href}
                      href={item.href}
                      onClick={() => setMenuAbierto(false)}
                      className="font-editorial flex min-h-[54px] items-center justify-between text-2xl text-[#30504a] transition-colors hover:text-[#cf9c72]"
                    >
                      <span>{item.label}</span>
                      <span className="text-sm text-[#cf9c72]">→</span>
                    </a>
                  ))}
                </nav>
              </div>

              <div className="space-y-3 border-t border-[rgba(48,80,74,0.14)] pt-5">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[48px] w-full items-center justify-center bg-[#30504a] px-5 py-3 text-[12px] font-medium text-[#f2ede4] transition-colors hover:bg-[#233c37]"
                >
                  Sacar turno por WhatsApp ↗
                </a>
                <a
                  href={CLINICA.telefonoHref}
                  className="flex min-h-[44px] w-full items-center justify-center border border-[#cf9c72] px-5 py-2.5 text-xs font-medium text-[#30504a] transition-colors hover:bg-[#cf9c72]/15"
                >
                  Tel. {CLINICA.telefonoDisplay}
                </a>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
