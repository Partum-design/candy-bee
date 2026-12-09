// ============================================================================
// Catálogo real de CandyBee, transcrito de la investigación de negocio
// (AgendaPro, dos sucursales, revisado el 9 de diciembre de 2026).
// Precios en MXN tal como se publican. `nota` vacía = sin descripción publicada.
// Cuando se conecte la base de datos, este archivo es la semilla de `servicios`.
// ============================================================================

export type SucursalId = "spa" | "studio";

export type Sucursal = {
  id: SucursalId;
  nombre: string;
  colonia: string;
  direccion: string;
  referencia?: string;
  horario: { dia: string; horas: string }[];
  agendaUrl: string;
  enfoque: string;
};

export const SUCURSALES: Sucursal[] = [
  {
    id: "spa",
    nombre: "CandyBee Spa",
    colonia: "Hipódromo",
    direccion: "Av. Baja California 210 Of. 205, Col. Hipódromo, CDMX",
    horario: [
      { dia: "Lunes", horas: "10:00 – 20:00" },
      { dia: "Martes", horas: "Cerrado" },
      { dia: "Miércoles a domingo", horas: "10:00 – 20:00" },
    ],
    agendaUrl: "https://candybeestudio.site.agendapro.com/mx/sucursal/382090",
    enfoque: "Faciales, masajes, láser de diodo, despigmentación y moldeado corporal",
  },
  {
    id: "studio",
    nombre: "CandyBee Studio",
    colonia: "Roma Sur",
    direccion: "Tlacotalpan 118 Pie de Calle, Roma Sur, CDMX",
    referencia: "Cerca del metro Chilpancingo",
    horario: [
      { dia: "Lunes a viernes", horas: "12:00 – 20:00" },
      { dia: "Sábado", horas: "11:00 – 20:00" },
      { dia: "Domingo", horas: "12:00 – 18:00" },
    ],
    agendaUrl: "https://candybeestudio.site.agendapro.com/mx/sucursal/375943",
    enfoque: "Uñas, pestañas, cabello, peinado y maquillaje",
  },
];

export const NEGOCIO = {
  nombre: "CandyBee Studio",
  eslogan: "¡Ponte linda para ti!",
  propuesta:
    "Un lugar dedicado al cuidado, el detalle y la conexión con tu belleza: un espacio tranquilo, seguro y con atención totalmente personalizada. No solo se trata de verse bien, sino de sentirse bien.",
  telefono: "56 4109 9654",
  whatsapp: "https://wa.me/525641099654",
  correo: "candybee.cdmx@gmail.com",
  instagram: "@candybee_studio",
  instagramUrl: "https://instagram.com/candybee_studio",
  linktree: "https://linktr.ee/candybee.cdmx",
  agenda: "https://candybeestudio.site.agendapro.com/mx",
};

export type Categoria =
  | "Depilación láser"
  | "Experiencias"
  | "Pestañas"
  | "Depilación con cera"
  | "Faciales"
  | "Masajes"
  | "Despigmentación"
  | "Moldeo corporal"
  | "Manos"
  | "Pies"
  | "Hair Artist"
  | "Maquillaje";

export type Servicio = {
  id: string;
  sucursal: SucursalId;
  categoria: Categoria;
  nombre: string;
  /** Minutos; null = no visible en el sitio */
  duracion: number | null;
  precio: number;
  nota: string;
  activo: boolean;
};

type Fila = [nombre: string, duracion: number | null, precio: number, nota?: string];

const CERA: Fila[] = [
  ["Bigote", 15, 150],
  ["Ceja", 30, 250],
  ["Diseño de ceja", 30, 350],
  ["Cara completa", 30, 450],
  ["Brazos", 30, 480],
  ["Piernas", 30, 600],
];
const NOTA_CERA = "Cera española para pieles sensibles: elimina el vello desde la raíz y exfolia.";
const NOTA_VALORACION =
  "Evalúa si eres candidata para láser de diodo. La descripción menciona $300 reembolsables con la primera sesión.";
const PAQ8 = "Paquete de 8 sesiones, una cada 4 semanas";
const LARGO = "+$250 por cada 5 cm extra si el cabello supera 5 cm de los hombros";

const BLOQUES: { sucursal: SucursalId; categoria: Categoria; filas: Fila[]; notaComun?: string }[] = [
  // ---------------- CandyBee Spa (47) ----------------
  {
    sucursal: "spa",
    categoria: "Depilación láser",
    filas: [
      ["Valoración Personalizada", 30, 0, NOTA_VALORACION],
      ["Zona Mini", 30, 299, "Entrecejo, patilla, mentón, labio superior, cuello, nuca, orejas, dedos, línea del abdomen, areolas, rodillas, axilas"],
      ["Zona Chica", 30, 499, "Cara completa, media pierna, medio brazo, bikini, hombros, abdomen, espalda baja, glúteos, axilas + bikini"],
      ["Zona Mediana", 60, 999, "Pierna completa, brazos completos, media espalda, espalda completa, pecho, abdomen + bikini, piernas + axilas"],
      ["Zona Grande", 60, 1300, "Media espalda + glúteos, pecho + abdomen, espalda completa + glúteos, piernas completas + bikini, brazos + pecho"],
      ["Zona Mini (Paquete de servicios)", 30, 249],
      ["Zona Mini Paquete 8 sesiones", 30, 1999, PAQ8],
      ["Zona Chica Paquete 8 sesiones", 30, 3599, PAQ8],
      ["Zona Mediano Paquete 8 sesiones", null, 7599, PAQ8],
      ["Zona Grande Paquete 8 sesiones", 30, 9999, PAQ8],
    ],
  },
  { sucursal: "spa", categoria: "Experiencias", filas: [["Day Spa Cumpleaños", 90, 900]] },
  { sucursal: "spa", categoria: "Pestañas", filas: [["Lifting", 120, 800]] },
  { sucursal: "spa", categoria: "Depilación con cera", filas: CERA, notaComun: NOTA_CERA },
  {
    sucursal: "spa",
    categoria: "Faciales",
    filas: [
      ["Control de grasa", 90, 899, "Para piel grasa: limpieza profunda, mascarilla de arcilla y terapia LED"],
      ["Limpieza Profunda", 90, 799, "Limpia poros y retira impurezas, puntos negros y células muertas"],
      ["Peeling Químico", 90, 1200, "Exfoliación química controlada para renovar la piel"],
      ["Skin Rehab", 90, 699, "Recuperación e hidratación profunda de la piel"],
      ["Express", 50, 550, "Limpieza facial rápida"],
      ["Anti-Acné", 90, 999, "Para acné activo, con mascarillas calmantes y terapia LED"],
      ["Anti-edad", 90, 1100, "Enfocado en líneas de expresión y pérdida de firmeza"],
      ["Hidratante", 90, 999, "Para pieles secas, deshidratadas o apagadas"],
      ["Despigmentante", 60, 999, "Para manchas e hiperpigmentación; unifica el tono"],
      ["Microdermoabrasión", 90, 800, "Exfoliación mecánica para mejorar textura y poros"],
      ["Lifting", 90, 800, "Efecto tensor, ideal antes de un evento"],
    ],
  },
  {
    sucursal: "spa",
    categoria: "Masajes",
    filas: [
      ["Masaje en pareja", 60, 1399, "Masaje relajante para dos personas en la misma cabina"],
      ["Masaje Relajante", 60, 750, "Movimientos suaves para disminuir estrés y tensión muscular"],
      ["Masaje Descontracturante", 60, 980, "Presión profunda para contracturas, dolor muscular y rigidez"],
      ["Masaje Maderoterapia", 60, 900, "Con instrumentos de madera"],
      ["Masaje Linfático", 60, 1200, "Movimientos suaves y rítmicos para retención de líquidos e inflamación"],
      ["Masaje Bambú", 60, 1150, "Con cañas de bambú de diferentes tamaños"],
      ["Masaje Piedras calientes", 60, 1050, "Con piedras volcánicas calientes"],
    ],
  },
  {
    sucursal: "spa",
    categoria: "Despigmentación",
    notaComun: "Para obtener un tono más uniforme, claro y luminoso.",
    filas: [
      ["Despigmentación Axila", 50, 999],
      ["Despigmentación de cuello", 50, 999],
      ["Despigmentación de codos", 50, 999],
      ["Despigmentación de Rodillas", 50, 999],
      ["Despigmentación división entre glúteo y muslo", 50, 999],
      ["Despigmentación entre pierna", 50, 999],
    ],
  },
  {
    sucursal: "spa",
    categoria: "Moldeo corporal",
    filas: [
      ["Anticelulítico y piernas cansadas", 60, 1200, "Apariencia de la celulitis y pesadez en las piernas"],
      ["Brazos más firmes", 60, 750, "Tratamiento reafirmante para brazos"],
      ["Modelante y reductivo", 60, 750, "Reduce medidas y modela la figura"],
      ["Modelante y reductivo con aparatología", 60, 1300, "Masaje modelante combinado con aparatología"],
      ["Velo de novia", 60, 1700, "Tratamiento corporal completo pensado para tu boda"],
    ],
  },
  // ---------------- CandyBee Studio (46) ----------------
  { sucursal: "studio", categoria: "Depilación láser", filas: [["Valoración Personalizada", 30, 0, NOTA_VALORACION]] },
  {
    sucursal: "studio",
    categoria: "Manos",
    filas: [
      ["Esmalte en Gel", 60, 280, "Manicura tradicional gratis y gel curado en lámpara UV, máximo 2 tonos lisos. Sin decoración ni retiro externo"],
      ["Mani y Pedí", 120, 830],
      ["Softgel", 90, 530],
      ["Esmalte Tradicional", 45, 230, "Esmalte de larga duración y manicura tradicional gratis"],
      ["Rubber", 60, 410, "Nivelador para uñas naturales; fortalece y previene rotura. Extra del gel"],
      ["Calcio", 60, 330, "Fortalece y previene fragilidad, con vitamina E. Extra del gel"],
      ["Baño de acrílico sobre uña natural", 120, 490, "Sobre uña natural"],
      ["Esculturales", 120, 550, "El costo final varía según largo y diseño; requiere valoración"],
      ["Polygel / Tech Gel", 120, 550, "El costo final varía según largo y diseño; requiere valoración"],
      ["Retiro de Acrílico", 30, 120],
      ["Retiro de Gel", 15, 60],
    ],
  },
  {
    sucursal: "studio",
    categoria: "Pies",
    filas: [
      ["Pedicure en seco", 40, 380, "Sin agua: limpieza, exfoliación y masaje de 5 min. Esmalte tradicional +$60 o gel +$100"],
      ["Pedicure Spa", 60, 450, "Cutícula, exfoliación, hidratación profunda y masaje. Esmalte tradicional +$60 o gel +$100"],
      ["Retiro", 15, 60],
    ],
  },
  {
    sucursal: "studio",
    categoria: "Hair Artist",
    filas: [
      ["Corte caballero", 60, 200],
      ["Corte y Barba", 60, 250],
      ["Corte de Dama", 60, 250],
      ["Secado Profesional", 60, 250],
      ["Ondas suaves / Hollywood / Efecto sirena", 60, 350],
      ["Trenzas boxers / Francesas / Románticas", 60, 399],
      ["Semi recogido / Peinado con trenzas / Messy bun", 60, 400],
      ["Recogido elegante para eventos", 60, 550],
      ["Keratina", 300, 1600, LARGO],
      ["KeraBotox", 300, 1200, LARGO],
      ["Botox", 300, 800, LARGO],
    ],
  },
  {
    sucursal: "studio",
    categoria: "Pestañas",
    filas: [
      ["Clásicas", 120, 700],
      ["Lifting", 120, 800],
      ["Efecto Aura", 120, 799],
      ["Efecto Rímel", 120, 799],
      ["Híbridas", 120, 799],
      ["Volumen", 150, 899],
      ["Volumen Griego", 120, 899],
      ["Retiro", 30, 200],
    ],
  },
  { sucursal: "studio", categoria: "Depilación con cera", filas: CERA, notaComun: NOTA_CERA },
  {
    sucursal: "studio",
    categoria: "Maquillaje",
    filas: [
      ["Maquillaje Natural", 60, 1200],
      ["Maquillaje Social", 60, 1400],
      ["Maquillaje para graduación / XV años", 75, 1500],
      ["Maquillaje de Noche", 75, 1600],
      ["Maquillaje para sesión fotográfica", 90, 1900],
      ["Maquillaje Temático / Artístico", 60, 1800],
    ],
  },
];

const slug = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

export const SERVICIOS: Servicio[] = BLOQUES.flatMap((b) =>
  b.filas.map(([nombre, duracion, precio, nota]) => ({
    id: `${b.sucursal}-${slug(b.categoria)}-${slug(nombre)}`,
    sucursal: b.sucursal,
    categoria: b.categoria,
    nombre,
    duracion,
    precio,
    nota: nota ?? b.notaComun ?? "",
    activo: true,
  })),
);

export const CATEGORIAS: { id: Categoria; emoji: string; tono: string; resumen: string }[] = [
  { id: "Manos", emoji: "💅", tono: "rosa", resumen: "Gel, softgel, acrílico, rubber y esculturales" },
  { id: "Pestañas", emoji: "👁️", tono: "lila", resumen: "Clásicas, híbridas, volumen, aura y lifting" },
  { id: "Faciales", emoji: "🌸", tono: "durazno", resumen: "Limpieza, anti-acné, anti-edad, peeling y LED" },
  { id: "Masajes", emoji: "🪷", tono: "menta", resumen: "Relajante, linfático, bambú y piedras calientes" },
  { id: "Depilación láser", emoji: "✨", tono: "miel", resumen: "Láser de diodo por zona y paquetes de 8 sesiones" },
  { id: "Hair Artist", emoji: "💇‍♀️", tono: "rosa", resumen: "Cortes, ondas, recogidos, keratina y botox" },
  { id: "Maquillaje", emoji: "💄", tono: "lila", resumen: "Natural, social, noche, XV años y sesión de fotos" },
  { id: "Pies", emoji: "🦶", tono: "menta", resumen: "Pedicure spa y pedicure en seco" },
  { id: "Depilación con cera", emoji: "🍯", tono: "miel", resumen: "Cera española para pieles sensibles" },
  { id: "Despigmentación", emoji: "🤍", tono: "durazno", resumen: "Axila, cuello, codos, rodillas y entrepierna" },
  { id: "Moldeo corporal", emoji: "🌷", tono: "rosa", resumen: "Reductivo, reafirmante y velo de novia" },
  { id: "Experiencias", emoji: "🎀", tono: "lila", resumen: "Day Spa de cumpleaños" },
];

export const formatoDuracion = (min: number | null) => {
  if (min == null) return "Por confirmar";
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (!h) return `${m} min`;
  return m ? `${h} h ${m} min` : `${h} h`;
};

export const mxn = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
  maximumFractionDigits: 0,
});

export const precioTexto = (p: number) => (p === 0 ? "Gratis" : mxn.format(p));

/** Horas de apertura y cierre (en horas decimales) por día de la semana (0 = domingo). */
export function horarioDia(sucursal: SucursalId, dia: number): [number, number] | null {
  if (sucursal === "spa") return dia === 2 ? null : [10, 20];
  if (dia === 0) return [12, 18];
  if (dia === 6) return [11, 20];
  return [12, 20];
}
