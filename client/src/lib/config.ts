/**
 * Configuración editable del sitio (productos, servicios con turno, horarios, preguntas y contacto).
 * Los valores por defecto viven acá; el administrador los modifica desde /admin y el servidor
 * guarda la versión editada. Este módulo es puro (sin React) para poder usarlo también en el servidor.
 */
import { PRODUCTOS } from '../data/productos';
import type { CategoriaId, Especie, Producto } from './productos';

/** [abre, cierra] en formato HH:MM. */
export type Franja = [abre: string, cierra: string];
/** Franjas por día de la semana (0 = domingo). Lista vacía = cerrado. */
export type HorariosSemana = Franja[][];

export interface ServicioTurno {
  id: string;
  nombre: string;
  descripcion: string;
  /** Minutos que ocupa el turno en la agenda. */
  duracion: number;
  /** Precio orientativo; `null` = se cotiza en la clínica. */
  precioDesde: number | null;
}

export interface FaqItem {
  pregunta: string;
  respuesta: string;
}

export interface Contacto {
  whatsappNumero: string;
  telefonoDisplay: string;
  email: string;
  direccion: string;
  instagramUrl: string;
  facebookUrl: string;
}

export interface AppConfig {
  productos: Producto[];
  serviciosTurno: ServicioTurno[];
  horarios: HorariosSemana;
  faqs: FaqItem[];
  contacto: Contacto;
}

export const DEFAULT_CONFIG: AppConfig = {
  productos: PRODUCTOS,
  serviciosTurno: [
    {
      id: 'clinica-medica',
      nombre: 'Consulta clínica',
      descripcion: 'Chequeo general, diagnóstico y plan de tratamiento sin apuros.',
      duracion: 30,
      precioDesde: null,
    },
    {
      id: 'vacunacion',
      nombre: 'Vacunación y desparasitación',
      descripcion: 'Calendario al día con control clínico incluido.',
      duracion: 30,
      precioDesde: null,
    },
    {
      id: 'especialistas',
      nombre: 'Consulta con especialista',
      descripcion: 'Cardiología, dermatología, oftalmología y más.',
      duracion: 60,
      precioDesde: null,
    },
    {
      id: 'diagnostico',
      nombre: 'Estudios y diagnóstico',
      descripcion: 'Ecografías, análisis y controles de seguimiento.',
      duracion: 60,
      precioDesde: null,
    },
    {
      id: 'cirugia',
      nombre: 'Consulta prequirúrgica',
      descripcion: 'Evaluación y estudios antes de una cirugía programada.',
      duracion: 30,
      precioDesde: null,
    },
    {
      id: 'nutricion',
      nombre: 'Asesoramiento nutricional',
      descripcion: 'Dietas terapéuticas y alimentación según etapa y patología.',
      duracion: 30,
      precioDesde: null,
    },
  ],
  horarios: [
    [], // domingo
    [['09:00', '12:00'], ['16:00', '19:30']],
    [['09:00', '12:00'], ['16:00', '19:30']],
    [['09:00', '12:00'], ['16:00', '19:30']],
    [['09:00', '12:00'], ['16:00', '19:30']],
    [['09:00', '12:00'], ['16:00', '19:30']],
    [['10:00', '14:00']], // sábado
  ],
  faqs: [
    {
      pregunta: '¿Atienden urgencias sin turno?',
      respuesta:
        'Dentro del horario de atención priorizamos las urgencias. Si podés, avisanos por WhatsApp o llamanos mientras venís para que te estemos esperando.',
    },
    {
      pregunta: '¿Cómo saco un turno?',
      respuesta:
        'Desde la sección Turnos elegís servicio, día y horario en un minuto. También podés pedirlo por WhatsApp o llamando a la clínica.',
    },
    {
      pregunta: '¿Qué pasa si no puedo ir al turno?',
      respuesta:
        'Escribinos por WhatsApp con un par de horas de anticipación y lo reprogramamos sin problema. Así liberamos el horario para otra mascota.',
    },
    {
      pregunta: '¿Cómo funciona la tienda online?',
      respuesta:
        'Armás tu carrito, elegís retirar en la clínica o envío a domicilio y confirmás el pedido. Te escribimos para confirmar stock y coordinar el pago.',
    },
    {
      pregunta: '¿Qué medios de pago aceptan?',
      respuesta: 'Efectivo, transferencia y Mercado Pago, tanto en consultas como en la tienda.',
    },
    {
      pregunta: '¿Venden medicamentos con receta?',
      respuesta:
        'Sí. Los medicamentos que requieren receta te los preparamos y los entregamos al presentarla (o si la emitió uno de nuestros veterinarios).',
    },
    {
      pregunta: '¿Atienden otras especies además de perros y gatos?',
      respuesta: 'Nuestra especialidad son perros y gatos. Si tenés otra mascota, consultanos por WhatsApp y te orientamos.',
    },
  ],
  contacto: {
    whatsappNumero: '5491140894150',
    telefonoDisplay: '011 4089-4150',
    email: '',
    direccion: 'Emilio Mitre 1334, Parque Chacabuco, CABA',
    instagramUrl: '',
    facebookUrl: '',
  },
};

/* ───────────── Configuración activa (la que usa el sitio mientras corre) ───────────── */

let activa: AppConfig = DEFAULT_CONFIG;

export const getConfig = (): AppConfig => activa;
export const setConfigActiva = (c: AppConfig) => {
  activa = c;
};

/* ───────────── Validación / saneamiento (para lo que llega del administrador) ───────────── */

const CATEGORIAS_OK: CategoriaId[] = ['alimentos', 'farmacia', 'accesorios', 'higiene'];
const ESPECIES_OK: Especie[] = ['perro', 'gato', 'ambos'];
const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;

const txt = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const lista = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const obj = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' ? (v as Record<string, unknown>) : {});

function sanitizarProducto(raw: unknown, i: number): Producto | string {
  const p = obj(raw);
  const nombre = txt(p.nombre, 120);
  if (!nombre) return `El producto #${i + 1} no tiene nombre.`;
  const precio = Number(p.precio);
  if (!Number.isFinite(precio) || precio < 0 || precio > 100_000_000) return `El precio de "${nombre}" no es válido.`;
  const id = txt(p.id, 80);
  if (!id) return `El producto "${nombre}" no tiene identificador.`;
  const imagen = txt(p.imagen, 300);
  return {
    id,
    nombre,
    marca: txt(p.marca, 80),
    categoria: CATEGORIAS_OK.includes(p.categoria as CategoriaId) ? (p.categoria as CategoriaId) : 'alimentos',
    especie: ESPECIES_OK.includes(p.especie as Especie) ? (p.especie as Especie) : 'ambos',
    presentacion: txt(p.presentacion, 120),
    descripcion: txt(p.descripcion, 400),
    precio: Math.round(precio),
    ...(imagen ? { imagen } : {}),
    ...(p.destacado === true ? { destacado: true } : {}),
    ...(p.requiereReceta === true ? { requiereReceta: true } : {}),
  };
}

function sanitizarServicio(raw: unknown, i: number): ServicioTurno | string {
  const s = obj(raw);
  const nombre = txt(s.nombre, 100);
  if (!nombre) return `El servicio #${i + 1} no tiene nombre.`;
  const id = txt(s.id, 60);
  if (!id) return `El servicio "${nombre}" no tiene identificador.`;
  const duracion = Math.round(Number(s.duracion));
  if (!Number.isFinite(duracion) || duracion < 15 || duracion > 480) return `La duración de "${nombre}" debe estar entre 15 y 480 minutos.`;
  const precio = s.precioDesde === null || s.precioDesde === '' || s.precioDesde === undefined ? null : Number(s.precioDesde);
  if (precio !== null && (!Number.isFinite(precio) || precio < 0)) return `El precio de "${nombre}" no es válido.`;
  return { id, nombre, descripcion: txt(s.descripcion, 200), duracion, precioDesde: precio === null ? null : Math.round(precio) };
}

function sanitizarHorarios(raw: unknown): HorariosSemana | string {
  const dias = lista(raw);
  if (dias.length !== 7) return 'Los horarios deben tener los 7 días de la semana.';
  const salida: HorariosSemana = [];
  for (const dia of dias) {
    const franjas: Franja[] = [];
    for (const f of lista(dia)) {
      const par = lista(f);
      const [a, c] = [txt(par[0], 5), txt(par[1], 5)];
      if (!HORA.test(a) || !HORA.test(c) || a >= c) return 'Hay una franja horaria inválida (la apertura debe ser anterior al cierre).';
      franjas.push([a, c]);
    }
    franjas.sort((x, y) => x[0].localeCompare(y[0]));
    for (let i = 1; i < franjas.length; i++) {
      if (franjas[i][0] < franjas[i - 1][1]) return 'Hay franjas horarias que se superponen en un mismo día.';
    }
    salida.push(franjas);
  }
  return salida;
}

/** Valida lo que manda el administrador. Devuelve la configuración limpia o un mensaje de error. */
export function sanitizarConfig(raw: unknown): { config: AppConfig } | { error: string } {
  const r = obj(raw);

  const productos: Producto[] = [];
  for (const [i, p] of lista(r.productos).entries()) {
    const x = sanitizarProducto(p, i);
    if (typeof x === 'string') return { error: x };
    productos.push(x);
  }
  if (new Set(productos.map((p) => p.id)).size !== productos.length) return { error: 'Hay productos con el mismo identificador.' };

  const serviciosTurno: ServicioTurno[] = [];
  for (const [i, s] of lista(r.serviciosTurno).entries()) {
    const x = sanitizarServicio(s, i);
    if (typeof x === 'string') return { error: x };
    serviciosTurno.push(x);
  }
  if (serviciosTurno.length === 0) return { error: 'Tiene que haber al menos un servicio con turno.' };
  if (new Set(serviciosTurno.map((s) => s.id)).size !== serviciosTurno.length) return { error: 'Hay servicios con el mismo identificador.' };

  const horarios = sanitizarHorarios(r.horarios);
  if (typeof horarios === 'string') return { error: horarios };

  const faqs = lista(r.faqs)
    .map((f) => ({ pregunta: txt(obj(f).pregunta, 200), respuesta: txt(obj(f).respuesta, 1200) }))
    .filter((f) => f.pregunta && f.respuesta);

  const c = obj(r.contacto);
  const whatsappNumero = txt(c.whatsappNumero, 20).replace(/\D/g, '');
  if (whatsappNumero.length < 10) return { error: 'El número de WhatsApp debe incluir código de país y área (solo números).' };
  const contacto: Contacto = {
    whatsappNumero,
    telefonoDisplay: txt(c.telefonoDisplay, 40),
    email: txt(c.email, 160),
    direccion: txt(c.direccion, 200),
    instagramUrl: txt(c.instagramUrl, 300),
    facebookUrl: txt(c.facebookUrl, 300),
  };

  return { config: { productos, serviciosTurno, horarios, faqs, contacto } };
}

/** Completa lo que falte de una configuración guardada con los valores por defecto. */
export function fusionarConConfigPorDefecto(guardada: unknown): AppConfig {
  const r = sanitizarConfig({ ...DEFAULT_CONFIG, ...obj(guardada) });
  return 'config' in r ? r.config : DEFAULT_CONFIG;
}
