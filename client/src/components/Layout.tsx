import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Footer } from './Footer';
import { Header } from './Header';
import { PromoPopup } from './PromoPopup';
import { PromoBar } from './PromoBar';
import { TopBar } from './TopBar';
import { CartDrawer } from './tienda/CartDrawer';
import { FloatingActions } from './flotantes/FloatingActions';

/** Al navegar: va al ancla (#seccion) si la hay; si no, vuelve arriba. */
function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0 });
      return;
    }
    const id = decodeURIComponent(hash.slice(1));
    // La sección puede tardar un instante en montarse al cambiar de página.
    let intentos = 0;
    const buscar = () => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      else if (intentos++ < 20) timer = window.setTimeout(buscar, 50);
    };
    let timer = window.setTimeout(buscar, 30);
    return () => window.clearTimeout(timer);
  }, [pathname, hash]);

  return null;
}

export function Layout() {
  return (
    <div className="min-h-screen bg-cream text-pine">
      <ScrollManager />
      <TopBar />
      <Header />
      <PromoBar />
      <PromoPopup />
      <main>
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
      <FloatingActions />
    </div>
  );
}
