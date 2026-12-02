import { useEffect } from 'react';
import { CtaTurnos } from '../components/home/CtaTurnos';
import { Faq } from '../components/home/Faq';
import { TiendaTeaser } from '../components/home/TiendaTeaser';
import { GaleriaAsimetrica } from '../components/GaleriaAsimetrica';
import { PromoCarousel } from '../components/PromoCarousel';
import { Hero } from '../components/Hero';
import { ResenasCita } from '../components/ResenasCita';
import { ServiciosEditorial } from '../components/ServiciosEditorial';
import { UbicacionContacto } from '../components/UbicacionContacto';

export const TITULO_HOME = 'Centro Veterinario del Carmen — Clínica Veterinaria en Parque Chacabuco, CABA';

export function Home() {
  useEffect(() => {
    document.title = TITULO_HOME;
  }, []);

  return (
    <>
      <Hero />
      <PromoCarousel />
      <ServiciosEditorial />
      <GaleriaAsimetrica />
      <TiendaTeaser />
      <ResenasCita />
      <CtaTurnos />
      <Faq />
      <UbicacionContacto />
    </>
  );
}
