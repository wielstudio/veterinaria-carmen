export interface EstadoApertura {
  abierto: boolean;
  etiqueta: string;
  detalle: string;
}

/**
 * Calcula si Centro Veterinario del Carmen está abierto en este momento
 * utilizando la zona horaria oficial de Buenos Aires (America/Argentina/Buenos_Aires).
 *
 * Horarios:
 * - Lunes a Viernes: 09:00–12:00 y 16:00–19:30
 * - Sábados: 10:00–14:00
 * - Domingos: Cerrado
 */
export function obtenerEstadoApertura(fecha = new Date()): EstadoApertura {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Argentina/Buenos_Aires',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const parts = formatter.formatToParts(fecha);
  const weekday = parts.find((p) => p.type === 'weekday')?.value ?? 'Mon';
  const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? '0');
  const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');
  const mins = hour * 60 + minute;

  const isWeekendSun = weekday === 'Sun';
  const isSat = weekday === 'Sat';

  if (isWeekendSun) {
    return {
      abierto: false,
      etiqueta: 'Cerrado ahora',
      detalle: 'Abre lunes 09:00',
    };
  }

  if (isSat) {
    if (mins >= 10 * 60 && mins < 14 * 60) {
      return {
        abierto: true,
        etiqueta: 'Abierto ahora',
        detalle: 'Hasta las 14:00',
      };
    }
    if (mins < 10 * 60) {
      return {
        abierto: false,
        etiqueta: 'Cerrado ahora',
        detalle: 'Abre hoy 10:00',
      };
    }
    return {
      abierto: false,
      etiqueta: 'Cerrado ahora',
      detalle: 'Abre lunes 09:00',
    };
  }

  // Lunes a Viernes
  const mananaInicio = 9 * 60;
  const mananaFin = 12 * 60;
  const tardeInicio = 16 * 60;
  const tardeFin = 19 * 60 + 30;

  if (mins >= mananaInicio && mins < mananaFin) {
    return {
      abierto: true,
      etiqueta: 'Abierto ahora',
      detalle: 'Hasta las 12:00',
    };
  }

  if (mins >= tardeInicio && mins < tardeFin) {
    return {
      abierto: true,
      etiqueta: 'Abierto ahora',
      detalle: 'Hasta las 19:30',
    };
  }

  if (mins < mananaInicio) {
    return {
      abierto: false,
      etiqueta: 'Cerrado ahora',
      detalle: 'Abre hoy 09:00',
    };
  }

  if (mins >= mananaFin && mins < tardeInicio) {
    return {
      abierto: false,
      etiqueta: 'Cerrado ahora',
      detalle: 'Abre hoy 16:00',
    };
  }

  // Después de las 19:30
  if (weekday === 'Fri') {
    return {
      abierto: false,
      etiqueta: 'Cerrado ahora',
      detalle: 'Abre sábado 10:00',
    };
  }

  return {
    abierto: false,
    etiqueta: 'Cerrado ahora',
    detalle: 'Abre mañana 09:00',
  };
}
