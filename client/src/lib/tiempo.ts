/** Utilidades de fecha/hora en la zona de la clínica. Sirven en cliente y servidor. */
import type { Franja, HorariosSemana } from './config';

export const HORARIO_ZONA = 'America/Argentina/Buenos_Aires';

export const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

export const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

export const toHHMM = (min: number) =>
  `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** Fecha (YYYY-MM-DD), día de la semana (0 = domingo) y minutos del día en Buenos Aires. */
export function ahoraEnClinica(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: HORARIO_ZONA,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'short',
    hour: 'numeric',
    minute: 'numeric',
    hourCycle: 'h23',
  }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)!.value;
  return {
    fecha: `${get('year')}-${get('month')}-${get('day')}`,
    dia: WEEKDAYS.indexOf(get('weekday')),
    minutos: Number(get('hour')) * 60 + Number(get('minute')),
  };
}
export type AhoraClinica = ReturnType<typeof ahoraEnClinica>;

/** Día de la semana (0 = domingo) de una fecha YYYY-MM-DD, sin depender de la zona horaria. */
export function diaDeSemana(fecha: string): number {
  const [y, m, d] = fecha.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

/** Suma días a una fecha YYYY-MM-DD. */
export function sumarDias(fecha: string, dias: number): string {
  const [y, m, d] = fecha.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + dias)).toISOString().slice(0, 10);
}

export function esFechaValida(fecha: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return false;
  const [y, m, d] = fecha.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

/** "martes 3 de diciembre" */
export function formatearFecha(
  fecha: string,
  opciones: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long' }
) {
  const [y, m, d] = fecha.split('-').map(Number);
  return new Intl.DateTimeFormat('es-AR', { ...opciones, timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, d)));
}

/** Franjas de atención (puede haber más de una por día, ej. mañana y tarde). Vacío = cerrado. */
export function franjasDelDia(fecha: string, horarios: HorariosSemana): Franja[] {
  return horarios[diaDeSemana(fecha)] ?? [];
}

const horaCorta = (h: string) => h.replace(/^0/, '');

export interface FilaHorario {
  dias: string;
  franjas: string[];
}

const PLURAL = ['Domingos', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábados'];

/** Agrupa días consecutivos con el mismo horario: "Lunes a Viernes: 9:00 a 12:00 · 16:00 a 19:30". */
export function resumenHorarios(horarios: HorariosSemana): FilaHorario[] {
  const orden = [1, 2, 3, 4, 5, 6, 0];
  const clave = (d: number) => JSON.stringify(horarios[d] ?? []);
  const filas: FilaHorario[] = [];
  let i = 0;
  while (i < orden.length) {
    let j = i;
    while (j + 1 < orden.length && clave(orden[j + 1]) === clave(orden[i])) j++;
    const primero = orden[i];
    const ultimo = orden[j];
    const dias =
      i === j ? PLURAL[primero] : j - i === 1 ? `${DIAS[primero]} y ${DIAS[ultimo]}` : `${DIAS[primero]} a ${DIAS[ultimo]}`;
    const fr = horarios[primero] ?? [];
    filas.push({ dias, franjas: fr.length ? fr.map(([a, c]) => `${horaCorta(a)} a ${horaCorta(c)}`) : ['Cerrado'] });
    i = j + 1;
  }
  return filas;
}

export interface EstadoApertura {
  abierto: boolean;
  etiqueta: string;
  detalle: string;
}

/** Si la clínica está abierta ahora (hora de Buenos Aires) y cuándo es el próximo horario. */
export function getEstadoApertura(horarios: HorariosSemana, date = new Date()): EstadoApertura {
  const { dia, minutos } = ahoraEnClinica(date);
  const hoy = horarios[dia] ?? [];

  const actual = hoy.find(([a, c]) => minutos >= toMin(a) && minutos < toMin(c));
  if (actual) return { abierto: true, etiqueta: 'Abierto ahora', detalle: `Hasta las ${actual[1]}` };

  const proxima = hoy.find(([a]) => minutos < toMin(a));
  if (proxima) return { abierto: false, etiqueta: 'Cerrado ahora', detalle: `Abre hoy ${proxima[0]}` };

  for (let i = 1; i <= 7; i++) {
    const d = (dia + i) % 7;
    const f = horarios[d]?.[0];
    if (f) {
      return {
        abierto: false,
        etiqueta: 'Cerrado ahora',
        detalle: i === 1 ? `Abre mañana ${f[0]}` : `Abre ${DIAS[d].toLowerCase()} ${f[0]}`,
      };
    }
  }
  return { abierto: false, etiqueta: 'Cerrado ahora', detalle: 'Sin horarios cargados' };
}
