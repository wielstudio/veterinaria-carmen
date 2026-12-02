import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { telHref } from '../data/clinica';
import { useConfig } from '../lib/ConfigContext';
import { CartButton } from './tienda/CartButton';
import { LogoCarmen } from './ui/LogoCarmen';
import { SelectorPaleta } from './ui/SelectorPaleta';
import { SERENE_EASE } from './ui/Reveal';

export const NAV_LINKS = [
  { label: 'Servicios', to: '/#servicios' },
  { label: 'Espacios', to: '/#galeria' },
  { label: 'Tienda', to: '/tienda' },
  { label: 'Turnos', to: '/turnos' },
  { label: 'Promos', to: '/promociones' },
  { label: 'Visitanos', to: '/#ubicacion' },
];

const claseNav =
  'relative py-1 text-[15.5px] font-semibold text-pine transition-colors after:absolute after:bottom-0 after:left-0 after:h-px after:w-0 after:bg-caramel after:transition-all after:duration-300 hover:text-pine hover:after:w-full focus:outline-none focus-visible:ring-2 focus-visible:ring-caramel';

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
  const { config } = useConfig();
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuAbierto(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <>
      <header
        className={`sticky top-0 z-40 border-b transition-all duration-300 ${
          scrolled
            ? 'border-pine/16 bg-nav/90 shadow-[0_8px_28px_rgba(42,22,112,0.12)] backdrop-blur-md'
            : 'border-pine/12 bg-nav'
        }`}
      >
        <div
          className={`mx-auto flex max-w-[1440px] items-center justify-between gap-6 px-5 transition-[height] duration-300 sm:px-[5.6%] ${
            scrolled ? 'h-[74px] sm:h-[82px]' : 'h-[88px] sm:h-[104px]'
          }`}
        >
          {/* Izquierda: logo de Del Carmen */}
          <Link
            to="/"
            onClick={() => window.scrollTo({ top: 0 })}
            className="flex items-center gap-3 text-pine transition-opacity hover:opacity-80 focus:outline-none focus-visible:ring-2 focus-visible:ring-caramel"
          >
            <LogoCarmen
              className={`text-pine transition-[height] duration-300 ${scrolled ? 'h-[50px] sm:h-[58px]' : 'h-[58px] sm:h-[74px]'}`}
            />
          </Link>

          {/* Centro: links limpios en sentence case */}
          <nav
            aria-label="Navegación principal"
            className="hidden items-center gap-9 lg:flex"
          >
            {NAV_LINKS.map((item) => (
              <NavLink key={item.to} to={item.to} end className={claseNav}>
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Derecha: estado + botón rectangular delineado en caramelo (#cf9c72) */}
          <div className="flex items-center gap-5">
            <SelectorPaleta className="hidden xl:inline-flex" />

            <CartButton />

            <Link
              to="/turnos"
              className="hidden min-h-[46px] items-center justify-center rounded-full border-2 border-caramel bg-transparent px-6 py-2.5 text-[14px] font-semibold text-pine transition-all duration-200 hover:bg-caramel hover:text-on-caramel active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-caramel sm:inline-flex"
            >
              Sacar turno →
            </Link>

            {/* Menú mobile */}
            <button
              type="button"
              onClick={() => setMenuAbierto(true)}
              aria-label="Abrir menú"
              aria-expanded={menuAbierto}
              className="inline-flex h-11 w-11 items-center justify-center border border-caramel text-pine transition-colors hover:bg-caramel/15 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-caramel lg:hidden"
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
            className="fixed inset-0 z-50 bg-pine-dark/45 backdrop-blur-[2px] lg:hidden"
          >
            <motion.aside
              initial={prefersReducedMotion ? false : { x: '100%' }}
              animate={{ x: 0 }}
              exit={prefersReducedMotion ? undefined : { x: '100%' }}
              transition={{ duration: 0.28, ease: SERENE_EASE }}
              onClick={(e) => e.stopPropagation()}
              aria-label="Menú móvil"
              className="ml-auto flex h-full w-[min(86vw,340px)] flex-col justify-between border-l border-pine/16 bg-nav p-6"
            >
              <div>
                <div className="flex items-center justify-between border-b border-pine/14 pb-4">
                  <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-pine/70">
                    Menú
                  </span>
                  <button
                    type="button"
                    onClick={() => setMenuAbierto(false)}
                    aria-label="Cerrar menú"
                    className="inline-flex h-11 w-11 items-center justify-center border border-caramel text-pine transition-colors hover:bg-caramel hover:text-on-caramel"
                  >
                    ✕
                  </button>
                </div>

                <div className="mt-5">
                  <p className="mb-2 text-[10px] font-medium uppercase tracking-[0.14em] text-pine/70">Paleta de colores</p>
                  <SelectorPaleta />
                </div>

                <nav className="mt-6 flex flex-col divide-y divide-pine/14 border-y border-pine/14">
                  {NAV_LINKS.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setMenuAbierto(false)}
                      className="font-editorial flex min-h-[54px] items-center justify-between text-2xl text-pine transition-colors hover:text-caramel"
                    >
                      <span>{item.label}</span>
                      <span className="text-sm text-caramel">→</span>
                    </Link>
                  ))}
                </nav>
              </div>

              <div className="space-y-3 border-t border-pine/14 pt-5">
                <Link
                  to="/turnos"
                  onClick={() => setMenuAbierto(false)}
                  className="flex min-h-[48px] w-full items-center justify-center bg-pine px-5 py-3 text-[12px] font-medium text-cream transition-colors hover:bg-pine-dark"
                >
                  Sacar turno online →
                </Link>
                <a
                  href={telHref(config.contacto.telefonoDisplay)}
                  className="flex min-h-[44px] w-full items-center justify-center border border-caramel px-5 py-2.5 text-xs font-medium text-pine transition-colors hover:bg-caramel/15"
                >
                  Tel. {config.contacto.telefonoDisplay}
                </a>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
