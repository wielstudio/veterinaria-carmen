export interface Promo {
  id: string;
  /** Título corto, para la barra del header. */
  texto: string;
  /** Etiqueta grande de la tarjeta (ej. "15% OFF"). */
  destacado: string;
  detalle: string;
  condiciones: string;
  vigencia: string;
  cta: string;
  to: string;
  tipo: 'turnos' | 'tienda';
}

/**
 * [PLACEHOLDER_PROMOS] Promociones de ejemplo para la demo: reemplazar por las reales de la clínica
 * (descuentos, vigencias y condiciones) antes de publicar.
 */
export const PROMOS: Promo[] = [
  { id: 'vacunas-15', texto: '15% OFF en vacunas', destacado: '15% OFF', detalle: 'Séxtuple + antirrábica para perros adultos y triple felina + antirrábica para gatos adultos, aplicadas juntas.', condiciones: 'Abonando en efectivo, transferencia o tarjeta de débito.', vigencia: 'Del 17 al 30 de junio', cta: 'Reservar', to: '/turnos?servicio=vacunacion', tipo: 'turnos' },
  { id: 'peluqueria', texto: 'Peluquería canina', destacado: 'PELUQUERÍA', detalle: 'Baño y corte para tu perro. Mirá los trabajos de la semana en la clínica.', condiciones: 'Turnos e información: 15 3083 5443.', vigencia: 'Todo el año', cta: 'Sacar turno', to: '/turnos', tipo: 'turnos' },
  { id: 'vacunas-dto', texto: 'Vacunas para caninos y felinos al 15% de dto.', destacado: '15% DTO.', detalle: 'Perros: quíntuple, séxtuple y antirrábica. Gatos: triple felina y antirrábica.', condiciones: 'Consultá condiciones en la clínica.', vigencia: 'Del 5 al 15 de marzo', cta: 'Reservar', to: '/turnos?servicio=vacunacion', tipo: 'turnos' },
];
