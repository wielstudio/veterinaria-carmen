/**
 * Clases reutilizables con la estética de Carmen: esquinas rectas, líneas finas en pino,
 * acentos en caramelo y rótulos pequeños en mayúsculas.
 */

/** Rótulo pequeño con línea caramelo (se usa dentro de un div flex). */
export const eyebrow = 'flex items-center gap-3 text-[9px] font-medium uppercase tracking-[0.2em] text-pine/70';

/** Título de sección en serif. */
export const titulo = 'font-editorial font-normal leading-[1.08] tracking-[-0.025em] text-pine';

/** Botón principal: relleno pino. */
export const btnPrimario =
  'inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-pine shadow-boton hover:shadow-boton-hover hover:-translate-y-0.5 px-6 py-2.5 text-[12.5px] font-medium text-cream transition-all hover:bg-pine-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-caramel focus-visible:ring-offset-2 focus-visible:ring-offset-cream active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45';

/** Botón secundario: azul. */
export const btnContorno =
  'inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border-2 border-blue bg-blue-soft/50 px-6 py-2.5 text-[12.5px] font-semibold text-blue-dark transition-all hover:bg-blue hover:text-white hover:-translate-y-0.5 shadow-boton focus:outline-none focus-visible:ring-2 focus-visible:ring-blue active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45';

/** Botón de WhatsApp. */
export const btnWhatsapp =
  'inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-whatsapp shadow-boton px-6 py-2.5 text-[12.5px] font-semibold text-pine-dark transition-[filter] hover:brightness-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-pine active:scale-[0.98]';

/** Campo de formulario. */
export const campo =
  'w-full rounded-2xl border border-pine/25 bg-cream px-4 py-3 text-[14.5px] text-pine outline-none transition-colors placeholder:text-pine/45 focus:border-pine focus-visible:ring-1 focus-visible:ring-pine';

/** Etiqueta de campo. */
export const etiquetaCampo = 'mb-1.5 block text-[10.5px] font-medium uppercase tracking-[0.14em] text-pine/75';

/** Chip / opción seleccionable (se combina con `chipActivo`). */
export const chip =
  'inline-flex min-h-[40px] items-center justify-center rounded-full border px-4 text-[12.5px] font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-caramel';
export const chipActivo = 'border-pine bg-pine text-cream';
export const chipInactivo = 'border-pine/25 bg-transparent text-pine hover:border-pine';

/** Aviso de error. */
export const avisoError = 'rounded-2xl border border-caramel bg-caramel/15 px-4 py-3 text-[13px] font-medium text-pine';

export const contenedor = 'mx-auto max-w-[1440px] px-5 sm:px-[5.6%]';
