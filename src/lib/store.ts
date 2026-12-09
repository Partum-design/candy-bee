"use client";

import { useSyncExternalStore } from "react";
import { SERVICIOS, type Categoria, type Servicio, type SucursalId } from "./catalogo";

// ============================================================================
// Almacén de demostración. Todo vive en localStorage del navegador para que el
// diseño completo sea navegable y editable antes de conectar la base de datos.
// Las formas de cada tipo ya siguen el esquema que tendrá la base (ver README):
// cuando se conecte Supabase, solo cambia la capa de acciones de este archivo.
// Clientas, equipo, inventario y movimientos son DATOS DE EJEMPLO, no reales.
// ============================================================================

export type EstadoCita = "pendiente" | "confirmada" | "completada" | "cancelada" | "no-asistio";
export type MetodoPago = "tarjeta" | "efectivo" | "transferencia" | "mercadopago";
export type ProveedorPago = "stripe" | "mercadopago" | "sucursal" | "demo";

export type Pago = {
  proveedor: ProveedorPago;
  estado: "pagado" | "pendiente";
  referencia?: string;
  fecha?: string;
};

export type Cita = {
  id: string;
  clienta_id: string;
  clienta: string;
  servicio_id: string;
  servicio: string;
  categoria: Categoria;
  sucursal: SucursalId;
  especialista_id: string;
  inicio: string; // ISO
  duracion: number;
  precio: number;
  anticipo: number;
  estado: EstadoCita;
  metodo: MetodoPago;
  notas?: string;
  origen: "web" | "whatsapp" | "agendapro" | "mostrador";
  /** Pago del anticipo en línea (Stripe / Mercado Pago). */
  pago?: Pago;
  /** La clienta confirmó su asistencia desde su pase digital. */
  confirmadaPorClienta?: boolean;
  /** Hora en que recepción escaneó el QR del pase (llegada). */
  checkin?: string;
};

export type Clienta = {
  id: string;
  nombre: string;
  telefono: string;
  correo: string;
  sucursal: SucursalId;
  alta: string;
  cumple: string; // MM-DD
  notas: string;
  etiquetas: string[];
  /** Premios de la tarjeta de fidelidad ya canjeados. */
  canjes?: { fecha: string; premio: string }[];
};

export type Especialista = {
  id: string;
  nombre: string;
  rol: string;
  sucursal: SucursalId | "ambas";
  categorias: Categoria[];
  comision: number;
  activo: boolean;
  tono: "rosa" | "lila" | "durazno" | "menta" | "miel" | "cielo";
};

export type Producto = {
  id: string;
  nombre: string;
  categoria: "Uñas" | "Pestañas" | "Faciales" | "Cera" | "Cabello" | "Spa" | "Consumible";
  sucursal: SucursalId;
  existencias: number;
  minimo: number;
  costo: number;
  unidad: string;
};

export type Gasto = {
  id: string;
  concepto: string;
  categoria: "Renta" | "Insumos" | "Nómina" | "Servicios" | "Marketing" | "Otros";
  sucursal: SucursalId;
  monto: number;
  fecha: string;
};

export type Promocion = {
  id: string;
  titulo: string;
  descripcion: string;
  precio?: number;
  descuento?: number;
  canal: "Facebook" | "Instagram" | "WhatsApp" | "Sitio web";
  inicio: string;
  fin: string;
  activa: boolean;
};

export type Config = {
  anticipo: number;
  recordatorioHoras: number;
  mensajeBienvenida: string;
  politicaCancelacion: string;
  lealtadVisitas: number;
  lealtadDescuento: number;
  /** Sello de regalo al registrarse en la tarjeta digital. */
  lealtadSelloBienvenida: boolean;
};

export type Sesion = { nombre: string; correo: string; rol: "admin" | "recepcion" };

export type Estado = {
  version: number;
  servicios: Servicio[];
  citas: Cita[];
  clientas: Clienta[];
  equipo: Especialista[];
  productos: Producto[];
  gastos: Gasto[];
  promociones: Promocion[];
  config: Config;
  sesion: Sesion | null;
  filtroSucursal: SucursalId | "todas";
};

const CLAVE = "candybee-demo-v2";
const VERSION = 2;

// ---------- Semilla determinista ------------------------------------------
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const NOMBRES = [
  "Valeria Ortiz", "Daniela Ruiz", "Fernanda López", "Ximena Torres", "Mariana Cruz",
  "Regina Flores", "Sofía Mendoza", "Andrea Castillo", "Camila Herrera", "Paola Jiménez",
  "Renata Vargas", "Natalia Romero", "Lucía Navarro", "Isabela Ramos", "Montserrat Gil",
  "Alejandra Peña", "Karla Medina", "Jimena Aguilar", "Itzel Salazar", "Frida Morales",
  "Ana Paula Ríos", "Victoria Soto", "Carolina Vega", "Diana Guzmán", "Abril Domínguez",
  "Brenda Luna", "Michelle Rangel", "Elena Cortés", "Gabriela Islas", "Mía Cárdenas",
];

const EQUIPO: Especialista[] = [
  { id: "e1", nombre: "Melissa", rol: "Nail artist", sucursal: "studio", categorias: ["Manos", "Pies"], comision: 40, activo: true, tono: "rosa" },
  { id: "e2", nombre: "Brenda", rol: "Lash artist", sucursal: "studio", categorias: ["Pestañas", "Depilación con cera"], comision: 40, activo: true, tono: "lila" },
  { id: "e3", nombre: "Karen", rol: "Hair & make-up artist", sucursal: "studio", categorias: ["Hair Artist", "Maquillaje"], comision: 45, activo: true, tono: "durazno" },
  { id: "e4", nombre: "Diana", rol: "Cosmetóloga", sucursal: "spa", categorias: ["Faciales", "Despigmentación", "Depilación láser"], comision: 35, activo: true, tono: "menta" },
  { id: "e5", nombre: "Sandra", rol: "Masoterapeuta", sucursal: "spa", categorias: ["Masajes", "Moldeo corporal", "Experiencias"], comision: 35, activo: true, tono: "miel" },
  { id: "e6", nombre: "Lupita", rol: "Recepción y cera", sucursal: "ambas", categorias: ["Depilación con cera", "Pestañas"], comision: 30, activo: true, tono: "cielo" },
];

function especialistaPara(s: Servicio, r: () => number) {
  const aptas = EQUIPO.filter(
    (e) => e.categorias.includes(s.categoria) && (e.sucursal === s.sucursal || e.sucursal === "ambas"),
  );
  return (aptas.length ? aptas : EQUIPO)[Math.floor(r() * (aptas.length || EQUIPO.length))];
}

function semilla(): Estado {
  const r = rng(20261209);
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);

  const clientas: Clienta[] = NOMBRES.map((nombre, i) => {
    const alta = new Date(hoy);
    alta.setDate(alta.getDate() - Math.floor(20 + r() * 300));
    const usuario = nombre.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, ".");
    return {
      id: `c${i + 1}`,
      nombre,
      telefono: `55 ${String(1000 + Math.floor(r() * 8999))} ${String(1000 + Math.floor(r() * 8999))}`,
      correo: `${usuario}@ejemplo.com`,
      sucursal: r() > 0.45 ? "studio" : "spa",
      alta: alta.toISOString(),
      cumple: `${String(1 + Math.floor(r() * 12)).padStart(2, "0")}-${String(1 + Math.floor(r() * 28)).padStart(2, "0")}`,
      notas: ["Prefiere tonos nude", "Piel sensible, usar cera española", "Le gusta el volumen griego", "Alergia a látex", "", "Siempre pide a la misma especialista", ""][i % 7],
      etiquetas: [["VIP"], ["Nueva"], [], ["Frecuente"], ["Novia 2027"], [], ["Frecuente", "VIP"]][i % 7],
    };
  });

  // Servicios con más peso en la operación diaria (uñas, pestañas, faciales…)
  const populares = SERVICIOS.filter((s) => s.precio > 0 && !s.nombre.includes("Paquete") && !s.nombre.startsWith("Retiro"));
  const pesoCat: Partial<Record<Categoria, number>> = {
    Manos: 5, Pestañas: 4, Faciales: 3, Masajes: 3, "Hair Artist": 2, Pies: 2, "Depilación con cera": 2,
    Maquillaje: 1, "Depilación láser": 2, Despigmentación: 1, "Moldeo corporal": 1, Experiencias: 0.5,
  };
  const bolsa = populares.flatMap((s) => Array(Math.ceil((pesoCat[s.categoria] ?? 1) * 2)).fill(s) as Servicio[]);

  const citas: Cita[] = [];
  let n = 0;
  for (let d = -75; d <= 14; d++) {
    const dia = new Date(hoy);
    dia.setDate(dia.getDate() + d);
    const finDeSemana = dia.getDay() === 0 || dia.getDay() === 6;
    const cuantas = Math.floor((finDeSemana ? 9 : 6) + r() * 5 + (d > -30 ? 2 : 0));
    for (let k = 0; k < cuantas; k++) {
      const s = bolsa[Math.floor(r() * bolsa.length)];
      if (s.sucursal === "spa" && dia.getDay() === 2) continue; // Spa cierra martes
      const c = clientas[Math.floor(r() * clientas.length)];
      const e = especialistaPara(s, r);
      const apertura = s.sucursal === "spa" ? 10 : dia.getDay() === 6 ? 11 : 12;
      const cierre = s.sucursal === "studio" && dia.getDay() === 0 ? 17 : 19;
      const hora = apertura + Math.floor(r() * (cierre - apertura));
      const inicio = new Date(dia);
      inicio.setHours(hora, r() > 0.5 ? 30 : 0, 0, 0);
      const pasado = d < 0 || (d === 0 && hora < new Date().getHours());
      const x = r();
      const estado: EstadoCita = pasado
        ? x < 0.84 ? "completada" : x < 0.93 ? "cancelada" : "no-asistio"
        : x < 0.75 ? "confirmada" : "pendiente";
      const m = r();
      citas.push({
        id: `a${++n}`,
        clienta_id: c.id,
        clienta: c.nombre,
        servicio_id: s.id,
        servicio: s.nombre,
        categoria: s.categoria,
        sucursal: s.sucursal,
        especialista_id: e.id,
        inicio: inicio.toISOString(),
        duracion: s.duracion ?? 60,
        precio: s.precio,
        anticipo: estado === "pendiente" ? 0 : 100,
        estado,
        metodo: m < 0.5 ? "tarjeta" : m < 0.8 ? "efectivo" : "transferencia",
        origen: (["web", "whatsapp", "agendapro", "mostrador"] as const)[Math.floor(r() * 4)],
      });
    }
  }

  const productos: Producto[] = [
    ["Esmalte en gel (colores)", "Uñas", "studio", 64, 30, 145, "pzas"],
    ["Base y top coat gel", "Uñas", "studio", 9, 10, 260, "pzas"],
    ["Rubber base", "Uñas", "studio", 6, 6, 310, "pzas"],
    ["Polvo acrílico", "Uñas", "studio", 4, 5, 420, "frascos"],
    ["Polygel", "Uñas", "studio", 7, 4, 380, "tubos"],
    ["Pestañas pelo a pelo (bandejas)", "Pestañas", "studio", 22, 12, 180, "bandejas"],
    ["Adhesivo para pestañas", "Pestañas", "studio", 3, 4, 450, "frascos"],
    ["Kit de lifting", "Pestañas", "spa", 5, 3, 690, "kits"],
    ["Cera española", "Cera", "studio", 8, 6, 230, "kg"],
    ["Cera española", "Cera", "spa", 3, 6, 230, "kg"],
    ["Mascarilla de arcilla", "Faciales", "spa", 11, 6, 290, "frascos"],
    ["Ácido para peeling", "Faciales", "spa", 2, 3, 980, "frascos"],
    ["Sérum hidratante", "Faciales", "spa", 9, 5, 540, "frascos"],
    ["Aceite para masaje", "Spa", "spa", 6, 4, 320, "litros"],
    ["Velas aromáticas", "Spa", "spa", 18, 10, 85, "pzas"],
    ["Keratina profesional", "Cabello", "studio", 3, 2, 1450, "litros"],
    ["Toallas desechables", "Consumible", "spa", 140, 100, 3, "pzas"],
    ["Guantes de nitrilo", "Consumible", "studio", 2, 3, 210, "cajas"],
  ].map(([nombre, categoria, sucursal, existencias, minimo, costo, unidad], i) => ({
    id: `p${i + 1}`,
    nombre: nombre as string,
    categoria: categoria as Producto["categoria"],
    sucursal: sucursal as SucursalId,
    existencias: existencias as number,
    minimo: minimo as number,
    costo: costo as number,
    unidad: unidad as string,
  }));

  const gastos: Gasto[] = [];
  for (let mes = 2; mes >= 0; mes--) {
    const f = new Date(hoy.getFullYear(), hoy.getMonth() - mes, 3);
    const lista: [string, Gasto["categoria"], SucursalId, number][] = [
      ["Renta local Hipódromo", "Renta", "spa", 18500],
      ["Renta local Roma Sur", "Renta", "studio", 16000],
      ["Luz y agua", "Servicios", "spa", 2100 + Math.round(r() * 600)],
      ["Luz e internet", "Servicios", "studio", 1900 + Math.round(r() * 500)],
      ["Compra de insumos de uñas", "Insumos", "studio", 4200 + Math.round(r() * 1800)],
      ["Insumos faciales y spa", "Insumos", "spa", 3800 + Math.round(r() * 1500)],
      ["Anuncios Facebook e Instagram", "Marketing", "studio", 1500],
    ];
    lista.forEach(([concepto, categoria, sucursal, monto], i) =>
      gastos.push({ id: `g${mes}-${i}`, concepto, categoria, sucursal, monto, fecha: new Date(f.getTime() + i * 86400000).toISOString() }),
    );
  }

  const iso = (d: number) => {
    const x = new Date(hoy);
    x.setDate(x.getDate() + d);
    return x.toISOString().slice(0, 10);
  };

  return {
    version: VERSION,
    servicios: SERVICIOS.map((s) => ({ ...s })),
    citas,
    clientas,
    equipo: EQUIPO,
    productos,
    gastos,
    promociones: [
      { id: "pr1", titulo: "Combo Mani + Pedi + Calcio + Gelish", descripcion: "Publicado en Facebook. Hay dos precios publicados ($730 y $830): confirmar antes de difundir.", precio: 730, canal: "Facebook", inicio: iso(-30), fin: iso(10), activa: true },
      { id: "pr2", titulo: "Keratina 20% de descuento", descripcion: "Promoción publicada en Facebook sin precio final.", descuento: 20, canal: "Facebook", inicio: iso(-25), fin: iso(5), activa: true },
      { id: "pr3", titulo: "Pestañas de temporada", descripcion: "Mirada con volumen y efecto natural. Invitación a agendar por WhatsApp.", canal: "Instagram", inicio: iso(-20), fin: iso(20), activa: true },
      { id: "pr4", titulo: "Day Spa de cumpleaños", descripcion: "Experiencia de 1 h 30 min para celebrar a la cumpleañera.", precio: 900, canal: "WhatsApp", inicio: iso(0), fin: iso(60), activa: false },
    ],
    config: {
      anticipo: 100,
      recordatorioHoras: 24,
      mensajeBienvenida: "¡Hola, linda! Te esperamos con mucho cariño en CandyBee.",
      politicaCancelacion: "Por definir con el negocio: el sitio actual no publica política de cancelación ni de reembolso del anticipo.",
      lealtadVisitas: 8,
      lealtadDescuento: 15,
      lealtadSelloBienvenida: true,
    },
    sesion: null,
    filtroSucursal: "todas",
  };
}

// ---------- Almacén externo -----------------------------------------------
let estado: Estado | null = null;
const oyentes = new Set<() => void>();

function cargar(): Estado {
  if (estado) return estado;
  try {
    const crudo = localStorage.getItem(CLAVE);
    if (crudo) {
      const p = JSON.parse(crudo) as Estado;
      if (p.version === VERSION) return (estado = p);
    }
  } catch {
    /* almacenamiento no disponible: se usa la semilla en memoria */
  }
  estado = semilla();
  guardar();
  return estado;
}

function guardar() {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(estado));
  } catch {
    /* sin persistencia */
  }
}

function set(fn: (e: Estado) => Estado) {
  estado = fn(cargar());
  guardar();
  oyentes.forEach((o) => o());
}

const suscribir = (o: () => void) => {
  oyentes.add(o);
  const alCambiarOtraPestana = (ev: StorageEvent) => {
    if (ev.key === CLAVE) {
      estado = null;
      o();
    }
  };
  window.addEventListener("storage", alCambiarOtraPestana);
  return () => {
    oyentes.delete(o);
    window.removeEventListener("storage", alCambiarOtraPestana);
  };
};

const uid = (p: string) => `${p}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export const acciones = {
  entrar: (s: Sesion) => set((e) => ({ ...e, sesion: s })),
  salir: () => set((e) => ({ ...e, sesion: null })),
  filtrar: (f: Estado["filtroSucursal"]) => set((e) => ({ ...e, filtroSucursal: f })),
  reiniciar: () => {
    const sesion = cargar().sesion;
    estado = { ...semilla(), sesion };
    guardar();
    oyentes.forEach((o) => o());
  },

  // Citas
  crearCita: (c: Omit<Cita, "id">) => {
    const id = uid("a");
    set((e) => ({ ...e, citas: [...e.citas, { ...c, id }] }));
    return id;
  },
  estadoCita: (id: string, estadoCita: EstadoCita) =>
    set((e) => ({ ...e, citas: e.citas.map((c) => (c.id === id ? { ...c, estado: estadoCita } : c)) })),
  /** La clienta confirma desde su pase digital. */
  confirmarAsistencia: (id: string) =>
    set((e) => ({
      ...e,
      citas: e.citas.map((c) => (c.id === id && c.estado === "pendiente" ? { ...c, estado: "confirmada", confirmadaPorClienta: true } : c.id === id ? { ...c, confirmadaPorClienta: true } : c)),
    })),
  /** Recepción escanea el QR del pase: registra la llegada y suma el sello. */
  checkIn: (id: string) =>
    set((e) => ({
      ...e,
      citas: e.citas.map((c) => (c.id === id ? { ...c, estado: "completada", checkin: new Date().toISOString() } : c)),
    })),
  registrarPago: (id: string, pago: Pago) =>
    set((e) => ({ ...e, citas: e.citas.map((c) => (c.id === id ? { ...c, pago } : c)) })),

  // Fidelidad
  canjearPremio: (clientaId: string, premio: string) =>
    set((e) => ({
      ...e,
      clientas: e.clientas.map((c) =>
        c.id === clientaId ? { ...c, canjes: [...(c.canjes ?? []), { fecha: new Date().toISOString(), premio }] } : c,
      ),
    })),

  // Clientas
  guardarClienta: (c: Clienta) =>
    set((e) => ({
      ...e,
      clientas: e.clientas.some((x) => x.id === c.id) ? e.clientas.map((x) => (x.id === c.id ? c : x)) : [...e.clientas, c],
    })),
  nuevaClienta: (c: Omit<Clienta, "id" | "alta">) => {
    const id = uid("c");
    set((e) => ({ ...e, clientas: [...e.clientas, { ...c, id, alta: new Date().toISOString() }] }));
    return id;
  },

  // Servicios
  guardarServicio: (s: Servicio) =>
    set((e) => ({
      ...e,
      servicios: e.servicios.some((x) => x.id === s.id) ? e.servicios.map((x) => (x.id === s.id ? s : x)) : [...e.servicios, s],
    })),
  eliminarServicio: (id: string) => set((e) => ({ ...e, servicios: e.servicios.filter((s) => s.id !== id) })),

  // Equipo
  guardarEspecialista: (p: Especialista) =>
    set((e) => ({
      ...e,
      equipo: e.equipo.some((x) => x.id === p.id) ? e.equipo.map((x) => (x.id === p.id ? p : x)) : [...e.equipo, p],
    })),

  // Inventario
  ajustarExistencias: (id: string, delta: number) =>
    set((e) => ({
      ...e,
      productos: e.productos.map((p) => (p.id === id ? { ...p, existencias: Math.max(0, p.existencias + delta) } : p)),
    })),
  guardarProducto: (p: Producto) =>
    set((e) => ({
      ...e,
      productos: e.productos.some((x) => x.id === p.id) ? e.productos.map((x) => (x.id === p.id ? p : x)) : [...e.productos, p],
    })),

  // Caja
  nuevoGasto: (g: Omit<Gasto, "id">) => set((e) => ({ ...e, gastos: [...e.gastos, { ...g, id: uid("g") }] })),

  // Marketing
  guardarPromocion: (p: Promocion) =>
    set((e) => ({
      ...e,
      promociones: e.promociones.some((x) => x.id === p.id) ? e.promociones.map((x) => (x.id === p.id ? p : x)) : [...e.promociones, p],
    })),

  // Configuración
  guardarConfig: (c: Config) => set((e) => ({ ...e, config: c })),
};

export const nuevoId = uid;

/** Devuelve el estado o `null` mientras se hidrata en el cliente. */
export function useStore(): Estado | null {
  return useSyncExternalStore(suscribir, cargar, () => null);
}

/** Aplica el filtro global de sucursal del panel. */
export function porSucursal<T extends { sucursal: SucursalId | "ambas" }>(lista: T[], f: Estado["filtroSucursal"]) {
  return f === "todas" ? lista : lista.filter((x) => x.sucursal === f || x.sucursal === "ambas");
}
