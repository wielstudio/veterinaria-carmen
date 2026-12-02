import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

// Los módulos de /lib leen ADMIN_PASSWORD al importarse, por eso se cargan después de dotenv.
const { adminHabilitado, avisoInicial, cerrarSesion, iniciarSesion, requireAdmin, tokenDe } = await import('./lib/auth.js');
const dominio = await import('./lib/dominio.js');
const { modificar, nuevoCodigo } = await import('./lib/store.js');

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

app.disable('x-powered-by');
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
  })
);
app.use(express.json({ limit: '1mb' }));

/** Envuelve un handler async para que cualquier error devuelva 500 sin tirar el servidor. */
const seguro = (fn) => (req, res) =>
  Promise.resolve(fn(req, res)).catch((e) => {
    console.error(`[${req.method} ${req.path}]`, e);
    res.status(500).json({ ok: false, error: 'Ocurrió un error inesperado. Probá de nuevo en unos minutos.' });
  });

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    message: 'Servidor Node.js de Veterinaria Carmen funcionando correctamente',
    timestamp: new Date().toISOString(),
  });
});

/* ───────────── Público ───────────── */

// Configuración editable (productos, horarios, servicios con turno, FAQ, contacto)
app.get(
  '/api/config',
  seguro(async (req, res) => {
    res.set('Cache-Control', 'no-store').json(await dominio.leerConfig());
  })
);

// Horarios ya tomados de un día (sin datos personales)
app.get(
  '/api/turnos/disponibilidad',
  seguro(async (req, res) => {
    const fecha = String(req.query.fecha ?? '');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return res.status(400).json({ ok: false, error: 'Fecha inválida.' });
    res.set('Cache-Control', 'no-store').json({ fecha, ocupados: await dominio.ocupadosDelDia(fecha) });
  })
);

// Reservar un turno
app.post(
  '/api/turnos',
  seguro(async (req, res) => {
    const v = await dominio.validarSolicitudTurno(req.body);
    if (v.error) return res.status(400).json({ ok: false, error: v.error });

    try {
      const turno = await dominio.crearTurno(v.solicitud, v.config);
      res.status(201).json({ ok: true, codigo: turno.codigo });
    } catch (e) {
      if (e instanceof dominio.HorarioOcupadoError) {
        return res.status(409).json({ ok: false, error: 'Ese horario se acaba de ocupar. Elegí otro, por favor.', ocupado: true });
      }
      throw e;
    }
  })
);

// Registrar un pedido de la tienda (los precios se recalculan con el catálogo del servidor)
app.post(
  '/api/pedidos',
  seguro(async (req, res) => {
    const v = await dominio.validarPedido(req.body);
    if (v.error) return res.status(400).json({ ok: false, error: v.error });
    const pedido = await dominio.crearPedido(v.lineas, v.total, v.datos);
    res.status(201).json({ ok: true, codigo: pedido.codigo, total: pedido.total });
  })
);

// Enviar consulta de contacto
app.post(
  '/api/contact',
  seguro(async (req, res) => {
    const { name, email, phone, message } = req.body || {};

    if (!name?.trim() || !email?.trim() || !message?.trim()) {
      return res.status(400).json({
        ok: false,
        error: 'Completá nombre, correo electrónico y mensaje para enviar tu consulta.',
      });
    }

    const inquiry = {
      id: nuevoCodigo('INQ'),
      name: String(name).trim().slice(0, 120),
      email: String(email).trim().slice(0, 160),
      phone: String(phone || '').trim().slice(0, 40),
      message: String(message).trim().slice(0, 2000),
      createdAt: new Date().toISOString(),
    };
    await modificar('inquiries.json', (lista) => lista.push(inquiry));

    res.status(201).json({ ok: true, inquiry, message: '¡Consulta recibida! Te responderemos a la brevedad.' });
  })
);

/* ───────────── Administración ───────────── */

app.get('/api/admin/estado', (req, res) => res.json({ ok: true, habilitado: adminHabilitado() }));

app.post('/api/admin/login', (req, res) => {
  const r = iniciarSesion(req.ip, req.body?.password);
  if (r.error) return res.status(r.status).json({ ok: false, error: r.error });
  res.json({ ok: true, token: r.token });
});

app.post('/api/admin/logout', (req, res) => {
  cerrarSesion(tokenDe(req));
  res.json({ ok: true });
});

app.get('/api/admin/sesion', requireAdmin, (req, res) => res.json({ ok: true }));

app.put(
  '/api/admin/config',
  requireAdmin,
  seguro(async (req, res) => {
    const r = await dominio.guardarConfig(req.body);
    if (r.error) return res.status(400).json({ ok: false, error: r.error });
    res.json({ ok: true, config: r.config });
  })
);

const porFechaDesc = (a, b) => (b.creadoEn || '').localeCompare(a.creadoEn || '');

app.get(
  '/api/admin/turnos',
  requireAdmin,
  seguro(async (req, res) => {
    const turnos = await dominio.listarTurnos();
    // Primero los próximos: ordenados por fecha y hora.
    turnos.sort((a, b) => `${a.fecha} ${a.hora}`.localeCompare(`${b.fecha} ${b.hora}`));
    res.json({ ok: true, turnos });
  })
);

app.patch(
  '/api/admin/turnos/:codigo',
  requireAdmin,
  seguro(async (req, res) => {
    const t = await dominio.cambiarEstadoTurno(req.params.codigo, req.body?.estado);
    if (!t) return res.status(404).json({ ok: false, error: 'No se encontró el turno o el estado no es válido.' });
    res.json({ ok: true, turno: t });
  })
);

app.get(
  '/api/admin/pedidos',
  requireAdmin,
  seguro(async (req, res) => {
    const pedidos = await dominio.listarPedidos();
    pedidos.sort(porFechaDesc);
    res.json({ ok: true, pedidos });
  })
);

app.patch(
  '/api/admin/pedidos/:codigo',
  requireAdmin,
  seguro(async (req, res) => {
    const p = await dominio.cambiarEstadoPedido(req.params.codigo, req.body?.estado);
    if (!p) return res.status(404).json({ ok: false, error: 'No se encontró el pedido o el estado no es válido.' });
    res.json({ ok: true, pedido: p });
  })
);

// Una ruta /api desconocida devuelve JSON (no el index.html del cliente)
app.use('/api', (req, res) => res.status(404).json({ ok: false, error: 'Ruta no encontrada.' }));

// En producción, servir el build de React
if (process.env.NODE_ENV === 'production') {
  const clientDistPath = path.resolve(__dirname, '../client/dist');
  app.use(express.static(clientDistPath));

  app.get('*', (req, res) => {
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
  const aviso = avisoInicial();
  if (aviso) console.warn(`⚠ ${aviso}`);
});
