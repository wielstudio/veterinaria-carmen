import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ServiciosEditorial } from './components/ServiciosEditorial';
import { GaleriaAsimetrica } from './components/GaleriaAsimetrica';
import { ResenasCita } from './components/ResenasCita';
import { UbicacionContacto } from './components/UbicacionContacto';
import { Footer } from './components/Footer';
import { BackToTop } from './components/ui/BackToTop';

export function App() {
  return (
    <div className="min-h-screen bg-[#f2ede4] text-[#30504a]">
      <Header />
      <main>
        <Hero />
        <ServiciosEditorial />
        <GaleriaAsimetrica />
        <ResenasCita />
        <UbicacionContacto />
      </main>
      <Footer />
      <BackToTop />
    </div>
  );
}

export default App;
