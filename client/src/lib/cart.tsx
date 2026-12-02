import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { CLINICA } from '../data/clinica';
import { useConfig } from './ConfigContext';
import { formatARS, type Producto } from './productos';

const STORAGE_KEY = 'carmen-carrito-v1';

export interface ItemCarrito {
  id: string;
  cantidad: number;
}

/** Ítem con los datos del producto ya resueltos desde el catálogo (precio siempre actualizado). */
export interface LineaCarrito extends ItemCarrito {
  producto: Producto;
  subtotal: number;
}

export type Entrega = 'retiro' | 'envio';
export type MedioPago = 'Efectivo' | 'Transferencia' | 'Mercado Pago';

export interface DatosPedido {
  nombre: string;
  telefono: string;
  entrega: Entrega;
  direccion: string;
  pago: MedioPago;
  notas: string;
}

interface CartValue {
  lineas: LineaCarrito[];
  cantidadTotal: number;
  total: number;
  listo: boolean;
  abierto: boolean;
  abrir: () => void;
  cerrar: () => void;
  agregar: (id: string, cantidad?: number) => void;
  cambiarCantidad: (id: string, delta: number) => void;
  quitar: (id: string) => void;
  vaciar: () => void;
  cantidadDe: (id: string) => number;
}

const CartContext = createContext<CartValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const { config } = useConfig();
  const [items, setItems] = useState<ItemCarrito[]>([]);
  const [abierto, setAbierto] = useState(false);
  const [listo, setListo] = useState(false);
  const cargado = useRef(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      if (Array.isArray(parsed)) {
        setItems(
          parsed.filter(
            (x): x is ItemCarrito => typeof x?.id === 'string' && Number.isInteger(x?.cantidad) && x.cantidad > 0
          )
        );
      }
    } catch {
      // carrito corrupto: se empieza vacío
    }
    cargado.current = true;
    setListo(true);
  }, []);

  useEffect(() => {
    if (!cargado.current) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // sin espacio o modo privado: se ignora
    }
  }, [items]);

  const agregar = useCallback((id: string, cantidad = 1) => {
    setItems((prev) => {
      const i = prev.findIndex((x) => x.id === id);
      if (i === -1) return [...prev, { id, cantidad }];
      const next = [...prev];
      next[i] = { ...next[i], cantidad: next[i].cantidad + cantidad };
      return next;
    });
  }, []);

  const cambiarCantidad = useCallback((id: string, delta: number) => {
    setItems((prev) =>
      prev.map((x) => (x.id === id ? { ...x, cantidad: x.cantidad + delta } : x)).filter((x) => x.cantidad > 0)
    );
  }, []);

  const quitar = useCallback((id: string) => setItems((prev) => prev.filter((x) => x.id !== id)), []);
  const vaciar = useCallback(() => setItems([]), []);
  const abrir = useCallback(() => setAbierto(true), []);
  const cerrar = useCallback(() => setAbierto(false), []);

  // Los productos se resuelven contra el catálogo vigente: si cambió un precio o se quitó un producto, el carrito lo refleja.
  const lineas = useMemo<LineaCarrito[]>(
    () =>
      items.flatMap((it) => {
        const producto = config.productos.find((p) => p.id === it.id);
        return producto ? [{ ...it, producto, subtotal: producto.precio * it.cantidad }] : [];
      }),
    [items, config.productos]
  );

  const value = useMemo<CartValue>(
    () => ({
      lineas,
      cantidadTotal: lineas.reduce((s, l) => s + l.cantidad, 0),
      total: lineas.reduce((s, l) => s + l.subtotal, 0),
      listo,
      abierto,
      abrir,
      cerrar,
      agregar,
      cambiarCantidad,
      quitar,
      vaciar,
      cantidadDe: (id) => items.find((x) => x.id === id)?.cantidad ?? 0,
    }),
    [lineas, items, listo, abierto, abrir, cerrar, agregar, cambiarCantidad, quitar, vaciar]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart se usa dentro de <CartProvider>');
  return ctx;
}

/** Arma el mensaje de WhatsApp con el detalle del pedido. */
export function buildPedidoWhatsappUrl(
  lineas: LineaCarrito[],
  total: number,
  datos: DatosPedido,
  whatsappNumero: string,
  codigo?: string
) {
  const texto = [
    `¡Hola ${CLINICA.nombre}! Quiero hacer este pedido${codigo ? ` (#${codigo})` : ''}:`,
    '',
    '*Productos:*',
    ...lineas.map(
      (l) =>
        `• ${l.cantidad}x ${l.producto.nombre} ${l.producto.marca} — ${l.producto.presentacion} (${formatARS(l.subtotal)})${
          l.producto.requiereReceta ? ' [requiere receta]' : ''
        }`
    ),
    '',
    `*Total:* ${formatARS(total)}`,
    `*Nombre:* ${datos.nombre.trim()}`,
    datos.telefono.trim() ? `*Teléfono:* ${datos.telefono.trim()}` : '',
    `*Entrega:* ${
      datos.entrega === 'envio' ? `Envío a ${datos.direccion.trim()}` : `Retiro en ${CLINICA.direccion}, ${CLINICA.barrio}`
    }`,
    `*Pago:* ${datos.pago}`,
    datos.notas.trim() ? `*Notas:* ${datos.notas.trim()}` : '',
  ]
    .filter((l, i, arr) => l !== '' || arr[i - 1] !== '')
    .join('\n');

  return `https://wa.me/${whatsappNumero}?text=${encodeURIComponent(texto)}`;
}
