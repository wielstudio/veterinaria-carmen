/**
 * Asistente del chat (sin IA ni backend): responde por palabras clave
 * armando el texto con los datos reales del sitio (horarios, servicios, precios, tienda).
 */
import { CLINICA, buildWhatsappUrl, telHref } from '../data/clinica';
import { getConfig } from './config';
import { formatARS, sinAcentos } from './productos';
import { getEstadoApertura, resumenHorarios } from './tiempo';

export interface BotLink {
  label: string;
  href: string;
  externo?: boolean;
}

export interface BotReply {
  text: string;
  links?: BotLink[];
}

export const SALUDO =
  '¡Hola! Soy el asistente del Centro Veterinario del Carmen. Puedo ayudarte con turnos, horarios, precios, la tienda o cómo llegar. ¿Qué necesitás?';

export const PREGUNTAS_RAPIDAS = ['Sacar un turno', '¿Están abiertos?', 'Valores de consultas', '¿Hacen envíos?', 'Es una urgencia'];

const tiene = (q: string, ...palabras: string[]) => palabras.some((p) => q.includes(p));

function links() {
  const c = getConfig().contacto;
  return {
    turnos: { label: 'Reservar turno online', href: '/turnos' },
    tienda: { label: 'Ir a la tienda', href: '/tienda' },
    horarios: { label: 'Ver horarios', href: '/#ubicacion' },
    ubicacion: { label: 'Ver mapa', href: '/#ubicacion' },
    faq: { label: 'Preguntas frecuentes', href: '/#preguntas' },
    maps: { label: 'Abrir en Google Maps', href: CLINICA.googleMapsUrl, externo: true },
    whatsapp: {
      label: 'Escribir por WhatsApp',
      href: buildWhatsappUrl('Hola, tengo una consulta para el Centro Veterinario del Carmen.'),
      externo: true,
    },
    llamar: { label: `Llamar al ${c.telefonoDisplay}`, href: telHref(c.telefonoDisplay), externo: true },
  } satisfies Record<string, BotLink>;
}

function textoHorarios() {
  const { horarios } = getConfig();
  const lineas = resumenHorarios(horarios).map((f) => `• ${f.dias}: ${f.franjas.join(' y ')}`);
  const e = getEstadoApertura(horarios);
  const ahora = e.abierto ? `Ahora estamos abiertos (${e.detalle.toLowerCase()}).` : `Ahora estamos cerrados (${e.detalle.toLowerCase()}).`;
  return `${ahora}\n\n${lineas.join('\n')}`;
}

const VACIAS = new Set(['para', 'tienen', 'tenes', 'hay', 'quiero', 'busco', 'necesito', 'precio', 'cuanto', 'algun', 'alguna', 'como', 'esta', 'estan', 'venden']);
const ESPECIE_PALABRA: Record<string, 'perro' | 'gato'> = { perro: 'perro', perros: 'perro', gato: 'gato', gatos: 'gato' };

/** Productos que mejor coinciden por nombre/marca, priorizando la especie mencionada. */
function buscarProductos(q: string) {
  const palabras = q.replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/);
  const especie = palabras.map((w) => ESPECIE_PALABRA[w]).find(Boolean);
  const claves = palabras.filter((w) => w.length > 3 && !VACIAS.has(w) && !ESPECIE_PALABRA[w]);
  if (claves.length === 0) return [];

  return getConfig()
    .productos.map((p) => {
      const texto = sinAcentos(`${p.nombre} ${p.marca}`);
      const puntos = claves.filter((w) => texto.split(/\s+/).some((t) => t.startsWith(w))).length;
      const especieOk = !especie || p.especie === especie || p.especie === 'ambos';
      return { p, puntos: especieOk ? puntos : 0 };
    })
    .filter((x) => x.puntos > 0)
    .sort((a, b) => b.puntos - a.puntos)
    .slice(0, 3)
    .map((x) => x.p);
}

export function getReply(mensaje: string): BotReply {
  const q = sinAcentos(mensaje);
  const L = links();
  const { contacto, serviciosTurno } = getConfig();

  if (tiene(q, 'urgenc', 'emergenc', 'sangr', 'convuls', 'envenen', 'atropell', 'no respira', 'grave')) {
    return {
      text: `Si es una urgencia, vení directo a ${CLINICA.direccion} y avisanos en el camino por WhatsApp o teléfono para que te estemos esperando. Dentro del horario de atención priorizamos las urgencias.`,
      links: [L.whatsapp, L.llamar, L.maps],
    };
  }

  if (tiene(q, 'abiert', 'abren', 'cierran', 'horario', 'que hora', 'domingo', 'sabado', 'feriado')) {
    return { text: textoHorarios(), links: [L.turnos, L.ubicacion] };
  }

  if (tiene(q, 'precio', 'cuanto', 'sale', 'cuesta', 'valor', 'arancel', 'cobran')) {
    const conPrecio = serviciosTurno.filter((s) => s.precioDesde);
    const lista = conPrecio.map((s) => `• ${s.nombre}: desde ${formatARS(s.precioDesde!)}`).join('\n');
    return {
      text: conPrecio.length
        ? `Estos son los valores orientativos de nuestros servicios:\n${lista}\n\nEl valor final puede variar según el caso. Para productos, fijate los precios en la tienda.`
        : 'El valor de cada consulta o estudio depende del caso, así que lo confirmamos por WhatsApp o en la clínica. Los precios de los productos están en la tienda.',
      links: [L.whatsapp, L.tienda],
    };
  }

  if (tiene(q, 'turno', 'reserv', 'agend', 'cita', 'consulta')) {
    return {
      text: `Podés reservar online: elegís servicio, día y horario libre en un minuto. Servicios con turno: ${serviciosTurno.map((s) => s.nombre.toLowerCase()).join(', ')}.`,
      links: [L.turnos, L.whatsapp],
    };
  }

  if (tiene(q, 'vacun', 'desparasit', 'antirrabic', 'rabia')) {
    return {
      text: 'Armamos el esquema de vacunación y desparasitación según la edad y los hábitos de tu mascota. Traé la libreta sanitaria si la tenés.',
      links: [{ label: 'Turno de vacunación', href: '/turnos?servicio=vacunacion' }],
    };
  }

  if (tiene(q, 'ecograf', 'estudio', 'radiograf', 'analisis', 'sangre', 'diagnost')) {
    return {
      text: 'Hacemos análisis clínicos, ecografías y estudios por imágenes coordinados, con seguimiento cercano de cada caso.',
      links: [{ label: 'Turno de estudios', href: '/turnos?servicio=diagnostico' }, L.whatsapp],
    };
  }

  if (tiene(q, 'especialist', 'cardio', 'dermato', 'oftalmo', 'electro')) {
    return {
      text: 'Coordinamos interconsultas con especialistas (cardiología, dermatología, oftalmología y más) con historia clínica unificada.',
      links: [{ label: 'Turno con especialista', href: '/turnos?servicio=especialistas' }, L.whatsapp],
    };
  }

  if (tiene(q, 'cirug', 'castra', 'operac', 'opera')) {
    return {
      text: 'Las cirugías se programan después de una consulta prequirúrgica con estudios previos. Monitoreamos la anestesia y te acompañamos en toda la recuperación.',
      links: [{ label: 'Consulta prequirúrgica', href: '/turnos?servicio=cirugia' }, L.whatsapp],
    };
  }

  if (tiene(q, 'envio', 'delivery', 'domicilio', 'mandan', 'llevan')) {
    return {
      text: 'Sí, hacemos envíos de la tienda. Elegí "Envío a domicilio" al confirmar el carrito y coordinamos costo y horario por WhatsApp. También podés retirar gratis en la clínica.',
      links: [L.tienda],
    };
  }

  if (tiene(q, 'pago', 'pagar', 'tarjeta', 'efectivo', 'transfer', 'mercado pago', 'mercadopago')) {
    return { text: 'Aceptamos efectivo, transferencia y Mercado Pago, tanto en consultas como en la tienda.' };
  }

  if (tiene(q, 'receta', 'medicament', 'remedio', 'farmacia', 'antibiot', 'pipeta', 'pulga', 'garrapata')) {
    return {
      text: 'En la farmacia tenemos antiparasitarios, pipetas y medicación veterinaria. Los productos con receta te los preparamos y se entregan al presentarla.',
      links: [{ label: 'Ver farmacia', href: '/tienda?categoria=farmacia' }],
    };
  }

  const productos = buscarProductos(q);
  if (productos.length > 0 || tiene(q, 'alimento', 'comida', 'balanceado', 'tienda', 'producto', 'comprar', 'stock', 'dieta')) {
    const lista = productos.length
      ? `\n${productos.map((p) => `• ${p.nombre} ${p.marca} (${p.presentacion}): ${formatARS(p.precio)}`).join('\n')}`
      : '';
    return {
      text: `En la tienda tenemos alimentos, farmacia, accesorios e higiene. Armás el carrito y lo retirás o te lo enviamos.${lista}`,
      links: [L.tienda],
    };
  }

  if (tiene(q, 'donde', 'direccion', 'ubica', 'llegar', 'queda', 'estacion', 'colectivo', 'subte')) {
    return {
      text: `Estamos en ${contacto.direccion}.`,
      links: [L.maps, L.ubicacion],
    };
  }

  if (tiene(q, 'telefono', 'llamar', 'whatsapp', 'contacto', 'mail', 'email')) {
    return {
      text: `Teléfono / WhatsApp: ${contacto.telefonoDisplay}${contacto.email ? `\nEmail: ${contacto.email}` : ''}`,
      links: [L.whatsapp, L.llamar],
    };
  }

  if (tiene(q, 'exotic', 'conejo', 'huron', 'ave', 'tortuga', 'hamster')) {
    return {
      text: 'Nuestra especialidad son perros y gatos. Si tenés otra especie, escribinos por WhatsApp y te orientamos.',
      links: [L.whatsapp],
    };
  }

  if (tiene(q, 'gracias', 'genial', 'perfecto', 'buenisimo')) {
    return { text: '¡De nada! Cualquier otra cosa, acá estoy.' };
  }

  if (tiene(q, 'hola', 'buenas', 'buen dia', 'buenos dias', 'buenas tardes')) {
    return { text: '¡Hola! ¿En qué te puedo ayudar? Turnos, horarios, precios, tienda o ubicación.' };
  }

  return {
    text: 'Mmm, no estoy seguro de haber entendido. Probá con otra pregunta o escribile a recepción por WhatsApp, que te responde una persona.',
    links: [L.whatsapp, L.faq],
  };
}
