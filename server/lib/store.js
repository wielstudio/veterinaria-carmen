import { promises as fs } from 'node:fs';
import path from 'node:path';
import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';

/**
 * Almacenamiento simple en archivos JSON dentro de `server/data/` (ignorado por git).
 * Alcanza para un solo servidor Node. Para varios servidores o hosting serverless hay que
 * reemplazarlo por una base de datos; la interfaz (leer / modificar) queda igual.
 */
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIR = process.env.DATA_DIR || path.resolve(__dirname, '..', 'data');

// Cola por archivo: las escrituras se hacen de a una para no pisarse.
const colas = new Map();

async function leer(archivo, vacio) {
  try {
    const raw = await fs.readFile(path.join(DIR, archivo), 'utf8');
    return JSON.parse(raw);
  } catch (e) {
    if (e.code === 'ENOENT') return vacio;
    throw e;
  }
}

async function escribir(archivo, data) {
  await fs.mkdir(DIR, { recursive: true });
  const destino = path.join(DIR, archivo);
  const tmp = `${destino}.${process.pid}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(data, null, 2), 'utf8');
  await fs.rename(tmp, destino);
}

const esperar = (archivo) => colas.get(archivo) ?? Promise.resolve();

/** Lee un archivo JSON (espera la escritura en curso para no leer datos a medio guardar). */
export function listar(archivo) {
  return esperar(archivo).then(() => leer(archivo, []));
}

export function leerObjeto(archivo) {
  return esperar(archivo).then(() => leer(archivo, null));
}

/** Lee la lista, deja que `fn` la modifique y guarda. `fn` corre en exclusiva para ese archivo. */
export function modificar(archivo, fn) {
  const tarea = esperar(archivo).then(async () => {
    const lista = await leer(archivo, []);
    const resultado = await fn(lista);
    await escribir(archivo, lista);
    return resultado;
  });
  colas.set(
    archivo,
    tarea.catch(() => undefined)
  );
  return tarea;
}

/** Reemplaza el contenido completo de un archivo (para objetos como la configuración). */
export function guardarObjeto(archivo, data) {
  const tarea = esperar(archivo).then(() => escribir(archivo, data));
  colas.set(
    archivo,
    tarea.catch(() => undefined)
  );
  return tarea;
}

/** Código corto y legible para turnos y pedidos (sin caracteres ambiguos). */
export function nuevoCodigo(prefijo) {
  const alfabeto = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = randomBytes(5);
  return `${prefijo}-${Array.from(bytes, (b) => alfabeto[b % alfabeto.length]).join('')}`;
}
