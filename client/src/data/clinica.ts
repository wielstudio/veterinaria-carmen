import { getConfig } from '../lib/config';
import { asset } from '../lib/asset';

export interface ServicioVeterinario {
  id: string;
  numero: string;
  etiqueta: string;
  titulo: string;
  subtitulo: string;
  descripcion: string;
  detalleExtendido: string;
  incluye: string[];
  imagen: string;
  imagenAlt: string;
  consultaWhatsapp: string;
}

export interface FotoGaleria {
  id: string;
  src: string;
  alt: string;
  titulo: string;
  categoria: string;
  descripcion: string;
  aspectRatio: '4 / 3' | '3 / 4';
}

export interface ResenaGoogle {
  id: string;
  autor: string;
  iniciales: string;
  mascota: string;
  fecha: string;
  calificacion: number;
  servicio: string;
  texto: string;
}

export interface HorarioDia {
  dias: string;
  franjas: string[];
}

export const CLINICA = {
  nombre: 'Centro Veterinario del Carmen',
  barrio: 'Parque Chacabuco, CABA',
  direccion: 'Emilio Mitre 1334',
  codigoPostal: 'C1424AZB',
  direccionCompleta:
    'Emilio Mitre 1334, Parque Chacabuco, Ciudad Autónoma de Buenos Aires',
  coordenadas: {
    lat: -34.6355407,
    lng: -58.4386327,
  },
  telefonoDisplay: '011 4089-4150',
  telefonoHref: 'tel:+541140894150',
  whatsappNumero: '5491140894150',
  googleMapsUrl:
    'https://www.google.com/maps/search/?api=1&query=-34.6355407,-58.4386327',
  googleMapsReviewsUrl:
    'https://www.google.com/maps/search/?api=1&query=Centro+Veterinario+del+Carmen+Emilio+Mitre+1334+CABA',
  reputacion: {
    puntaje: '4.9',
    sobre: '5',
    cantidadResenas: 380,
    etiqueta: '4.9 ★ (+380 reseñas en Google)',
  },
  horariosTabla: [
    {
      dias: 'Lunes a Viernes',
      franjas: ['9:00 a 12:00', '16:00 a 19:30'],
    },
    {
      dias: 'Sábados',
      franjas: ['10:00 a 14:00'],
    },
    {
      dias: 'Domingos',
      franjas: ['Cerrado'],
    },
  ] as HorarioDia[],
  hero: {
    imagen: asset('/images/hero-consulta.jpg'),
    imagenAlt:
      'Veterinaria revisando con calma a un perro en Centro Veterinario del Carmen',
  },
} as const;

export const SERVICIOS: ServicioVeterinario[] = [
  {
    id: 'clinica-medica',
    numero: '01',
    etiqueta: 'Medicina general',
    titulo: 'Clínica Médica',
    subtitulo: 'Consultas generales sin apuros ni sobresaltos',
    descripcion:
      'Evaluamos a tu perro o gato con paciencia, escuchando lo que notás en casa y explicando cada diagnóstico en un lenguaje claro para que tomes decisiones tranquilo.',
    detalleExtendido:
      'Cada consulta dura el tiempo que tu mascota necesite para sentirse segura. Revisamos signos vitales, piel, oídos, dentición y estado general, dejando todo asentado en su historia clínica digital.',
    incluye: [
      'Examen físico completo de nariz a cola',
      'Manejo respetuoso para perros y gatos sensibles',
      'Plan de seguimiento claro por escrito o WhatsApp',
    ],
    imagen: asset('/images/servicio-clinica.jpg'),
    imagenAlt: 'Consulta clínica tranquila con un perro en consultorio luminoso',
    consultaWhatsapp:
      'Hola, quiero consultar para sacar un turno de Clínica Médica.',
  },
  {
    id: 'vacunacion',
    numero: '02',
    etiqueta: 'Medicina preventiva',
    titulo: 'Vacunación y Prevención',
    subtitulo: 'Calendarios adaptados a su edad y rutina',
    descripcion:
      'Armamos el esquema de vacunas y desparasitación interna y externa según la edad, el entorno y los hábitos de tu mascota, cuidando su bienestar en cada visita.',
    detalleExtendido:
      'No aplicamos protocolos genéricos: evaluamos si convive con otros animales, si sale a plazas o si viaja, para protegerlo exactamente frente a lo que necesita sin sobrecargar su organismo.',
    incluye: [
      'Vacunación de cachorros, gatitos y adultos',
      'Control antiparasitario interno y externo',
      'Certificados de salud y libreta sanitaria al día',
    ],
    imagen: asset('/images/servicio-vacunas.jpg'),
    imagenAlt: 'Atención preventiva amigable para gatos en tabla de madera',
    consultaWhatsapp:
      'Hola, quiero consultar por vacunación y prevención para mi mascota.',
  },
  {
    id: 'especialistas',
    numero: '03',
    etiqueta: 'Interconsultas',
    titulo: 'Consultas con Especialistas',
    subtitulo: 'Cardiología, dermatología, oftalmología y más',
    descripcion:
      'Cuando un cuadro requiere una evaluación específica, coordinamos interconsultas con especialistas para que resuelvas todo en el mismo lugar y con historia clínica unificada.',
    detalleExtendido:
      'Trabajamos en equipo junto a médicos veterinarios especialistas de confianza para evitar traslados innecesarios y mantener un criterio clínico coherente de principio a fin.',
    incluye: [
      'Evaluación cardiológica y controles prequirúrgicos',
      'Dermatología clínica y manejo de alergias crónicas',
      'Historia clínica compartida entre cabecera y especialista',
    ],
    imagen: asset('/images/galeria-recepcion-nueva.jpg'),
    imagenAlt: 'Sala de espera serena para consultas con especialistas',
    consultaWhatsapp:
      'Hola, necesito consultar por un turno con especialista.',
  },
  {
    id: 'diagnostico',
    numero: '04',
    etiqueta: 'Estudios complementarios',
    titulo: 'Diagnóstico y Seguimiento',
    subtitulo: 'Estudios precisos y evolución controlada',
    descripcion:
      'Contamos con estudios complementarios y controles periódicos para llegar a diagnósticos certeros y acompañar tratamientos crónicos o recuperaciones sin vueltas.',
    detalleExtendido:
      'Un buen diagnóstico empieza por escuchar y se confirma con estudios oportunos. Realizamos análisis clínicos y seguimiento cercano para ajustar medicaciones a tiempo.',
    incluye: [
      'Análisis de sangre, orina y citologías',
      'Ecografías y estudios por imágenes coordinados',
      'Controles evolutivos para pacientes senior o crónicos',
    ],
    imagen: asset('/images/servicio-diagnostico.jpg'),
    imagenAlt: 'Sala de diagnóstico veterinario moderna y tranquila',
    consultaWhatsapp:
      'Hola, quiero consultar por estudios de diagnóstico o seguimiento.',
  },
  {
    id: 'cirugia',
    numero: '05',
    etiqueta: 'Área quirúrgica',
    titulo: 'Cirugía',
    subtitulo: 'Quirófano equipado, prequirúrgico y monitoreo',
    descripcion:
      'Realizamos procedimientos quirúrgicos programados con evaluación prequirúrgica previa, control anestésico constante y pautas claras para el cuidado en casa.',
    detalleExtendido:
      'La seguridad de tu compañero es prioridad absoluta. Antes de cada intervención revisamos estudios cardiológicos y de laboratorio, y acompañamos el despertar hasta que vuelve tranquilo a casa.',
    incluye: [
      'Evaluación prequirúrgica obligatoria',
      'Monitoreo multiparamétrico continuo',
      'Control postoperatorio y seguimiento telefónico',
    ],
    imagen: asset('/images/servicio-cirugia.jpg'),
    imagenAlt: 'Quirófano veterinario limpio con luz suave y equipamiento moderno',
    consultaWhatsapp:
      'Hola, quiero consultar por una evaluación o turno de cirugía.',
  },
  {
    id: 'farmacia',
    numero: '06',
    etiqueta: 'Botiquín y dieta',
    titulo: 'Farmacia y Nutrición',
    subtitulo: 'Medicación clínica y dietas terapéuticas',
    descripcion:
      'Dispensamos medicación veterinaria recetada y te asesoramos sobre alimentación fisiológica o dietas terapéuticas adaptadas a cada etapa y patología.',
    detalleExtendido:
      'Te ayudamos a elegir el alimento o suplemento adecuado para cuadros renales, digestivos, articulares o de control de peso, con explicación clara de dosis y horarios.',
    incluye: [
      'Farmacia veterinaria con medicamentos recetados',
      'Alimentos medicados y dietas de prescripción',
      'Guía práctica de administración en casa',
    ],
    imagen: asset('/images/galeria-farmacia.jpg'),
    imagenAlt: 'Sector de farmacia veterinaria y nutrición con estantes de madera',
    consultaWhatsapp:
      'Hola, quiero consultar por farmacia veterinaria o asesoramiento nutricional.',
  },
];

export const GALERIA_FOTOS: FotoGaleria[] = [
  {
    id: 'foto-1',
    src: asset('/images/servicio-clinica.jpg'),
    alt: 'Consulta clínica tranquila con un golden retriever en Centro Veterinario del Carmen',
    titulo: 'Consultorio principal',
    categoria: 'Clínica Médica',
    descripcion: 'Revisiones pausadas, en el piso o en camilla según cómo se sienta más cómodo tu perro.',
    aspectRatio: '4 / 3',
  },
  {
    id: 'foto-2',
    src: asset('/images/servicio-vacunas.jpg'),
    alt: 'Atención felina amigable con gato tranquilo en consultorio',
    titulo: 'Atención felina amigable',
    categoria: 'Manejo Sin Estrés',
    descripcion: 'Tiempos respetados, tonos bajos y manejo suave pensado especialmente para gatos.',
    aspectRatio: '3 / 4',
  },
  {
    id: 'foto-3',
    src: asset('/images/galeria-recepcion-nueva.jpg'),
    alt: 'Recepción luminosa de Centro Veterinario del Carmen en Parque Chacabuco',
    titulo: 'Recepción en Emilio Mitre',
    categoria: 'Espacios',
    descripcion: 'Un ambiente cálido con luz natural para esperar sin tensiones antes de pasar al consultorio.',
    aspectRatio: '4 / 3',
  },
  {
    id: 'foto-4',
    src: asset('/images/servicio-diagnostico.jpg'),
    alt: 'Área de diagnóstico y seguimiento clínico equipada',
    titulo: 'Sala de diagnóstico',
    categoria: 'Equipamiento',
    descripcion: 'Estudios precisos en un entorno sereno para llegar rápido a respuestas claras.',
    aspectRatio: '3 / 4',
  },
  {
    id: 'foto-5',
    src: asset('/images/servicio-cirugia.jpg'),
    alt: 'Quirófano equipado y sala de recuperación',
    titulo: 'Quirófano y recuperación',
    categoria: 'Cirugía Segura',
    descripcion: 'Protocolos prequirúrgicos completos y despertar acompañado paso a paso.',
    aspectRatio: '4 / 3',
  },
  {
    id: 'foto-6',
    src: asset('/images/galeria-farmacia.jpg'),
    alt: 'Farmacia veterinaria y asesoramiento nutricional',
    titulo: 'Farmacia y nutrición',
    categoria: 'Cuidado Diario',
    descripcion: 'Medicación clínica y dietas terapéuticas para continuar el tratamiento en casa.',
    aspectRatio: '3 / 4',
  },
];

export const RESENAS_GOOGLE: ResenaGoogle[] = [
  {
    id: 'res-1',
    autor: 'Luciana M.',
    iniciales: 'LM',
    mascota: 'Dueña de Milo, mestizo rescatado',
    fecha: 'Hace 2 semanas',
    calificacion: 5,
    servicio: 'Clínica Médica',
    texto:
      'Milo es súper miedoso en las veterinarias y acá tuvieron una paciencia infinita. Se tomaron el tiempo para que entre en confianza antes de revisarlo. Salimos tranquilos por primera vez.',
  },
  {
    id: 'res-2',
    autor: 'Martín G.',
    iniciales: 'MG',
    mascota: 'Dueño de Olivia, gata siamesa',
    fecha: 'Hace 1 mes',
    calificacion: 5,
    servicio: 'Diagnóstico',
    texto:
      'Excelente atención desde la recepción. La veterinaria fue clarísima con el diagnóstico y el tratamiento, y nos escribió al otro día para saber cómo seguía Olivia. Se nota el compromiso.',
  },
  {
    id: 'res-3',
    autor: 'Carolina R.',
    iniciales: 'CR',
    mascota: 'Dueña de Rocco, bulldog francés',
    fecha: 'Hace 1 mes',
    calificacion: 5,
    servicio: 'Especialistas',
    texto:
      'Llevamos a nuestros perros hace años. Siempre te hablan con honestidad médica, sin apuros, y se nota el cariño real que tienen por los animales. Confianza total en Parque Chacabuco.',
  },
  {
    id: 'res-4',
    autor: 'Federico S.',
    iniciales: 'FS',
    mascota: 'Dueño de Luna, gata europea',
    fecha: 'Hace 2 meses',
    calificacion: 5,
    servicio: 'Vacunación',
    texto:
      'Mi gata suele ponerse muy nerviosa cuando sale de casa y acá lograron revisarla y vacunarla tranquila. Muy prolijo el lugar, limpio y con excelente puntualidad en los turnos.',
  },
  {
    id: 'res-5',
    autor: 'Valeria P.',
    iniciales: 'VP',
    mascota: 'Dueña de Toto, golden retriever',
    fecha: 'Hace 3 meses',
    calificacion: 5,
    servicio: 'Cirugía',
    texto:
      'De lo mejor de Parque Chacabuco. Operaron a Toto y el seguimiento pre y postquirúrgico fue impecable. Te transmiten mucha paz en momentos donde uno está preocupado.',
  },
  {
    id: 'res-6',
    autor: 'Sofía D.',
    iniciales: 'SD',
    mascota: 'Dueña de Homero, dachshund',
    fecha: 'Hace 3 meses',
    calificacion: 5,
    servicio: 'Farmacia y Nutrición',
    texto:
      'Nos ayudaron muchísimo con la dieta digestiva de Homero y nos explicaron todo con una calidez enorme. Es la veterinaria del barrio a la que siempre volvemos.',
  },
];

/** WhatsApp de la clínica (el número se puede cambiar desde /admin). */
export function buildWhatsappUrl(mensaje: string): string {
  const texto = encodeURIComponent(mensaje);
  return `https://wa.me/${getConfig().contacto.whatsappNumero}?text=${texto}`;
}

/** "011 4089-4150" → "tel:+541140894150" */
export function telHref(telefono: string): string {
  return `tel:+54${telefono.replace(/\D/g, '').replace(/^0/, '')}`;
}
