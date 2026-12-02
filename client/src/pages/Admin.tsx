import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { LogoCarmen } from '../components/ui/LogoCarmen';
import { PlusIcon, TrashIcon } from '../components/ui/Icons';
import { avisoError, btnContorno, btnPrimario, campo, chip, chipActivo, chipInactivo, etiquetaCampo } from '../components/ui/estilos';
import { useConfig } from '../lib/ConfigContext';
import type { AppConfig, Franja, ServicioTurno } from '../lib/config';
import { CATEGORIAS, formatARS, sinAcentos, type CategoriaId, type Especie, type Producto } from '../lib/productos';
import { DIAS, formatearFecha } from '../lib/tiempo';

/* ───────────── Acceso a la API de administración ───────────── */

const TOKEN_KEY = 'carmen-admin-token';

class SesionVencida extends Error {}

async function api<T>(ruta: string, token: string, init: RequestInit = {}): Promise<T> {
  const r = await fetch(`/api/admin/${ruta}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}`, ...init.headers },
  });
  const d = (await r.json().catch(() => ({}))) as T & { error?: string };
  if (r.status === 401) throw new SesionVencida(d.error);
  if (!r.ok) throw new Error(d.error ?? 'No se pudo completar la operación.');
  return d;
}

/* ───────────── Tipos de los registros que lista el servidor ───────────── */

interface TurnoReg {
  codigo: string;
  servicioNombre?: string;
  servicioId: string;
  fecha: string;
  hora: string;
  duracion: number;
  nombre: string;
  telefono: string;
  email: string;
  mascota: string;
  especie: string;
  notas: string;
  estado: 'pendiente' | 'confirmado' | 'cancelado';
  creadoEn: string;
}

interface PedidoReg {
  codigo: string;
  nombre: string;
  telefono: string;
  entrega: 'retiro' | 'envio';
  direccion: string;
  pago: string;
  notas: string;
  lineas: { id: string; nombre: string; cantidad: number; subtotal: number; requiereReceta?: boolean }[];
  total: number;
  estado: 'nuevo' | 'confirmado' | 'entregado' | 'cancelado';
  creadoEn: string;
}

type TabId = 'turnos' | 'pedidos' | 'productos' | 'servicios' | 'horarios' | 'faqs' | 'contacto';
const TABS: { id: TabId; label: string; edita: boolean }[] = [
  { id: 'turnos', label: 'Turnos reservados', edita: false },
  { id: 'pedidos', label: 'Pedidos de la tienda', edita: false },
  { id: 'productos', label: 'Productos y precios', edita: true },
  { id: 'servicios', label: 'Servicios con turno', edita: true },
  { id: 'horarios', label: 'Horarios', edita: true },
  { id: 'faqs', label: 'Preguntas frecuentes', edita: true },
  { id: 'contacto', label: 'Contacto y redes', edita: true },
];

const ESTADO_ESTILO: Record<string, string> = {
  pendiente: 'border-caramel bg-caramel/15',
  nuevo: 'border-caramel bg-caramel/15',
  confirmado: 'border-pine bg-pine text-cream',
  entregado: 'border-pine bg-pine text-cream',
  cancelado: 'border-pine/25 bg-pine/5 text-pine/55 line-through',
};

const Estado = ({ valor }: { valor: string }) => (
  <span className={`inline-flex border px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.12em] ${ESTADO_ESTILO[valor] ?? ''}`}>{valor}</span>
);

const idNuevo = (prefijo: string) => `${prefijo}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;

/* ───────────── Pantalla de ingreso ───────────── */

function Login({ onEntrar }: { onEntrar: (token: string) => void }) {
  const [clave, setClave] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    setEnviando(true);
    setError('');
    try {
      const r = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: clave }),
      });
      const d: { token?: string; error?: string } = await r.json().catch(() => ({}));
      if (!r.ok || !d.token) setError(d.error ?? 'No se pudo ingresar.');
      else onEntrar(d.token);
    } catch {
      setError('No hay conexión con el servidor.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-md items-center px-5 py-16">
      <form onSubmit={enviar} className="w-full border border-pine/20 bg-oat p-8">
        <div className="flex items-center gap-3 text-pine">
          <LogoCarmen className="h-12" />
          <div>
            <h1 className="font-editorial text-[30px] leading-none">Administración</h1>
            <p className="mt-1 text-[10px] font-medium uppercase tracking-[0.18em] text-pine/65">Centro Veterinario del Carmen</p>
          </div>
        </div>
        <label className="mt-8 block">
          <span className={etiquetaCampo}>Contraseña</span>
          <input type="password" className={campo} value={clave} onChange={(e) => setClave(e.target.value)} autoComplete="current-password" autoFocus required />
        </label>
        {error && (
          <p role="alert" className={`${avisoError} mt-4`}>
            {error}
          </p>
        )}
        <button type="submit" disabled={enviando || !clave} className={`${btnPrimario} mt-6 w-full`}>
          {enviando ? 'Ingresando…' : 'Ingresar al panel'}
        </button>
        <Link to="/" className="mt-5 block text-center text-[12px] text-pine/70 underline-offset-4 hover:underline">
          ← Volver al sitio
        </Link>
      </form>
    </div>
  );
}

/* ───────────── Listados (solo lectura + cambio de estado) ───────────── */

function useListado<T>(ruta: string, clave: string, token: string, onVencida: () => void) {
  const [items, setItems] = useState<T[] | null>(null);
  const [error, setError] = useState('');

  const cargar = useCallback(async () => {
    setError('');
    try {
      const d = await api<Record<string, T[]>>(ruta, token);
      setItems(d[clave]);
    } catch (e) {
      if (e instanceof SesionVencida) onVencida();
      else setError((e as Error).message);
    }
  }, [ruta, clave, token, onVencida]);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  return { items, setItems, error, cargar };
}

const Vacio = ({ children }: { children: ReactNode }) => <p className="border border-pine/15 bg-oat px-5 py-10 text-center text-[13.5px] text-pine/70">{children}</p>;

function TurnosTab({ token, onVencida }: { token: string; onVencida: () => void }) {
  const { items, setItems, error, cargar } = useListado<TurnoReg>('turnos', 'turnos', token, onVencida);
  const [verPasados, setVerPasados] = useState(false);
  const hoy = new Date().toISOString().slice(0, 10);

  const cambiar = async (codigo: string, estado: TurnoReg['estado']) => {
    try {
      const d = await api<{ turno: TurnoReg }>(`turnos/${codigo}`, token, { method: 'PATCH', body: JSON.stringify({ estado }) });
      setItems((prev) => prev?.map((t) => (t.codigo === codigo ? d.turno : t)) ?? prev);
    } catch (e) {
      if (e instanceof SesionVencida) onVencida();
      else alert((e as Error).message);
    }
  };

  const visibles = (items ?? []).filter((t) => verPasados || t.fecha >= hoy);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[13px] text-pine/70">{items ? `${visibles.length} turnos` : 'Cargando…'}</p>
        <div className="flex gap-2">
          <button type="button" onClick={() => setVerPasados((v) => !v)} aria-pressed={verPasados} className={`${chip} ${verPasados ? chipActivo : chipInactivo}`}>
            Incluir pasados
          </button>
          <button type="button" onClick={() => void cargar()} className={`${chip} ${chipInactivo}`}>
            Actualizar
          </button>
        </div>
      </div>
      {error && <p className={`${avisoError} mt-4`}>{error}</p>}
      <ul className="mt-4 space-y-3">
        {visibles.map((t) => (
          <li key={t.codigo} className="border border-pine/15 p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-editorial text-[24px] leading-tight text-pine first-letter:uppercase">
                  {formatearFecha(t.fecha)} · {t.hora} hs
                </p>
                <p className="mt-1 text-[13px] text-pine/75">
                  {t.servicioNombre ?? t.servicioId} · {t.duracion} min · #{t.codigo}
                </p>
              </div>
              <Estado valor={t.estado} />
            </div>
            <p className="mt-3 text-[13.5px] text-pine">
              <strong className="font-medium">{t.mascota}</strong> ({t.especie}) · {t.nombre} ·{' '}
              <a href={`tel:${t.telefono}`} className="underline underline-offset-4">
                {t.telefono}
              </a>
              {t.email && <> · {t.email}</>}
            </p>
            {t.notas && <p className="mt-2 border-l-2 border-caramel pl-3 text-[13px] text-pine/75">{t.notas}</p>}
            <div className="mt-4 flex flex-wrap gap-2">
              {t.estado !== 'confirmado' && (
                <button type="button" onClick={() => void cambiar(t.codigo, 'confirmado')} className={`${chip} ${chipInactivo}`}>
                  Confirmar
                </button>
              )}
              {t.estado !== 'pendiente' && (
                <button type="button" onClick={() => void cambiar(t.codigo, 'pendiente')} className={`${chip} ${chipInactivo}`}>
                  Marcar pendiente
                </button>
              )}
              {t.estado !== 'cancelado' && (
                <button type="button" onClick={() => void cambiar(t.codigo, 'cancelado')} className={`${chip} ${chipInactivo}`}>
                  Cancelar (libera el horario)
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
      {items && visibles.length === 0 && <div className="mt-4"><Vacio>No hay turnos para mostrar.</Vacio></div>}
    </div>
  );
}

function PedidosTab({ token, onVencida }: { token: string; onVencida: () => void }) {
  const { items, setItems, error, cargar } = useListado<PedidoReg>('pedidos', 'pedidos', token, onVencida);

  const cambiar = async (codigo: string, estado: PedidoReg['estado']) => {
    try {
      const d = await api<{ pedido: PedidoReg }>(`pedidos/${codigo}`, token, { method: 'PATCH', body: JSON.stringify({ estado }) });
      setItems((prev) => prev?.map((p) => (p.codigo === codigo ? d.pedido : p)) ?? prev);
    } catch (e) {
      if (e instanceof SesionVencida) onVencida();
      else alert((e as Error).message);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <p className="text-[13px] text-pine/70">{items ? `${items.length} pedidos` : 'Cargando…'}</p>
        <button type="button" onClick={() => void cargar()} className={`${chip} ${chipInactivo}`}>
          Actualizar
        </button>
      </div>
      {error && <p className={`${avisoError} mt-4`}>{error}</p>}
      <ul className="mt-4 space-y-3">
        {(items ?? []).map((p) => (
          <li key={p.codigo} className="border border-pine/15 p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-editorial text-[24px] leading-tight text-pine">
                  #{p.codigo} · {formatARS(p.total)}
                </p>
                <p className="mt-1 text-[12.5px] text-pine/70">{new Date(p.creadoEn).toLocaleString('es-AR')}</p>
              </div>
              <Estado valor={p.estado} />
            </div>
            <p className="mt-3 text-[13.5px] text-pine">
              <strong className="font-medium">{p.nombre}</strong>
              {p.telefono && <> · {p.telefono}</>} · {p.entrega === 'envio' ? `Envío a ${p.direccion}` : 'Retiro en la clínica'} · {p.pago}
            </p>
            <ul className="mt-3 divide-y divide-pine/10 border-y border-pine/10 text-[13px]">
              {p.lineas.map((l) => (
                <li key={l.id} className="flex justify-between gap-4 py-1.5">
                  <span>
                    {l.cantidad} × {l.nombre}
                    {l.requiereReceta && <span className="ml-2 text-[11px] text-caramel-hover">(receta)</span>}
                  </span>
                  <span className="tabular-nums">{formatARS(l.subtotal)}</span>
                </li>
              ))}
            </ul>
            {p.notas && <p className="mt-2 border-l-2 border-caramel pl-3 text-[13px] text-pine/75">{p.notas}</p>}
            <div className="mt-4 flex flex-wrap gap-2">
              {(['nuevo', 'confirmado', 'entregado', 'cancelado'] as const)
                .filter((e) => e !== p.estado)
                .map((e) => (
                  <button key={e} type="button" onClick={() => void cambiar(p.codigo, e)} className={`${chip} ${chipInactivo} capitalize`}>
                    Marcar {e}
                  </button>
                ))}
            </div>
          </li>
        ))}
      </ul>
      {items && items.length === 0 && <div className="mt-4"><Vacio>Todavía no hay pedidos.</Vacio></div>}
    </div>
  );
}

/* ───────────── Editores de configuración ───────────── */

interface EditorProps {
  draft: AppConfig;
  cambiar: (fn: (c: AppConfig) => AppConfig) => void;
}

const Campo = ({ label, children, className = '' }: { label: string; children: ReactNode; className?: string }) => (
  <label className={`block ${className}`}>
    <span className={etiquetaCampo}>{label}</span>
    {children}
  </label>
);

function ProductosTab({ draft, cambiar }: EditorProps) {
  const [filtro, setFiltro] = useState('');
  const q = sinAcentos(filtro.trim());
  const visibles = draft.productos.filter((p) => !q || sinAcentos(`${p.nombre} ${p.marca}`).includes(q));

  const editar = (id: string, patch: Partial<Producto>) =>
    cambiar((c) => ({ ...c, productos: c.productos.map((p) => (p.id === id ? { ...p, ...patch } : p)) }));

  const agregar = () =>
    cambiar((c) => ({
      ...c,
      productos: [
        { id: idNuevo('producto'), nombre: 'Nuevo producto', marca: '', categoria: 'alimentos', especie: 'ambos', presentacion: '', descripcion: '', precio: 0 },
        ...c.productos,
      ],
    }));

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <input value={filtro} onChange={(e) => setFiltro(e.target.value)} placeholder="Buscar producto o marca…" aria-label="Buscar producto" className={`${campo} max-w-sm`} />
        <button type="button" onClick={agregar} className={btnContorno}>
          <PlusIcon size={14} /> Agregar producto
        </button>
      </div>
      <p className="mt-3 text-[12.5px] text-pine/65">Los precios son de ejemplo hasta que los cargues. Los cambios se aplican al sitio cuando tocás “Guardar cambios”.</p>
      <ul className="mt-5 space-y-3">
        {visibles.map((p) => (
          <li key={p.id} className="border border-pine/15 p-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Campo label="Nombre" className="lg:col-span-2">
                <input className={campo} value={p.nombre} onChange={(e) => editar(p.id, { nombre: e.target.value })} />
              </Campo>
              <Campo label="Marca">
                <input className={campo} value={p.marca} onChange={(e) => editar(p.id, { marca: e.target.value })} />
              </Campo>
              <Campo label="Precio (ARS)">
                <input
                  className={campo}
                  type="number"
                  min={0}
                  step={100}
                  value={Number.isFinite(p.precio) ? p.precio : 0}
                  onChange={(e) => editar(p.id, { precio: Math.max(0, Number(e.target.value)) })}
                />
              </Campo>
              <Campo label="Presentación">
                <input className={campo} value={p.presentacion} onChange={(e) => editar(p.id, { presentacion: e.target.value })} />
              </Campo>
              <Campo label="Categoría">
                <select className={campo} value={p.categoria} onChange={(e) => editar(p.id, { categoria: e.target.value as CategoriaId })}>
                  {CATEGORIAS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre}
                    </option>
                  ))}
                </select>
              </Campo>
              <Campo label="Especie">
                <select className={campo} value={p.especie} onChange={(e) => editar(p.id, { especie: e.target.value as Especie })}>
                  <option value="ambos">Perros y gatos</option>
                  <option value="perro">Perros</option>
                  <option value="gato">Gatos</option>
                </select>
              </Campo>
              <Campo label="Imagen (ruta o URL)">
                <input className={campo} value={p.imagen ?? ''} onChange={(e) => editar(p.id, { imagen: e.target.value })} placeholder="/productos/foto.jpg" />
              </Campo>
              <Campo label="Descripción" className="sm:col-span-2 lg:col-span-4">
                <input className={campo} value={p.descripcion} onChange={(e) => editar(p.id, { descripcion: e.target.value })} />
              </Campo>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-5 text-[13px] text-pine">
                <label className="inline-flex items-center gap-2">
                  <input type="checkbox" className="h-4 w-4 accent-pine" checked={!!p.destacado} onChange={(e) => editar(p.id, { destacado: e.target.checked })} />
                  Recomendado (aparece en la home)
                </label>
                <label className="inline-flex items-center gap-2">
                  <input type="checkbox" className="h-4 w-4 accent-pine" checked={!!p.requiereReceta} onChange={(e) => editar(p.id, { requiereReceta: e.target.checked })} />
                  Requiere receta
                </label>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (confirm(`¿Eliminar "${p.nombre}"?`)) cambiar((c) => ({ ...c, productos: c.productos.filter((x) => x.id !== p.id) }));
                }}
                aria-label={`Eliminar ${p.nombre}`}
                className="inline-flex items-center gap-1.5 text-[12px] font-medium text-pine/70 hover:text-pine"
              >
                <TrashIcon size={15} /> Eliminar
              </button>
            </div>
          </li>
        ))}
      </ul>
      {visibles.length === 0 && <div className="mt-4"><Vacio>No hay productos que coincidan.</Vacio></div>}
    </div>
  );
}

function ServiciosTab({ draft, cambiar }: EditorProps) {
  const editar = (id: string, patch: Partial<ServicioTurno>) =>
    cambiar((c) => ({ ...c, serviciosTurno: c.serviciosTurno.map((s) => (s.id === id ? { ...s, ...patch } : s)) }));

  return (
    <div>
      <button
        type="button"
        onClick={() =>
          cambiar((c) => ({
            ...c,
            serviciosTurno: [...c.serviciosTurno, { id: idNuevo('servicio'), nombre: 'Nuevo servicio', descripcion: '', duracion: 30, precioDesde: null }],
          }))
        }
        className={btnContorno}
      >
        <PlusIcon size={14} /> Agregar servicio
      </button>
      <ul className="mt-5 space-y-3">
        {draft.serviciosTurno.map((s) => (
          <li key={s.id} className="border border-pine/15 p-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Campo label="Servicio" className="lg:col-span-2">
                <input className={campo} value={s.nombre} onChange={(e) => editar(s.id, { nombre: e.target.value })} />
              </Campo>
              <Campo label="Duración (min)">
                <input className={campo} type="number" min={15} step={15} value={s.duracion} onChange={(e) => editar(s.id, { duracion: Number(e.target.value) })} />
              </Campo>
              <Campo label="Precio desde (vacío = a cotizar)">
                <input
                  className={campo}
                  type="number"
                  min={0}
                  step={500}
                  value={s.precioDesde ?? ''}
                  onChange={(e) => editar(s.id, { precioDesde: e.target.value === '' ? null : Number(e.target.value) })}
                />
              </Campo>
              <Campo label="Descripción" className="sm:col-span-2 lg:col-span-4">
                <input className={campo} value={s.descripcion} onChange={(e) => editar(s.id, { descripcion: e.target.value })} />
              </Campo>
            </div>
            <div className="mt-3 text-right">
              <button
                type="button"
                disabled={draft.serviciosTurno.length <= 1}
                onClick={() => {
                  if (confirm(`¿Eliminar "${s.nombre}"? Los turnos ya reservados se conservan.`)) {
                    cambiar((c) => ({ ...c, serviciosTurno: c.serviciosTurno.filter((x) => x.id !== s.id) }));
                  }
                }}
                className="inline-flex items-center gap-1.5 text-[12px] font-medium text-pine/70 hover:text-pine disabled:opacity-40"
              >
                <TrashIcon size={15} /> Eliminar
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function HorariosTab({ draft, cambiar }: EditorProps) {
  const setDia = (dia: number, fn: (f: Franja[]) => Franja[]) =>
    cambiar((c) => ({ ...c, horarios: c.horarios.map((f, i) => (i === dia ? fn(f) : f)) }));

  return (
    <div>
      <p className="text-[12.5px] text-pine/65">
        Definen cuándo se puede reservar y el estado “Abierto / Cerrado”. Un día sin franjas figura como cerrado. Podés cargar dos franjas por día (mañana y tarde).
      </p>
      <ul className="mt-5 divide-y divide-pine/15 border border-pine/15">
        {[1, 2, 3, 4, 5, 6, 0].map((dia) => {
          const franjas = draft.horarios[dia] ?? [];
          return (
            <li key={dia} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
              <p className="w-28 shrink-0 font-editorial text-[22px] text-pine">{DIAS[dia]}</p>
              <div className="flex flex-1 flex-wrap items-center gap-3">
                {franjas.length === 0 && <span className="text-[13px] text-pine/60">Cerrado</span>}
                {franjas.map(([a, c], i) => (
                  <span key={i} className="inline-flex items-center gap-2">
                    <input
                      type="time"
                      aria-label={`${DIAS[dia]} apertura ${i + 1}`}
                      className={`${campo} w-[120px] py-2`}
                      value={a}
                      onChange={(e) => setDia(dia, (f) => f.map((x, j) => (j === i ? [e.target.value, x[1]] : x)))}
                    />
                    <span aria-hidden="true">a</span>
                    <input
                      type="time"
                      aria-label={`${DIAS[dia]} cierre ${i + 1}`}
                      className={`${campo} w-[120px] py-2`}
                      value={c}
                      onChange={(e) => setDia(dia, (f) => f.map((x, j) => (j === i ? [x[0], e.target.value] : x)))}
                    />
                    <button type="button" aria-label="Quitar franja" onClick={() => setDia(dia, (f) => f.filter((_, j) => j !== i))} className="grid h-9 w-9 place-items-center text-pine/60 hover:text-pine">
                      <TrashIcon size={15} />
                    </button>
                  </span>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setDia(dia, (f) => [...f, f.length ? [f[f.length - 1][1], '20:00'] : ['09:00', '12:00']])}
                className={`${chip} ${chipInactivo} self-start`}
              >
                <PlusIcon size={13} className="mr-1" /> Franja
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function FaqsTab({ draft, cambiar }: EditorProps) {
  return (
    <div>
      <button type="button" onClick={() => cambiar((c) => ({ ...c, faqs: [...c.faqs, { pregunta: 'Nueva pregunta', respuesta: '' }] }))} className={btnContorno}>
        <PlusIcon size={14} /> Agregar pregunta
      </button>
      <ul className="mt-5 space-y-3">
        {draft.faqs.map((f, i) => (
          <li key={i} className="border border-pine/15 p-4">
            <Campo label="Pregunta">
              <input className={campo} value={f.pregunta} onChange={(e) => cambiar((c) => ({ ...c, faqs: c.faqs.map((x, j) => (j === i ? { ...x, pregunta: e.target.value } : x)) }))} />
            </Campo>
            <Campo label="Respuesta" className="mt-4">
              <textarea className={`${campo} min-h-[90px] resize-y`} value={f.respuesta} onChange={(e) => cambiar((c) => ({ ...c, faqs: c.faqs.map((x, j) => (j === i ? { ...x, respuesta: e.target.value } : x)) }))} />
            </Campo>
            <div className="mt-3 flex items-center justify-between">
              <span className="flex gap-2">
                <button type="button" disabled={i === 0} onClick={() => cambiar((c) => ({ ...c, faqs: mover(c.faqs, i, -1) }))} className={`${chip} ${chipInactivo}`} aria-label="Subir">
                  ↑
                </button>
                <button type="button" disabled={i === draft.faqs.length - 1} onClick={() => cambiar((c) => ({ ...c, faqs: mover(c.faqs, i, 1) }))} className={`${chip} ${chipInactivo}`} aria-label="Bajar">
                  ↓
                </button>
              </span>
              <button type="button" onClick={() => cambiar((c) => ({ ...c, faqs: c.faqs.filter((_, j) => j !== i) }))} className="inline-flex items-center gap-1.5 text-[12px] font-medium text-pine/70 hover:text-pine">
                <TrashIcon size={15} /> Eliminar
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function mover<T>(lista: T[], i: number, delta: number): T[] {
  const j = i + delta;
  if (j < 0 || j >= lista.length) return lista;
  const copia = [...lista];
  [copia[i], copia[j]] = [copia[j], copia[i]];
  return copia;
}

function ContactoTab({ draft, cambiar }: EditorProps) {
  const set = (k: keyof AppConfig['contacto'], v: string) => cambiar((c) => ({ ...c, contacto: { ...c.contacto, [k]: v } }));
  const c = draft.contacto;
  return (
    <div className="grid max-w-2xl grid-cols-1 gap-5 sm:grid-cols-2">
      <Campo label="WhatsApp (solo números, con código de país)">
        <input className={campo} inputMode="numeric" value={c.whatsappNumero} onChange={(e) => set('whatsappNumero', e.target.value.replace(/\D/g, ''))} placeholder="5491140894150" />
      </Campo>
      <Campo label="Teléfono (como se muestra)">
        <input className={campo} value={c.telefonoDisplay} onChange={(e) => set('telefonoDisplay', e.target.value)} />
      </Campo>
      <Campo label="Email" className="sm:col-span-2">
        <input className={campo} type="email" value={c.email} onChange={(e) => set('email', e.target.value)} />
      </Campo>
      <Campo label="Dirección" className="sm:col-span-2">
        <input className={campo} value={c.direccion} onChange={(e) => set('direccion', e.target.value)} />
      </Campo>
      <Campo label="Instagram (URL)">
        <input className={campo} value={c.instagramUrl} onChange={(e) => set('instagramUrl', e.target.value)} placeholder="https://instagram.com/…" />
      </Campo>
      <Campo label="Facebook (URL)">
        <input className={campo} value={c.facebookUrl} onChange={(e) => set('facebookUrl', e.target.value)} placeholder="https://facebook.com/…" />
      </Campo>
    </div>
  );
}

/* ───────────── Panel ───────────── */

function Panel({ token, onSalir }: { token: string; onSalir: () => void }) {
  const { config, actualizar } = useConfig();
  const [tab, setTab] = useState<TabId>('turnos');
  const [draft, setDraft] = useState<AppConfig>(config);
  const [guardado, setGuardado] = useState<AppConfig>(config);
  const [estado, setEstado] = useState<{ tipo: 'ok' | 'error'; texto: string } | null>(null);
  const [guardando, setGuardando] = useState(false);

  // La configuración llega del servidor un instante después de abrir la página: se toma la primera versión recibida.
  const [inicial, setInicial] = useState(true);
  useEffect(() => {
    if (inicial) {
      setDraft(config);
      setGuardado(config);
    }
  }, [config, inicial]);

  const cambiar = useCallback((fn: (c: AppConfig) => AppConfig) => {
    setInicial(false);
    setEstado(null);
    setDraft(fn);
  }, []);

  const sinGuardar = useMemo(() => JSON.stringify(draft) !== JSON.stringify(guardado), [draft, guardado]);

  useEffect(() => {
    if (!sinGuardar) return;
    const aviso = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', aviso);
    return () => window.removeEventListener('beforeunload', aviso);
  }, [sinGuardar]);

  const guardar = async () => {
    setGuardando(true);
    setEstado(null);
    try {
      const d = await api<{ config: AppConfig }>('config', token, { method: 'PUT', body: JSON.stringify(draft) });
      actualizar(d.config);
      setDraft(d.config);
      setGuardado(d.config);
      setEstado({ tipo: 'ok', texto: 'Cambios guardados: ya se ven en el sitio.' });
    } catch (e) {
      if (e instanceof SesionVencida) return onSalir();
      setEstado({ tipo: 'error', texto: (e as Error).message });
    } finally {
      setGuardando(false);
    }
  };

  const descartar = () => {
    setDraft(guardado);
    setEstado(null);
  };

  const exportar = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'carmen-configuracion.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const actual = TABS.find((t) => t.id === tab)!;
  const editor: EditorProps = { draft, cambiar };

  return (
    <div className="min-h-screen bg-cream">
      <header className="sticky top-0 z-30 border-b border-pine/15 bg-cream/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-[5.6%]">
          <div className="flex items-center gap-3 text-pine">
            <LogoCarmen className="h-11" />
            <div>
              <h1 className="font-editorial text-[26px] leading-none">Administración</h1>
              <p className="mt-1 text-[9px] font-medium uppercase tracking-[0.2em] text-pine/65">Centro Veterinario del Carmen</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {sinGuardar && <span className="mr-1 text-[12px] font-medium text-caramel-hover">Cambios sin guardar</span>}
            {sinGuardar && (
              <button type="button" onClick={descartar} className={`${btnContorno} min-h-[44px]`}>
                Descartar
              </button>
            )}
            <button type="button" onClick={() => void guardar()} disabled={!sinGuardar || guardando} className={`${btnPrimario} min-h-[44px]`}>
              {guardando ? 'Guardando…' : 'Guardar cambios'}
            </button>
            <Link to="/" className={`${btnContorno} min-h-[44px]`}>
              Ver sitio
            </Link>
            <button type="button" onClick={onSalir} className={`${chip} ${chipInactivo} min-h-[44px]`}>
              Salir
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-8 px-5 py-8 sm:px-[5.6%] lg:grid-cols-12">
        <nav aria-label="Secciones del panel" className="no-scrollbar flex gap-2 overflow-x-auto pb-1 lg:col-span-3 lg:flex-col lg:gap-0 lg:border-y lg:border-pine/15 lg:pb-0">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-current={tab === t.id ? 'page' : undefined}
              onClick={() => setTab(t.id)}
              className={`min-h-[46px] shrink-0 border px-4 text-left text-[13px] font-medium transition-colors lg:border-0 lg:border-b lg:border-pine/15 lg:last:border-b-0 ${
                tab === t.id ? 'border-pine bg-pine text-cream' : 'border-pine/25 text-pine hover:bg-caramel/15'
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>

        <section className="lg:col-span-9" aria-label={actual.label}>
          <h2 className="font-editorial text-[clamp(1.7rem,2.55vw,2.21rem)] leading-tight text-pine">{actual.label}</h2>
          {estado && (
            <p role="status" className={`${estado.tipo === 'error' ? avisoError : 'border border-pine/25 bg-sage/30 px-4 py-3 text-[13px] font-medium text-pine'} mt-4`}>
              {estado.texto}
            </p>
          )}
          <div className="mt-6">
            {tab === 'turnos' && <TurnosTab token={token} onVencida={onSalir} />}
            {tab === 'pedidos' && <PedidosTab token={token} onVencida={onSalir} />}
            {tab === 'productos' && <ProductosTab {...editor} />}
            {tab === 'servicios' && <ServiciosTab {...editor} />}
            {tab === 'horarios' && <HorariosTab {...editor} />}
            {tab === 'faqs' && <FaqsTab {...editor} />}
            {tab === 'contacto' && <ContactoTab {...editor} />}
          </div>
          {actual.edita && (
            <div className="mt-10 border-t border-pine/15 pt-5">
              <button type="button" onClick={exportar} className="text-[12px] font-medium text-pine/70 underline underline-offset-4 hover:text-pine">
                Descargar copia de la configuración (JSON)
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default function Admin() {
  const [token, setToken] = useState<string | null>(() => sessionStorage.getItem(TOKEN_KEY));
  const [verificado, setVerificado] = useState(false);

  useEffect(() => {
    document.title = 'Administración — Centro Veterinario del Carmen';
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);
    return () => meta.remove();
  }, []);

  const salir = useCallback(() => {
    if (token) void fetch('/api/admin/logout', { method: 'POST', headers: { Authorization: `Bearer ${token}` } }).catch(() => undefined);
    sessionStorage.removeItem(TOKEN_KEY);
    setToken(null);
  }, [token]);

  // Verifica que el token guardado siga vigente (el servidor puede haberse reiniciado).
  useEffect(() => {
    if (!token) return setVerificado(true);
    api('sesion', token)
      .then(() => setVerificado(true))
      .catch(() => {
        sessionStorage.removeItem(TOKEN_KEY);
        setToken(null);
        setVerificado(true);
      });
  }, [token]);

  if (!verificado) return <p className="p-10 text-sm text-pine/70">Verificando sesión…</p>;
  if (!token) {
    return (
      <Login
        onEntrar={(t) => {
          sessionStorage.setItem(TOKEN_KEY, t);
          setVerificado(false);
          setToken(t);
        }}
      />
    );
  }
  return <Panel token={token} onSalir={salir} />;
}
