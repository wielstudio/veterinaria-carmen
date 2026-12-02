# Veterinaria Carmen

Proyecto web full-stack desarrollado con **HTML, CSS, JavaScript, React y Node.js**.

## Estructura del proyecto

- `client/` — Frontend en React + Vite (HTML5, CSS3, JavaScript/JSX).
- `server/` — Backend en Node.js + Express (API REST y archivos estáticos en producción).

## Comandos disponibles

Instalar todas las dependencias (raíz, servidor y cliente):

```bash
npm run install:all
```

Iniciar servidor y cliente en modo desarrollo:

```bash
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:3001`

Compilar el frontend para producción:

```bash
npm run build
```

Iniciar el servidor en producción:

```bash
npm start
```

## Funcionalidades

| Sección | Ruta | Descripción |
|---|---|---|
| Home | `/` | Hero, servicios, espacios, adelanto de la tienda, reseñas, turnos, preguntas frecuentes y ubicación |
| Tienda | `/tienda` | Catálogo con categorías, especie, búsqueda y orden; carrito lateral con checkout (retiro o envío) |
| Turnos | `/turnos` | Reserva en 4 pasos: servicio → día y horario libre → datos → confirmación (`?servicio=id` salta al paso 2) |
| Admin | `/admin` | Turnos y pedidos recibidos (con cambio de estado) y edición de productos, servicios, horarios, FAQ y contacto |
| Chat y WhatsApp | flotantes | Asistente por palabras clave (sin IA) y acceso directo a WhatsApp |

### API

| Método | Ruta | Para qué |
|---|---|---|
| `GET` | `/api/config` | Configuración editable (productos, horarios, servicios, FAQ, contacto) |
| `GET` | `/api/turnos/disponibilidad?fecha=YYYY-MM-DD` | Horarios ya tomados de un día |
| `POST` | `/api/turnos` | Reserva un turno (valida reglas y superposición; 409 si se ocupó) |
| `POST` | `/api/pedidos` | Registra un pedido (recalcula precios con el catálogo del servidor) |
| `POST` | `/api/admin/login` | Ingreso al panel (devuelve token de sesión) |
| `GET/PATCH/PUT` | `/api/admin/turnos`, `/pedidos`, `/config` | Requieren `Authorization: Bearer <token>` |

Los datos se guardan en `server/data/*.json` (ignorado por git). La contraseña del panel se define con `ADMIN_PASSWORD` en `server/.env` (obligatoria en producción; en desarrollo es `carmen-admin`).
Las reglas de turnos y la configuración viven en `client/src/lib` y las importa también el servidor (vía `tsx`).

> Los precios de productos son de ejemplo (`[PLACEHOLDER_PRECIOS]` en `client/src/data/productos.ts`): cargar los reales desde `/admin`.
