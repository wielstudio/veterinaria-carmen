import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { CartProvider } from './lib/cart';
import { ConfigProvider } from './lib/ConfigContext';
import { Home } from './pages/Home';
import { Promociones } from './pages/Promociones';
import { Tienda } from './pages/Tienda';
import { Turnos } from './pages/Turnos';

// El panel de administración se carga aparte: los clientes no lo descargan.
const Admin = lazy(() => import('./pages/Admin'));

export function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
      <ConfigProvider>
        <CartProvider>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="tienda" element={<Tienda />} />
              <Route path="promociones" element={<Promociones />} />
              <Route path="turnos" element={<Turnos />} />
            </Route>
            <Route
              path="admin"
              element={
                <Suspense fallback={<p className="p-10 text-sm text-pine/70">Cargando panel…</p>}>
                  <Admin />
                </Suspense>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </CartProvider>
      </ConfigProvider>
    </BrowserRouter>
  );
}

export default App;
