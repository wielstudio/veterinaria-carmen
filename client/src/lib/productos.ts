/** Tipos y helpers de la tienda. El catálogo en sí vive en `data/productos.ts` (y se edita desde /admin). */

export type CategoriaId = 'alimentos' | 'farmacia' | 'accesorios' | 'higiene';
export type Especie = 'perro' | 'gato' | 'ambos';

export interface Categoria {
  id: CategoriaId;
  nombre: string;
}

export interface Producto {
  id: string;
  nombre: string;
  marca: string;
  categoria: CategoriaId;
  especie: Especie;
  presentacion: string;
  descripcion: string;
  precio: number;
  imagen?: string;
  destacado?: boolean;
  /** Medicamentos que requieren receta: se avisa en la tarjeta y en el carrito. */
  requiereReceta?: boolean;
}

export const CATEGORIAS: Categoria[] = [
  { id: 'alimentos', nombre: 'Alimentos' },
  { id: 'farmacia', nombre: 'Farmacia' },
  { id: 'accesorios', nombre: 'Accesorios' },
  { id: 'higiene', nombre: 'Higiene' },
];

export const ESPECIES: { id: Especie | 'todas'; nombre: string }[] = [
  { id: 'todas', nombre: 'Todas' },
  { id: 'perro', nombre: 'Perros' },
  { id: 'gato', nombre: 'Gatos' },
];

export function getCategoria(id: CategoriaId): Categoria {
  return CATEGORIAS.find((c) => c.id === id) ?? CATEGORIAS[0];
}

export function formatARS(monto: number): string {
  return `$${Math.round(monto).toLocaleString('es-AR')}`;
}

export const sinAcentos = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '');
