import { useSyncExternalStore } from 'react';

export type PaletaId = '1' | '2';

export const PALETAS: { id: PaletaId; nombre: string; detalle: string; muestra: [string, string, string] }[] = [
  { id: '1', nombre: 'Paleta 1', detalle: 'Violeta', muestra: ['#e6dcff','#5636b8','#eda23a'] },
  { id: '2', nombre: 'Paleta 2', detalle: 'Marino y cielo', muestra: ['#8cc8ee', '#17224d', '#f2b632'] },
];

const KEY = 'carmen-paleta';
const listeners = new Set<() => void>();

function leer(): PaletaId {
  try {
    return localStorage.getItem(KEY) === '2' ? '2' : '1';
  } catch {
    return '1';
  }
}

let actual: PaletaId = typeof window === 'undefined' ? '1' : leer();

/** Aplica la paleta al <html> (los colores salen de los tokens de main.css). */
function aplicar(id: PaletaId) {
  const html = document.documentElement;
  html.dataset.paleta = id;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', id === '2' ? '#f4f8fd' : '#f6f4ff');
}

if (typeof window !== 'undefined') aplicar(actual);

export function setPaleta(id: PaletaId) {
  if (id === actual) return;
  const html = document.documentElement;
  html.classList.add('cambiando-paleta');
  window.setTimeout(() => html.classList.remove('cambiando-paleta'), 500);
  actual = id;
  aplicar(id);
  try {
    localStorage.setItem(KEY, id);
  } catch {
    // modo privado: la elección dura solo la sesión
  }
  listeners.forEach((l) => l());
}

export function usePaleta(): PaletaId {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => actual,
    () => '1'
  );
}
