import { randomBytes, timingSafeEqual, createHash } from 'node:crypto';

/**
 * Acceso al panel de administración: una contraseña (ADMIN_PASSWORD) y tokens de sesión en memoria.
 * En producción la contraseña es obligatoria; en desarrollo se usa una por defecto (y se avisa por consola).
 */
const DEV_PASSWORD = 'carmen-admin';
const SESION_MS = 12 * 60 * 60 * 1000;
const MAX_INTENTOS = 8;
const VENTANA_MS = 10 * 60 * 1000;

const produccion = process.env.NODE_ENV === 'production';
const password = process.env.ADMIN_PASSWORD || (produccion ? '' : DEV_PASSWORD);

export function adminHabilitado() {
  return password.length > 0;
}

export function avisoInicial() {
  if (!password) return 'ADMIN_PASSWORD no está definida: el panel /admin queda deshabilitado.';
  if (!process.env.ADMIN_PASSWORD) return `Panel /admin con la contraseña de desarrollo "${DEV_PASSWORD}". Definí ADMIN_PASSWORD en server/.env.`;
  return null;
}

const sesiones = new Map(); // token -> vence
const intentos = new Map(); // ip -> { n, desde }

const hash = (s) => createHash('sha256').update(String(s)).digest();

function limpiar() {
  const ahora = Date.now();
  for (const [t, vence] of sesiones) if (vence < ahora) sesiones.delete(t);
  for (const [ip, i] of intentos) if (ahora - i.desde > VENTANA_MS) intentos.delete(ip);
}

/** Devuelve { token } o { error, status }. */
export function iniciarSesion(ip, clave) {
  if (!adminHabilitado()) return { status: 503, error: 'El panel de administración no está habilitado en este servidor.' };
  limpiar();

  const registro = intentos.get(ip) ?? { n: 0, desde: Date.now() };
  if (registro.n >= MAX_INTENTOS) return { status: 429, error: 'Demasiados intentos. Esperá unos minutos y volvé a probar.' };

  const ok = typeof clave === 'string' && timingSafeEqual(hash(clave), hash(password));
  if (!ok) {
    intentos.set(ip, { n: registro.n + 1, desde: registro.desde });
    return { status: 401, error: 'Contraseña incorrecta.' };
  }

  intentos.delete(ip);
  const token = randomBytes(32).toString('hex');
  sesiones.set(token, Date.now() + SESION_MS);
  return { token };
}

export function cerrarSesion(token) {
  sesiones.delete(token);
}

export function tokenDe(req) {
  const h = req.get('authorization') || '';
  return h.startsWith('Bearer ') ? h.slice(7) : '';
}

/** Middleware: exige un token de sesión válido. */
export function requireAdmin(req, res, next) {
  const vence = sesiones.get(tokenDe(req));
  if (!vence || vence < Date.now()) {
    return res.status(401).json({ ok: false, error: 'Sesión vencida. Volvé a ingresar.' });
  }
  next();
}
