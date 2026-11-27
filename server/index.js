import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;
const DATA_DIR = path.join(__dirname, 'data');

fs.mkdirSync(DATA_DIR, { recursive: true });

function readRecords(filename) {
  const filePath = path.join(DATA_DIR, filename);
  if (!fs.existsSync(filePath)) return [];
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return [];
  }
}

function appendRecord(filename, record) {
  const filePath = path.join(DATA_DIR, filename);
  const records = readRecords(filename);
  records.push(record);
  fs.writeFileSync(filePath, JSON.stringify(records, null, 2), 'utf8');
}

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
  })
);
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    message: 'Servidor Node.js de Veterinaria Carmen funcionando correctamente',
    timestamp: new Date().toISOString(),
  });
});

// Listar turnos
app.get('/api/appointments', (req, res) => {
  const appointments = readRecords('appointments.json');
  res.json({ ok: true, appointments });
});

// Crear turno veterinario
app.post('/api/appointments', (req, res) => {
  const { ownerName, petName, petSpecies, service, date, timeSlot, phone, notes } =
    req.body || {};

  if (!ownerName?.trim() || !petName?.trim() || !date || !phone?.trim()) {
    return res.status(400).json({
      ok: false,
      error: 'Completá tu nombre, el nombre de tu mascota, teléfono y fecha para solicitar el turno.',
    });
  }

  const appointment = {
    id: `VC-${Date.now().toString(36).toUpperCase()}`,
    ownerName: ownerName.trim(),
    petName: petName.trim(),
    petSpecies: (petSpecies || 'Perro').trim(),
    service: (service || 'Consulta clínica').trim(),
    date,
    timeSlot: timeSlot || '10:00',
    phone: phone.trim(),
    notes: (notes || '').trim(),
    createdAt: new Date().toISOString(),
  };

  appendRecord('appointments.json', appointment);

  res.status(201).json({
    ok: true,
    appointment,
  });
});

// Enviar consulta de contacto
app.post('/api/contact', (req, res) => {
  const { name, email, phone, message } = req.body || {};

  if (!name?.trim() || !email?.trim() || !message?.trim()) {
    return res.status(400).json({
      ok: false,
      error: 'Completá nombre, correo electrónico y mensaje para enviar tu consulta.',
    });
  }

  const inquiry = {
    id: `INQ-${Date.now().toString(36).toUpperCase()}`,
    name: name.trim(),
    email: email.trim(),
    phone: (phone || '').trim(),
    message: message.trim(),
    createdAt: new Date().toISOString(),
  };

  appendRecord('inquiries.json', inquiry);

  res.status(201).json({
    ok: true,
    inquiry,
    message: '¡Consulta recibida! Te responderemos a la brevedad.',
  });
});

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
});
