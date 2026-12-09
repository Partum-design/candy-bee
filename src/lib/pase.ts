import { SUCURSALES, type SucursalId } from "./catalogo";
import type { Cita } from "./store";

// ============================================================================
// Pase digital de la cita. El QR lleva la URL /cita/<id>?d=<token>; el token
// trae los datos mínimos para que el pase se vea en cualquier teléfono aunque
// la cita viva en otro navegador (fase de diseño, sin base de datos). Con base
// de datos, el token se sustituye por una firma HMAC y el pase se lee del
// servidor.
// ============================================================================

export type DatosPase = {
  i: string; // id
  s: string; // servicio
  u: SucursalId;
  f: string; // inicio ISO
  d: number; // duración min
  n: string; // clienta
  p: number; // precio
  a: number; // anticipo
};

const b64url = {
  enc(txt: string) {
    const bytes = new TextEncoder().encode(txt);
    let bin = "";
    bytes.forEach((b) => (bin += String.fromCharCode(b)));
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  },
  dec(t: string) {
    const bin = atob(t.replace(/-/g, "+").replace(/_/g, "/"));
    return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
  },
};

export const datosDeCita = (c: Cita): DatosPase => ({
  i: c.id,
  s: c.servicio,
  u: c.sucursal,
  f: c.inicio,
  d: c.duracion,
  n: c.clienta,
  p: c.precio,
  a: c.anticipo,
});

export const codificarPase = (d: DatosPase) => b64url.enc(JSON.stringify(d));

export function decodificarPase(t: string | null | undefined): DatosPase | null {
  if (!t) return null;
  try {
    const d = JSON.parse(b64url.dec(t)) as DatosPase;
    return d && d.i && d.f ? d : null;
  } catch {
    return null;
  }
}

export const rutaPase = (c: Cita) => `/cita/${c.id}?d=${codificarPase(datosDeCita(c))}`;

/** Folio legible para recepción. */
export const folio = (id: string) => `#${id.replace(/[^a-z0-9]/gi, "").slice(-6).toUpperCase()}`;

// ---------- Calendarios ----------------------------------------------------
const fechaUTC = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

function evento(d: DatosPase) {
  const inicio = new Date(d.f);
  const fin = new Date(inicio.getTime() + d.d * 60000);
  const suc = SUCURSALES.find((s) => s.id === d.u);
  return {
    inicio,
    fin,
    titulo: `${d.s} · CandyBee`,
    lugar: suc ? `${suc.nombre}, ${suc.direccion}` : "CandyBee",
    detalle: `Tu cita en ${suc?.nombre ?? "CandyBee"}. Presenta tu pase con QR al llegar. Folio ${folio(d.i)}.`,
  };
}

/** Enlace "Agregar a Google Calendar" (no requiere credenciales). */
export function urlGoogleCalendar(d: DatosPase, urlPase?: string) {
  const e = evento(d);
  const q = new URLSearchParams({
    action: "TEMPLATE",
    text: e.titulo,
    dates: `${fechaUTC(e.inicio)}/${fechaUTC(e.fin)}`,
    details: urlPase ? `${e.detalle}\n${urlPase}` : e.detalle,
    location: e.lugar,
    ctz: "America/Mexico_City",
  });
  return `https://calendar.google.com/calendar/render?${q}`;
}

export function urlOutlook(d: DatosPase) {
  const e = evento(d);
  const q = new URLSearchParams({
    path: "/calendar/action/compose",
    rru: "addevent",
    subject: e.titulo,
    startdt: e.inicio.toISOString(),
    enddt: e.fin.toISOString(),
    location: e.lugar,
    body: e.detalle,
  });
  return `https://outlook.live.com/calendar/0/deeplink/compose?${q}`;
}

/** Archivo .ics para Apple Calendar y cualquier otro calendario. */
export function descargarIcs(d: DatosPase, urlPase?: string) {
  const e = evento(d);
  const esc = (t: string) => t.replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n");
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//CandyBee Studio//Citas//ES",
    "BEGIN:VEVENT",
    `UID:${d.i}@candybee.mx`,
    `DTSTAMP:${fechaUTC(new Date())}`,
    `DTSTART:${fechaUTC(e.inicio)}`,
    `DTEND:${fechaUTC(e.fin)}`,
    `SUMMARY:${esc(e.titulo)}`,
    `LOCATION:${esc(e.lugar)}`,
    `DESCRIPTION:${esc(urlPase ? `${e.detalle}\n${urlPase}` : e.detalle)}`,
    "BEGIN:VALARM",
    "TRIGGER:-PT2H",
    "ACTION:DISPLAY",
    "DESCRIPTION:Tu cita en CandyBee",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `cita-candybee-${folio(d.i).slice(1)}.ics`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
