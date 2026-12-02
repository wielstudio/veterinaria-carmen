import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { buildPedidoWhatsappUrl, useCart, type DatosPedido, type MedioPago } from '../../lib/cart';
import { useConfig } from '../../lib/ConfigContext';
import { CLINICA } from '../../data/clinica';
import { formatARS } from '../../lib/productos';
import { SERENE_EASE } from '../ui/Reveal';
import { ArrowLeftIcon, BagIcon, CheckIcon, CloseIcon, TrashIcon, WhatsAppIcon } from '../ui/Icons';
import { avisoError, btnContorno, btnPrimario, btnWhatsapp, campo, chip, chipActivo, chipInactivo, etiquetaCampo } from '../ui/estilos';
import { ProductoVisual } from './ProductoVisual';
import { QtyStepper } from './QtyStepper';

const PAGOS: MedioPago[] = ['Efectivo', 'Transferencia', 'Mercado Pago'];

const DATOS_INICIALES: DatosPedido = {
  nombre: '',
  telefono: '',
  entrega: 'retiro',
  direccion: '',
  pago: 'Efectivo',
  notas: '',
};

function Opcion({ activo, onClick, children }: { activo: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" aria-pressed={activo} onClick={onClick} className={`${chip} ${activo ? chipActivo : chipInactivo}`}>
      {children}
    </button>
  );
}

export function CartDrawer() {
  const { lineas, total, cantidadTotal, abierto, cerrar, cambiarCantidad, quitar, vaciar } = useCart();
  const { config } = useConfig();
  const reduced = useReducedMotion();
  const [paso, setPaso] = useState<'carrito' | 'datos'>('carrito');
  const [datos, setDatos] = useState<DatosPedido>(DATOS_INICIALES);
  const [error, setError] = useState('');
  const [confirmarVaciar, setConfirmarVaciar] = useState(false);
  const [enviando, setEnviando] = useState(false);
  /** Pedido registrado: se guarda el link de WhatsApp porque el carrito se vacía. */
  const [registrado, setRegistrado] = useState<{ codigo: string; total: number; whatsapp: string } | null>(null);
  const cerrarRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!abierto) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    cerrarRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setRegistrado(null);
        cerrar();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
    };
  }, [abierto, cerrar]);

  // Si se vacía el carrito, se vuelve al primer paso
  useEffect(() => {
    if (lineas.length === 0) setPaso('carrito');
  }, [lineas.length]);

  const set = <K extends keyof DatosPedido>(k: K, v: DatosPedido[K]) => {
    setError('');
    setDatos((d) => ({ ...d, [k]: v }));
  };
  const hayReceta = lineas.some((l) => l.producto.requiereReceta);

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    if (enviando) return;
    if (!datos.nombre.trim()) return setError('Contanos tu nombre para preparar el pedido.');
    if (datos.entrega === 'envio' && !datos.direccion.trim()) return setError('Ingresá la dirección de envío.');
    setError('');
    setEnviando(true);
    const wa = config.contacto.whatsappNumero;
    try {
      const r = await fetch('/api/pedidos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: lineas.map((l) => ({ id: l.id, cantidad: l.cantidad })), datos }),
      });
      const d: { codigo?: string; total?: number; error?: string } = await r.json().catch(() => ({}));
      if (!r.ok || !d.codigo) {
        setError(d.error ?? 'No pudimos registrar el pedido. Podés mandarlo directo por WhatsApp.');
        return;
      }
      setRegistrado({
        codigo: d.codigo,
        total: d.total ?? total,
        whatsapp: buildPedidoWhatsappUrl(lineas, d.total ?? total, datos, wa, d.codigo),
      });
      vaciar();
      setDatos((prev) => ({ ...DATOS_INICIALES, nombre: prev.nombre, telefono: prev.telefono }));
    } catch {
      setError('Sin conexión. Podés mandar el pedido directo por WhatsApp.');
    } finally {
      setEnviando(false);
    }
  };

  const cerrarTodo = () => {
    setRegistrado(null);
    setConfirmarVaciar(false);
    cerrar();
  };

  return (
    <AnimatePresence>
      {abierto && (
        <motion.div
          className="fixed inset-0 z-[60] bg-pine-dark/45 backdrop-blur-[2px]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={cerrarTodo}
        >
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Carrito"
            onClick={(e) => e.stopPropagation()}
            initial={reduced ? { opacity: 0 } : { x: '100%' }}
            animate={reduced ? { opacity: 1 } : { x: 0 }}
            exit={reduced ? { opacity: 0 } : { x: '100%' }}
            transition={{ duration: 0.4, ease: SERENE_EASE }}
            className="absolute inset-y-0 right-0 flex w-full max-w-[440px] flex-col border-l border-pine/15 bg-cream"
          >
            <header className="flex items-center justify-between gap-3 border-b border-pine/15 px-5 py-4">
              <div className="flex items-center gap-2">
                {paso === 'datos' && !registrado && (
                  <button
                    type="button"
                    onClick={() => setPaso('carrito')}
                    aria-label="Volver al carrito"
                    className="grid h-9 w-9 place-items-center text-pine hover:bg-caramel/15"
                  >
                    <ArrowLeftIcon size={16} />
                  </button>
                )}
                <h2 className="font-editorial text-[28px] font-normal leading-none text-pine">
                  {registrado ? 'Pedido enviado' : paso === 'carrito' ? 'Tu carrito' : 'Tus datos'}
                </h2>
                {cantidadTotal > 0 && !registrado && (
                  <span className="grid h-5 min-w-5 place-items-center bg-pine px-1.5 text-[10.5px] font-medium text-cream">
                    {cantidadTotal}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1">
                {paso === 'carrito' && lineas.length > 0 && !registrado && (
                  <button
                    type="button"
                    onClick={() => setConfirmarVaciar(true)}
                    className="px-3 py-1.5 text-[12px] font-medium text-pine/70 hover:bg-caramel/15 hover:text-pine"
                  >
                    Vaciar
                  </button>
                )}
                <button
                  ref={cerrarRef}
                  type="button"
                  onClick={cerrarTodo}
                  aria-label="Cerrar carrito"
                  className="grid h-10 w-10 place-items-center border border-caramel text-pine hover:bg-caramel hover:text-on-caramel"
                >
                  <CloseIcon size={16} />
                </button>
              </div>
            </header>

            {confirmarVaciar && (
              <div role="alertdialog" aria-label="Confirmar vaciado" className="flex items-center justify-between gap-3 border-b border-caramel bg-caramel/15 px-5 py-3 text-[13px]">
                <span>¿Vaciar el carrito?</span>
                <span className="flex gap-2">
                  <button type="button" onClick={() => setConfirmarVaciar(false)} className="px-3 py-1 font-medium hover:underline">
                    No
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      vaciar();
                      setConfirmarVaciar(false);
                    }}
                    className="bg-pine px-3 py-1 font-medium text-cream hover:bg-pine-dark"
                  >
                    Sí, vaciar
                  </button>
                </span>
              </div>
            )}

            {!registrado && lineas.length > 0 && (
              <ol className="flex gap-2 px-5 pt-4 text-[10.5px] font-medium uppercase tracking-[0.14em]" aria-label="Pasos del pedido">
                {['Productos', 'Datos y envío'].map((p, i) => {
                  const activo = (i === 0 && paso === 'carrito') || (i === 1 && paso === 'datos');
                  return (
                    <li
                      key={p}
                      aria-current={activo ? 'step' : undefined}
                      className={`flex-1 border-t-2 pt-2 ${activo ? 'border-caramel text-pine' : 'border-pine/15 text-pine/55'}`}
                    >
                      {i + 1}. {p}
                    </li>
                  );
                })}
              </ol>
            )}

            {registrado ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
                <span className="grid h-16 w-16 place-items-center border border-caramel text-pine">
                  <CheckIcon size={30} />
                </span>
                <p className="font-editorial text-[34px] leading-none text-pine">¡Pedido recibido!</p>
                <p className="text-[14px] leading-relaxed text-pine/80">
                  Tu número de pedido es <strong className="font-semibold text-pine">#{registrado.codigo}</strong> por{' '}
                  <strong className="font-semibold text-pine">{formatARS(registrado.total)}</strong>. Te escribimos para confirmar stock y coordinar.
                </p>
                <a href={registrado.whatsapp} target="_blank" rel="noopener noreferrer" className={`${btnWhatsapp} w-full`}>
                  <WhatsAppIcon size={18} /> Avisar por WhatsApp
                </a>
                <button type="button" onClick={cerrarTodo} className={`${btnContorno} w-full`}>
                  Seguir mirando
                </button>
              </div>
            ) : lineas.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
                <span className="grid h-16 w-16 place-items-center border border-pine/20 text-pine/70">
                  <BagIcon size={30} />
                </span>
                <p className="font-editorial text-[30px] leading-none text-pine">Tu carrito está vacío</p>
                <p className="text-[13.5px] text-pine/75">Alimentos, farmacia, accesorios e higiene para tu mascota.</p>
                <Link to="/tienda" onClick={cerrar} className={btnPrimario}>
                  Ir a la tienda
                </Link>
              </div>
            ) : paso === 'carrito' ? (
              <>
                <ul className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
                  {lineas.map((l) => (
                    <li key={l.id} className="flex gap-3 border border-pine/15 p-3">
                      <ProductoVisual producto={l.producto} className="h-20 w-20 shrink-0" />
                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate text-[14px] font-medium leading-tight text-pine">{l.producto.nombre}</p>
                            <p className="truncate text-[11.5px] text-pine/65">
                              {l.producto.marca} · {l.producto.presentacion}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => quitar(l.id)}
                            aria-label={`Quitar ${l.producto.nombre}`}
                            className="grid h-8 w-8 shrink-0 place-items-center text-pine/60 hover:bg-caramel/15 hover:text-pine"
                          >
                            <TrashIcon size={15} />
                          </button>
                        </div>
                        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                          <QtyStepper
                            chico
                            nombre={l.producto.nombre}
                            cantidad={l.cantidad}
                            onRestar={() => cambiarCantidad(l.id, -1)}
                            onSumar={() => cambiarCantidad(l.id, 1)}
                          />
                          <span className="text-[14px] font-medium tabular-nums text-pine">{formatARS(l.subtotal)}</span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
                <footer className="space-y-3 border-t border-pine/15 px-5 py-4">
                  {hayReceta && (
                    <p className="border border-caramel bg-caramel/10 px-3.5 py-2.5 text-[12px] text-pine">
                      Hay productos con receta: traela al retirar o envianosla por WhatsApp.
                    </p>
                  )}
                  <div className="flex items-baseline justify-between">
                    <span className="text-[12px] uppercase tracking-[0.14em] text-pine/70">Total</span>
                    <span className="font-editorial text-[34px] leading-none tabular-nums text-pine">{formatARS(total)}</span>
                  </div>
                  <button type="button" onClick={() => setPaso('datos')} className={`${btnPrimario} w-full`}>
                    Continuar
                  </button>
                </footer>
              </>
            ) : (
              <form onSubmit={enviar} className="flex flex-1 flex-col overflow-hidden" noValidate>
                <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
                  <label className="block">
                    <span className={etiquetaCampo}>Nombre *</span>
                    <input
                      className={campo}
                      value={datos.nombre}
                      onChange={(e) => set('nombre', e.target.value)}
                      autoComplete="name"
                      placeholder="¿Cómo te llamás?"
                    />
                  </label>
                  <label className="block">
                    <span className={etiquetaCampo}>Teléfono</span>
                    <input
                      className={campo}
                      value={datos.telefono}
                      onChange={(e) => set('telefono', e.target.value)}
                      autoComplete="tel"
                      inputMode="tel"
                      placeholder="11 2345-6789"
                    />
                  </label>
                  <fieldset>
                    <legend className={etiquetaCampo}>Entrega</legend>
                    <div className="flex flex-wrap gap-2">
                      <Opcion activo={datos.entrega === 'retiro'} onClick={() => set('entrega', 'retiro')}>
                        Retiro en la clínica
                      </Opcion>
                      <Opcion activo={datos.entrega === 'envio'} onClick={() => set('entrega', 'envio')}>
                        Envío a domicilio
                      </Opcion>
                    </div>
                    <p className="mt-2 text-[12px] text-pine/65">
                      {datos.entrega === 'retiro'
                        ? `${CLINICA.direccion}, ${CLINICA.barrio} · te avisamos cuando esté listo.`
                        : 'Coordinamos el costo y horario de envío por WhatsApp.'}
                    </p>
                    {datos.entrega === 'envio' && (
                      <input
                        className={`${campo} mt-3`}
                        value={datos.direccion}
                        onChange={(e) => set('direccion', e.target.value)}
                        autoComplete="street-address"
                        placeholder="Calle, número, piso y barrio"
                        aria-label="Dirección de envío"
                      />
                    )}
                  </fieldset>
                  <fieldset>
                    <legend className={etiquetaCampo}>Medio de pago</legend>
                    <div className="flex flex-wrap gap-2">
                      {PAGOS.map((p) => (
                        <Opcion key={p} activo={datos.pago === p} onClick={() => set('pago', p)}>
                          {p}
                        </Opcion>
                      ))}
                    </div>
                  </fieldset>
                  <label className="block">
                    <span className={etiquetaCampo}>Notas (opcional)</span>
                    <textarea
                      className={`${campo} min-h-[80px] resize-y`}
                      value={datos.notas}
                      onChange={(e) => set('notas', e.target.value)}
                      placeholder="Horario preferido, indicaciones…"
                    />
                  </label>
                </div>
                <footer className="space-y-3 border-t border-pine/15 px-5 py-4">
                  {error && (
                    <p role="alert" className={avisoError}>
                      {error}
                    </p>
                  )}
                  <div className="flex items-baseline justify-between">
                    <span className="text-[12px] uppercase tracking-[0.14em] text-pine/70">Total</span>
                    <span className="font-editorial text-[34px] leading-none tabular-nums text-pine">{formatARS(total)}</span>
                  </div>
                  <button type="submit" disabled={enviando} aria-busy={enviando} className={`${btnPrimario} w-full`}>
                    {enviando ? 'Enviando…' : 'Confirmar pedido'}
                  </button>
                  {error && (
                    <a
                      href={buildPedidoWhatsappUrl(lineas, total, datos, config.contacto.whatsappNumero)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`${btnWhatsapp} w-full`}
                    >
                      <WhatsAppIcon size={18} /> Mandarlo por WhatsApp
                    </a>
                  )}
                </footer>
              </form>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
