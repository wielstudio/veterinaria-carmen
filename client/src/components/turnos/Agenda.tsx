import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CLINICA, buildWhatsappUrl } from '../../data/clinica';
import { useConfig } from '../../lib/ConfigContext';
import { formatARS } from '../../lib/productos';
import { ahoraEnClinica, formatearFecha, franjasDelDia, type AhoraClinica } from '../../lib/tiempo';
import {
  ESPECIES_MASCOTA,
  estaLibre,
  getServicioTurno,
  horariosDelDia,
  proximosDias,
  validarTurno,
  type Ocupado,
  type SolicitudTurno,
} from '../../lib/turnos';
import { SERENE_EASE } from '../ui/Reveal';
import { ArrowLeftIcon, CalendarIcon, CheckIcon, WhatsAppIcon } from '../ui/Icons';
import { avisoError, btnContorno, btnPrimario, btnWhatsapp, campo, chip, chipActivo, chipInactivo, etiquetaCampo } from '../ui/estilos';

type Paso = 0 | 1 | 2 | 3;
const PASOS = ['Servicio', 'Día y hora', 'Tus datos', 'Confirmar'];

const VACIO: SolicitudTurno = {
  servicioId: '',
  fecha: '',
  hora: '',
  nombre: '',
  telefono: '',
  email: '',
  mascota: '',
  especie: 'Perro',
  notas: '',
};

export function Agenda() {
  const { config } = useConfig();
  const { serviciosTurno, horarios } = config;
  const reduced = useReducedMotion();
  const [params] = useSearchParams();
  const servParam = params.get('servicio');

  const [paso, setPaso] = useState<Paso>(0);
  const [s, setS] = useState<SolicitudTurno>(VACIO);
  const [ahora, setAhora] = useState<AhoraClinica | null>(null);
  const [ocupados, setOcupados] = useState<Ocupado[]>([]);
  const [enviando, setEnviando] = useState(false);
  const [recarga, setRecarga] = useState(0);
  const [error, setError] = useState('');
  const [confirmado, setConfirmado] = useState<{ codigo: string; solicitud: SolicitudTurno } | null>(null);

  // "Hoy" se calcula en el cliente, en la hora de Buenos Aires.
  useEffect(() => setAhora(ahoraEnClinica()), []);

  // ?servicio=… (viene del chat, de la home o de los servicios) salta directo al paso del día.
  useEffect(() => {
    const valido = getServicioTurno(serviciosTurno, servParam);
    if (valido) {
      setS((p) => (p.servicioId === valido.id ? p : { ...p, servicioId: valido.id, fecha: '', hora: '' }));
      setPaso((p) => (p === 0 ? 1 : p));
    }
  }, [servParam, serviciosTurno]);

  const servicio = getServicioTurno(serviciosTurno, s.servicioId);
  const dias = useMemo(() => (ahora ? proximosDias(ahora) : []), [ahora]);

  // Primer día con horarios disponibles, preseleccionado al entrar al paso 2.
  useEffect(() => {
    if (!ahora || !servicio || s.fecha) return;
    const primero = dias.find((d) => horariosDelDia(d, servicio.duracion, horarios, ahora).length > 0);
    if (primero) setS((p) => ({ ...p, fecha: primero }));
  }, [ahora, servicio, dias, s.fecha, horarios]);

  const lista = useMemo(() => {
    if (!ahora || !servicio || !s.fecha) return [];
    return horariosDelDia(s.fecha, servicio.duracion, horarios, ahora).map((h) => ({
      hora: h,
      libre: estaLibre(h, servicio.duracion, ocupados),
    }));
  }, [ahora, servicio, s.fecha, ocupados, horarios]);

  // Horarios ya tomados del día elegido (se consulta a la API).
  useEffect(() => {
    if (!s.fecha) return;
    const ctrl = new AbortController();
    setOcupados([]);
    fetch(`/api/turnos/disponibilidad?fecha=${s.fecha}`, { signal: ctrl.signal, cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : { ocupados: [] }))
      .then((d: { ocupados?: Ocupado[] }) => setOcupados(d.ocupados ?? []))
      .catch(() => undefined);
    return () => ctrl.abort();
  }, [s.fecha, recarga]);

  // Si el horario elegido quedó ocupado, se deselecciona.
  useEffect(() => {
    if (s.hora && servicio && !estaLibre(s.hora, servicio.duracion, ocupados)) setS((p) => ({ ...p, hora: '' }));
  }, [ocupados, s.hora, servicio]);

  const set = <K extends keyof SolicitudTurno>(k: K, v: SolicitudTurno[K]) => {
    setError('');
    setS((p) => ({ ...p, [k]: v }));
  };

  const irA = (p: Paso) => {
    setError('');
    setPaso(p);
    document.getElementById('agenda')?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  };

  const validarDatos = () => {
    const e = validarTurno(s, config, ahora ?? undefined);
    if (e) {
      setError(e);
      return false;
    }
    return true;
  };

  const confirmar = async () => {
    if (!validarDatos() || enviando) return;
    setEnviando(true);
    try {
      const r = await fetch('/api/turnos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(s),
      });
      const d: { codigo?: string; error?: string; ocupado?: boolean } = await r.json().catch(() => ({}));
      if (r.ok && d.codigo) {
        setConfirmado({ codigo: d.codigo, solicitud: s });
        return;
      }
      if (d.ocupado) {
        setRecarga((n) => n + 1);
        setS((p) => ({ ...p, hora: '' }));
        setPaso(1);
      }
      setError(d.error ?? 'No pudimos guardar el turno. Probá de nuevo o pedilo por WhatsApp.');
    } catch {
      setError('Sin conexión. Probá de nuevo o pedí el turno por WhatsApp.');
    } finally {
      setEnviando(false);
    }
  };

  const reiniciar = () => {
    setConfirmado(null);
    setS((p) => ({ ...p, servicioId: '', fecha: '', hora: '', notas: '' }));
    setPaso(0);
  };

  const mensajeWhatsapp = (sol: SolicitudTurno, codigo?: string) => {
    const sv = getServicioTurno(serviciosTurno, sol.servicioId);
    return [
      `¡Hola! Quiero ${codigo ? 'confirmar' : 'pedir'} este turno${codigo ? ` (#${codigo})` : ''} en ${CLINICA.nombre}:`,
      `• Servicio: ${sv?.nombre ?? sol.servicioId}`,
      `• Día: ${formatearFecha(sol.fecha)} a las ${sol.hora} hs`,
      `• Mascota: ${sol.mascota.trim()} (${sol.especie})`,
      `• Mi nombre: ${sol.nombre.trim()} · Tel. ${sol.telefono.trim()}`,
      sol.notas.trim() ? `• Notas: ${sol.notas.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  };

  const anim = {
    initial: reduced ? { opacity: 0 } : { opacity: 0, x: 20 },
    animate: reduced ? { opacity: 1 } : { opacity: 1, x: 0 },
    exit: reduced ? { opacity: 0 } : { opacity: 0, x: -20 },
    transition: { duration: 0.32, ease: SERENE_EASE },
  };

  if (confirmado) {
    const { solicitud: c, codigo } = confirmado;
    const sv = getServicioTurno(serviciosTurno, c.servicioId);
    return (
      <div id="agenda" className="border border-pine/15 bg-oat px-6 py-14 text-center sm:px-14">
        <span className="mx-auto grid h-16 w-16 place-items-center border border-caramel text-pine">
          <CheckIcon size={30} />
        </span>
        <h2 className="font-editorial mt-6 text-[clamp(1.87rem,3.4vw,2.72rem)] font-normal leading-[1.05] tracking-[-0.025em] text-pine">
          ¡Listo, {c.nombre.trim().split(' ')[0]}!
        </h2>
        <p className="mx-auto mt-4 max-w-[52ch] text-[14.5px] leading-relaxed text-pine/80">
          Te esperamos con {c.mascota} el <strong className="font-semibold text-pine">{formatearFecha(c.fecha)}</strong> a las{' '}
          <strong className="font-semibold text-pine">{c.hora} hs</strong> para {sv?.nombre.toLowerCase()}. Tu código de turno es{' '}
          <strong className="font-semibold text-pine">#{codigo}</strong>.
        </p>
        <p className="mt-2 text-[13px] text-pine/65">
          {CLINICA.direccion}, {CLINICA.barrio}
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <a href={buildWhatsappUrl(mensajeWhatsapp(c, codigo))} target="_blank" rel="noopener noreferrer" className={btnWhatsapp}>
            <WhatsAppIcon size={18} /> Avisar por WhatsApp
          </a>
          <button type="button" onClick={reiniciar} className={btnContorno}>
            Sacar otro turno
          </button>
        </div>
      </div>
    );
  }

  return (
    <div id="agenda" className="scroll-mt-28">
      {/* Indicador de pasos */}
      <ol className="grid grid-cols-4 gap-3" aria-label="Pasos para sacar turno">
        {PASOS.map((nombre, i) => {
          const estado = i < paso ? 'hecho' : i === paso ? 'actual' : 'pendiente';
          return (
            <li key={nombre} aria-current={estado === 'actual' ? 'step' : undefined}>
              <button
                type="button"
                disabled={i > paso}
                onClick={() => i < paso && irA(i as Paso)}
                className="flex w-full flex-col gap-2 text-left disabled:cursor-default"
              >
                <span
                  className={`h-0.5 transition-colors duration-300 ${
                    estado === 'pendiente' ? 'bg-pine/15' : estado === 'actual' ? 'bg-caramel' : 'bg-pine'
                  }`}
                />
                <span
                  className={`text-[10px] font-medium uppercase tracking-[0.14em] sm:text-[11px] ${
                    estado === 'pendiente' ? 'text-pine/50' : 'text-pine'
                  }`}
                >
                  <span className="hidden sm:inline">{i + 1}. </span>
                  {nombre}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <AnimatePresence mode="wait" initial={false}>
            {paso === 0 && (
              <motion.div key="p0" {...anim}>
                <h2 className="font-editorial text-[clamp(1.61rem,2.55vw,2.12rem)] font-normal leading-tight text-pine">
                  ¿Qué necesita tu mascota?
                </h2>
                <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {serviciosTurno.map((sv) => {
                    const activo = sv.id === s.servicioId;
                    return (
                      <button
                        key={sv.id}
                        type="button"
                        aria-pressed={activo}
                        onClick={() => {
                          setS((p) => ({ ...p, servicioId: sv.id, fecha: '', hora: '' }));
                          irA(1);
                        }}
                        className={`group flex flex-col border p-5 text-left transition-colors hover:border-pine focus:outline-none focus-visible:ring-2 focus-visible:ring-caramel ${
                          activo ? 'border-pine bg-oat' : 'border-pine/20 bg-cream'
                        }`}
                      >
                        <span className="font-editorial text-[24px] font-normal leading-tight text-pine">{sv.nombre}</span>
                        <span className="mt-1.5 text-[13px] leading-relaxed text-pine/75">{sv.descripcion}</span>
                        <span className="mt-4 flex items-center justify-between text-[12px] font-medium text-pine">
                          <span>
                            {sv.duracion} min · {sv.precioDesde ? `desde ${formatARS(sv.precioDesde)}` : 'a cotizar'}
                          </span>
                          <span aria-hidden="true" className="text-caramel transition-transform group-hover:translate-x-1">
                            →
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {paso === 1 && servicio && (
              <motion.div key="p1" {...anim}>
                <h2 className="font-editorial text-[clamp(1.61rem,2.55vw,2.12rem)] font-normal leading-tight text-pine">Elegí día y horario</h2>
                <p className="mt-2 text-[13.5px] text-pine/70">
                  {servicio.nombre} · {servicio.duracion} minutos
                </p>

                {!ahora ? (
                  <div className="mt-6 h-40 animate-pulse bg-oat" />
                ) : (
                  <>
                    <div className="no-scrollbar -mx-5 mt-6 flex gap-2 overflow-x-auto px-5 pb-2 sm:mx-0 sm:px-0" role="group" aria-label="Día">
                      {dias.map((d) => {
                        const cerrado = franjasDelDia(d, horarios).length === 0;
                        const sinHorarios = horariosDelDia(d, servicio.duracion, horarios, ahora).length === 0;
                        const activo = d === s.fecha;
                        return (
                          <button
                            key={d}
                            type="button"
                            disabled={sinHorarios}
                            aria-pressed={activo}
                            aria-label={`${formatearFecha(d)}${cerrado ? ', cerrado' : sinHorarios ? ', sin horarios' : ''}`}
                            onClick={() => setS((p) => ({ ...p, fecha: d, hora: '' }))}
                            className={`flex w-[68px] shrink-0 flex-col items-center border py-3 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-caramel disabled:cursor-not-allowed disabled:opacity-35 ${
                              activo ? 'border-pine bg-pine text-cream' : 'border-pine/20 text-pine hover:border-pine'
                            }`}
                          >
                            <span className="text-[10px] font-medium uppercase tracking-[0.1em]">
                              {d === ahora.fecha ? 'Hoy' : formatearFecha(d, { weekday: 'short' }).replace('.', '')}
                            </span>
                            <span className="font-editorial text-[28px] leading-none">{Number(d.slice(8))}</span>
                            <span className="text-[10.5px]">{formatearFecha(d, { month: 'short' }).replace('.', '')}</span>
                          </button>
                        );
                      })}
                    </div>

                    {s.fecha && (
                      <div className="mt-7">
                        <p className="text-[13px] font-medium text-pine first-letter:uppercase">{formatearFecha(s.fecha)}</p>
                        <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-5 md:grid-cols-6" role="group" aria-label="Horario">
                          {lista.map(({ hora, libre }) => (
                            <button
                              key={hora}
                              type="button"
                              disabled={!libre}
                              aria-pressed={s.hora === hora}
                              onClick={() => set('hora', hora)}
                              className={`min-h-[44px] border text-[13px] font-medium tabular-nums transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-caramel disabled:cursor-not-allowed disabled:border-transparent disabled:bg-pine/5 disabled:text-pine/40 disabled:line-through ${
                                s.hora === hora ? 'border-caramel bg-caramel text-on-caramel' : 'border-pine/20 text-pine hover:border-pine'
                              }`}
                            >
                              {hora}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )}

                {error && (
                  <p role="alert" className={`${avisoError} mt-6`}>
                    {error}
                  </p>
                )}

                <div className="mt-8 flex gap-3">
                  <button type="button" onClick={() => irA(0)} className={btnContorno}>
                    <ArrowLeftIcon size={15} /> Servicio
                  </button>
                  <button type="button" disabled={!s.hora} onClick={() => irA(2)} className={`${btnPrimario} flex-1 sm:flex-none`}>
                    Continuar
                  </button>
                </div>
              </motion.div>
            )}

            {paso === 2 && (
              <motion.form
                key="p2"
                {...anim}
                noValidate
                onSubmit={(e: FormEvent) => {
                  e.preventDefault();
                  if (validarDatos()) irA(3);
                }}
              >
                <h2 className="font-editorial text-[clamp(1.61rem,2.55vw,2.12rem)] font-normal leading-tight text-pine">Contanos de ustedes</h2>
                <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <label className="block">
                    <span className={etiquetaCampo}>Tu nombre *</span>
                    <input className={campo} value={s.nombre} onChange={(e) => set('nombre', e.target.value)} autoComplete="name" />
                  </label>
                  <label className="block">
                    <span className={etiquetaCampo}>Teléfono / WhatsApp *</span>
                    <input
                      className={campo}
                      value={s.telefono}
                      onChange={(e) => set('telefono', e.target.value)}
                      autoComplete="tel"
                      inputMode="tel"
                      placeholder="11 2345-6789"
                    />
                  </label>
                  <label className="block sm:col-span-2">
                    <span className={etiquetaCampo}>Email (opcional)</span>
                    <input
                      className={campo}
                      type="email"
                      value={s.email}
                      onChange={(e) => set('email', e.target.value)}
                      autoComplete="email"
                      placeholder="tu@email.com"
                    />
                  </label>
                  <label className="block">
                    <span className={etiquetaCampo}>Nombre de tu mascota *</span>
                    <input className={campo} value={s.mascota} onChange={(e) => set('mascota', e.target.value)} />
                  </label>
                  <fieldset>
                    <legend className={etiquetaCampo}>Especie *</legend>
                    <div className="flex gap-2">
                      {ESPECIES_MASCOTA.map((e) => (
                        <button
                          key={e}
                          type="button"
                          aria-pressed={s.especie === e}
                          onClick={() => set('especie', e)}
                          className={`${chip} min-h-[50px] flex-1 ${s.especie === e ? chipActivo : chipInactivo}`}
                        >
                          {e}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                  <label className="block sm:col-span-2">
                    <span className={etiquetaCampo}>¿Algo que debamos saber?</span>
                    <textarea
                      className={`${campo} min-h-[96px] resize-y`}
                      value={s.notas}
                      onChange={(e) => set('notas', e.target.value)}
                      placeholder="Síntomas, edad, si es la primera vez que viene…"
                    />
                  </label>
                </div>

                {error && (
                  <p role="alert" className={`${avisoError} mt-5`}>
                    {error}
                  </p>
                )}

                <div className="mt-8 flex gap-3">
                  <button type="button" onClick={() => irA(1)} className={btnContorno}>
                    <ArrowLeftIcon size={15} /> Horario
                  </button>
                  <button type="submit" className={`${btnPrimario} flex-1 sm:flex-none`}>
                    Revisar turno
                  </button>
                </div>
              </motion.form>
            )}

            {paso === 3 && servicio && (
              <motion.div key="p3" {...anim}>
                <h2 className="font-editorial text-[clamp(1.61rem,2.55vw,2.12rem)] font-normal leading-tight text-pine">¿Está todo bien?</h2>
                <dl className="mt-6 divide-y divide-pine/15 border border-pine/15">
                  {(
                    [
                      ['Servicio', `${servicio.nombre} (${servicio.duracion} min)`, 0],
                      ['Día', `${formatearFecha(s.fecha)} · ${s.hora} hs`, 1],
                      ['Mascota', `${s.mascota} (${s.especie})`, 2],
                      ['Contacto', `${s.nombre} · ${s.telefono}${s.email ? ` · ${s.email}` : ''}`, 2],
                      ...(s.notas.trim() ? [['Notas', s.notas, 2] as const] : []),
                    ] as const
                  ).map(([k, v, destino]) => (
                    <div key={k} className="flex items-start justify-between gap-4 px-5 py-4">
                      <div className="min-w-0">
                        <dt className="text-[10px] font-medium uppercase tracking-[0.16em] text-pine/65">{k}</dt>
                        <dd className="mt-1 break-words text-[14.5px] text-pine first-letter:uppercase">{v}</dd>
                      </div>
                      <button
                        type="button"
                        onClick={() => irA(destino as Paso)}
                        className="shrink-0 text-[12px] font-medium text-caramel-hover underline-offset-4 hover:underline"
                      >
                        Cambiar
                      </button>
                    </div>
                  ))}
                </dl>

                {error && (
                  <p role="alert" className={`${avisoError} mt-5`}>
                    {error}
                  </p>
                )}

                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <button type="button" onClick={() => irA(2)} className={btnContorno}>
                    <ArrowLeftIcon size={15} /> Datos
                  </button>
                  <button type="button" onClick={confirmar} disabled={enviando} aria-busy={enviando} className={`${btnPrimario} flex-1 sm:flex-none`}>
                    <CheckIcon size={16} /> {enviando ? 'Reservando…' : 'Confirmar turno'}
                  </button>
                  {error && (
                    <a href={buildWhatsappUrl(mensajeWhatsapp(s))} target="_blank" rel="noopener noreferrer" className={btnWhatsapp}>
                      <WhatsAppIcon size={17} /> Pedirlo por WhatsApp
                    </a>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Resumen lateral */}
        <aside className="lg:col-span-4">
          <div className="border border-pine/15 bg-oat p-6 lg:sticky lg:top-28">
            <p className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.2em] text-pine/75">
              <CalendarIcon size={15} /> Tu turno
            </p>
            <dl className="mt-5 space-y-4 text-[13.5px]">
              <div>
                <dt className="text-pine/60">Servicio</dt>
                <dd className="mt-0.5 font-medium text-pine">{servicio?.nombre ?? '—'}</dd>
              </div>
              <div>
                <dt className="text-pine/60">Día y hora</dt>
                <dd className="mt-0.5 font-medium text-pine first-letter:uppercase">
                  {s.fecha ? `${formatearFecha(s.fecha)}${s.hora ? ` · ${s.hora} hs` : ''}` : '—'}
                </dd>
              </div>
              {servicio && (
                <div>
                  <dt className="text-pine/60">Valor orientativo</dt>
                  <dd className="mt-0.5 font-medium text-pine">
                    {servicio.precioDesde ? `desde ${formatARS(servicio.precioDesde)}` : 'Se cotiza en la consulta'}
                  </dd>
                </div>
              )}
            </dl>
            <p className="mt-6 border-t border-pine/15 pt-4 text-[12px] leading-relaxed text-pine/70">
              Pagás en la clínica. Si no podés venir, avisanos por WhatsApp con un par de horas de anticipación.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
