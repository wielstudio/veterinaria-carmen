/**
 * Reglas de negocio del servidor. Las reglas de turnos, horarios y configuración se importan
 * del cliente (`client/src/lib`), así el formulario y la API nunca se contradicen.
 */
import { DEFAULT_CONFIG, fusionarConConfigPorDefecto, sanitizarConfig } from '../../client/src/lib/config.ts';
import { estaLibre, getServicioTurno, validarTurno } from '../../client/src/lib/turnos.ts';
import { guardarObjeto, leerObjeto, listar, modificar, nuevoCodigo } from './store.js';

/* ───────────── Configuración ───────────── */

const CONFIG = 'config.json';

export async function leerConfig() {
  const guardada = await leerObjeto(CONFIG);
  return guardada ? fusionarConConfigPorDefecto(guardada) : DEFAULT_CONFIG;
}

/** Valida y guarda la configuración que manda el administrador. */
export async function guardarConfig(raw) {
  const r = sanitizarConfig(raw);
  if ('error' in r) return r;
  await guardarObjeto(CONFIG, r.config);
  return r;
}

/* ───────────── Turnos ───────────── */

const TURNOS = 'turnos.json';
const ESTADOS_TURNO = ['pendiente', 'confirmado', 'cancelado'];

export class HorarioOcupadoError extends Error {}

export async function ocupadosDelDia(fecha) {
  const turnos = await listar(TURNOS);
  return turnos.filter((t) => t.fecha === fecha && t.estado !== 'cancelado').map((t) => ({ hora: t.hora, duracion: t.duracion }));
}

const texto = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

/** Valida la solicitud con las mismas reglas que el formulario. Devuelve { error } o { solicitud, config }. */
export async function validarSolicitudTurno(body) {
  const b = body && typeof body === 'object' ? body : {};
  const solicitud = {
    servicioId: texto(b.servicioId, 60),
    fecha: texto(b.fecha, 10),
    hora: texto(b.hora, 5),
    nombre: texto(b.nombre, 120),
    telefono: texto(b.telefono, 40),
    email: texto(b.email, 160),
    mascota: texto(b.mascota, 80),
    especie: b.especie,
    notas: texto(b.notas, 1000),
  };
  const config = await leerConfig();
  const error = validarTurno(solicitud, config);
  return error ? { error } : { solicitud, config };
}

/** Guarda el turno verificando, en exclusiva, que el horario siga libre. */
export function crearTurno(s, config) {
  const duracion = getServicioTurno(config.serviciosTurno, s.servicioId).duracion;
  return modificar(TURNOS, (turnos) => {
    const ocupados = turnos
      .filter((t) => t.fecha === s.fecha && t.estado !== 'cancelado')
      .map((t) => ({ hora: t.hora, duracion: t.duracion }));
    if (!estaLibre(s.hora, duracion, ocupados)) throw new HorarioOcupadoError();

    const turno = {
      codigo: nuevoCodigo('T'),
      ...s,
      servicioNombre: getServicioTurno(config.serviciosTurno, s.servicioId).nombre,
      duracion,
      estado: 'pendiente',
      creadoEn: new Date().toISOString(),
    };
    turnos.push(turno);
    return turno;
  });
}

export const listarTurnos = () => listar(TURNOS);

export function cambiarEstadoTurno(codigo, estado) {
  if (!ESTADOS_TURNO.includes(estado)) return Promise.resolve(null);
  return modificar(TURNOS, (turnos) => {
    const t = turnos.find((x) => x.codigo === codigo);
    if (!t) return null;
    t.estado = estado;
    return t;
  });
}

/* ───────────── Pedidos ───────────── */

const PEDIDOS = 'pedidos.json';
const ENTREGAS = ['retiro', 'envio'];
const PAGOS = ['Efectivo', 'Transferencia', 'Mercado Pago'];
const ESTADOS_PEDIDO = ['nuevo', 'confirmado', 'entregado', 'cancelado'];
const MAX_UNIDADES = 50;

/** Valida el pedido y recalcula precios con el catálogo del servidor (nunca se confía en el navegador). */
export async function validarPedido(body) {
  const b = body && typeof body === 'object' ? body : {};
  if (!Array.isArray(b.items) || b.items.length === 0) return { error: 'El carrito está vacío.' };
  if (b.items.length > 100) return { error: 'El pedido tiene demasiados productos.' };

  const { productos } = await leerConfig();
  const lineas = [];
  for (const it of b.items) {
    const producto = typeof it?.id === 'string' ? productos.find((p) => p.id === it.id) : undefined;
    if (!producto) return { error: 'Hay un producto que ya no está disponible. Actualizá la página.' };
    if (!Number.isInteger(it.cantidad) || it.cantidad < 1 || it.cantidad > MAX_UNIDADES) {
      return { error: `La cantidad de ${producto.nombre} no es válida.` };
    }
    lineas.push({
      id: producto.id,
      nombre: `${producto.nombre} ${producto.marca} — ${producto.presentacion}`,
      precioUnitario: producto.precio,
      cantidad: it.cantidad,
      subtotal: producto.precio * it.cantidad,
      requiereReceta: producto.requiereReceta === true,
    });
  }

  const d = b.datos && typeof b.datos === 'object' ? b.datos : {};
  const datos = {
    nombre: texto(d.nombre, 120),
    telefono: texto(d.telefono, 40),
    entrega: ENTREGAS.includes(d.entrega) ? d.entrega : 'retiro',
    direccion: texto(d.direccion, 300),
    pago: PAGOS.includes(d.pago) ? d.pago : 'Efectivo',
    notas: texto(d.notas, 1000),
  };
  if (!datos.nombre) return { error: 'Contanos tu nombre para preparar el pedido.' };
  if (datos.entrega === 'envio' && !datos.direccion) return { error: 'Ingresá la dirección de envío.' };

  return { lineas, total: lineas.reduce((s, l) => s + l.subtotal, 0), datos };
}

export function crearPedido(lineas, total, datos) {
  return modificar(PEDIDOS, (pedidos) => {
    const pedido = {
      codigo: nuevoCodigo('P'),
      ...datos,
      lineas,
      total,
      estado: 'nuevo',
      creadoEn: new Date().toISOString(),
    };
    pedidos.push(pedido);
    return pedido;
  });
}

export const listarPedidos = () => listar(PEDIDOS);

export function cambiarEstadoPedido(codigo, estado) {
  if (!ESTADOS_PEDIDO.includes(estado)) return Promise.resolve(null);
  return modificar(PEDIDOS, (pedidos) => {
    const p = pedidos.find((x) => x.codigo === codigo);
    if (!p) return null;
    p.estado = estado;
    return p;
  });
}
