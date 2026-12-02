/**
 * Reglas de la agenda de turnos. Se usan en el cliente (para mostrar horarios)
 * y en el servidor (para validar antes de guardar), así nunca se contradicen.
 */
import type { AppConfig, HorariosSemana, ServicioTurno } from './config';
import { ahoraEnClinica, esFechaValida, franjasDelDia, sumarDias, toHHMM, toMin, type AhoraClinica } from './tiempo';

export type EspecieMascota = 'Perro' | 'Gato' | 'Otro';
export const ESPECIES_MASCOTA: EspecieMascota[] = ['Perro', 'Gato', 'Otro'];

export function getServicioTurno(servicios: ServicioTurno[], id: string | undefined | null): ServicioTurno | undefined {
  return servicios.find((s) => s.id === id);
}

/** Cuántos días hacia adelante se puede reservar. */
export const DIAS_RESERVABLES = 21;
/** Intervalo entre horarios de inicio. */
export const PASO_MINUTOS = 30;
/** Anticipación mínima para reservar en el día (minutos). */
export const ANTICIPACION_MINIMA = 60;

/** Horarios de inicio posibles para un servicio en una fecha (sin descontar los ocupados). */
export function horariosDelDia(
  fecha: string,
  duracion: number,
  horarios: HorariosSemana,
  ahora: AhoraClinica = ahoraEnClinica()
): string[] {
  if (fecha < ahora.fecha) return [];
  const minimo = fecha === ahora.fecha ? ahora.minutos + ANTICIPACION_MINIMA : -1;

  const lista: string[] = [];
  for (const [desde, hasta] of franjasDelDia(fecha, horarios)) {
    for (let t = toMin(desde); t + duracion <= toMin(hasta); t += PASO_MINUTOS) {
      if (t >= minimo) lista.push(toHHMM(t));
    }
  }
  return lista;
}

/** Próximos días reservables (incluye días cerrados para poder mostrarlos deshabilitados). */
export function proximosDias(ahora: AhoraClinica = ahoraEnClinica()): string[] {
  return Array.from({ length: DIAS_RESERVABLES }, (_, i) => sumarDias(ahora.fecha, i));
}

export interface Ocupado {
  hora: string;
  duracion: number;
}

/** Un horario está libre si no se superpone con ningún turno ya tomado ese día. */
export function estaLibre(hora: string, duracion: number, ocupados: Ocupado[]): boolean {
  const ini = toMin(hora);
  const fin = ini + duracion;
  return ocupados.every((o) => {
    const oIni = toMin(o.hora);
    return fin <= oIni || ini >= oIni + o.duracion;
  });
}

export interface SolicitudTurno {
  servicioId: string;
  fecha: string;
  hora: string;
  nombre: string;
  telefono: string;
  email: string;
  mascota: string;
  especie: EspecieMascota;
  notas: string;
}

/** Validación compartida. Devuelve un mensaje de error o null si está todo bien. */
export function validarTurno(
  s: Partial<SolicitudTurno>,
  config: Pick<AppConfig, 'serviciosTurno' | 'horarios'>,
  ahora: AhoraClinica = ahoraEnClinica()
): string | null {
  const servicio = getServicioTurno(config.serviciosTurno, s.servicioId);
  if (!servicio) return 'Elegí un servicio.';
  if (!s.fecha || !esFechaValida(s.fecha)) return 'Elegí un día.';
  if (s.fecha > sumarDias(ahora.fecha, DIAS_RESERVABLES - 1)) return 'Ese día todavía no está habilitado.';
  if (!s.hora || !horariosDelDia(s.fecha, servicio.duracion, config.horarios, ahora).includes(s.hora)) {
    return 'Elegí un horario disponible.';
  }
  if (!s.nombre?.trim()) return 'Ingresá tu nombre.';
  if (!s.telefono?.trim() || s.telefono.replace(/\D/g, '').length < 8) return 'Ingresá un teléfono válido.';
  if (s.email?.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.email.trim())) return 'El email no parece válido.';
  if (!s.mascota?.trim()) return 'Ingresá el nombre de tu mascota.';
  if (!s.especie || !ESPECIES_MASCOTA.includes(s.especie)) return 'Elegí la especie.';
  return null;
}
