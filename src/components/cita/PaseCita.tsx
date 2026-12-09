"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  CalendarCheck2,
  CalendarPlus,
  CheckCircle2,
  Clock,
  CreditCard,
  Download,
  MapPin,
  Navigation,
  Share2,
  Sparkles,
  XCircle,
} from "lucide-react";
import { NEGOCIO, SUCURSALES, formatoDuracion, mxn } from "@/lib/catalogo";
import { descargarIcs, folio, urlGoogleCalendar, urlOutlook, type DatosPase } from "@/lib/pase";
import type { Cita } from "@/lib/store";
import { CodigoQR } from "@/components/ui/CodigoQR";
import { GoogleMark } from "@/components/pagos/Marcas";
import { AbejaAmigable, WhatsAppIcon } from "@/components/marca";

const ESTADOS: Record<string, { t: string; c: string }> = {
  pendiente: { t: "Por confirmar", c: "bg-miel-100 text-miel-600" },
  confirmada: { t: "Confirmada", c: "bg-menta text-emerald-700" },
  completada: { t: "Asistida", c: "bg-cielo text-sky-700" },
  cancelada: { t: "Cancelada", c: "bg-rosa-100 text-rosa-700" },
  "no-asistio": { t: "No asistió", c: "bg-rosa-100 text-rosa-700" },
};

/** Pase digital de la cita: QR para recepción, calendario y acciones. */
export function PaseCita({
  datos,
  ruta,
  cita,
  onConfirmar,
  onCancelar,
}: {
  datos: DatosPase;
  ruta: string;
  cita?: Cita | null;
  onConfirmar?: () => void;
  onCancelar?: () => void;
}) {
  const [origen, setOrigen] = useState("");
  const [copiado, setCopiado] = useState(false);
  useEffect(() => setOrigen(window.location.origin), []);

  const url = origen ? `${origen}${ruta}` : "";
  const suc = SUCURSALES.find((s) => s.id === datos.u);
  const inicio = new Date(datos.f);
  const estado = cita?.estado ?? "confirmada";
  const e = ESTADOS[estado];
  const pagado = cita?.pago?.estado === "pagado" || datos.a === 0;
  const resta = datos.p - (pagado ? datos.a : 0);
  const futuro = inicio > new Date();

  const compartir = async () => {
    const texto = `Mi cita en CandyBee: ${datos.s}, ${inicio.toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long" })} a las ${inicio.toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" })}.`;
    if (navigator.share) {
      try {
        await navigator.share({ title: "Mi cita en CandyBee", text: texto, url });
        return;
      } catch {
        /* cancelado */
      }
    }
    await navigator.clipboard?.writeText(`${texto} ${url}`);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 1800);
  };

  return (
    <div className="pase anim-in mx-auto w-full max-w-md overflow-hidden">
      {/* Cabecera */}
      <div className="tarjeta-cb rounded-b-none px-6 pb-7 pt-6">
        <div className="relative flex items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-miel-200">Pase de cita</p>
            <p className="mt-1 text-2xl font-bold leading-tight">{datos.s}</p>
            <p className="mt-1 text-sm text-white/75">{datos.n}</p>
          </div>
          <AbejaAmigable size={52} animada />
        </div>
        <div className="relative mt-5 grid grid-cols-3 gap-2 text-center">
          <Dato k="Día" v={inicio.toLocaleDateString("es-MX", { day: "numeric", month: "short" })} />
          <Dato k="Hora" v={inicio.toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" })} />
          <Dato k="Duración" v={formatoDuracion(datos.d)} />
        </div>
      </div>

      {/* QR */}
      <div className="flex flex-col items-center px-6 pb-6 pt-6">
        <span className={`pill ${e.c}`}>
          {estado === "cancelada" ? <XCircle className="h-3.5 w-3.5" /> : <CheckCircle2 className="h-3.5 w-3.5" />} {e.t}
          {cita?.confirmadaPorClienta && estado === "confirmada" ? " por ti" : ""}
        </span>
        {url ? <CodigoQR valor={url} size={216} className="mt-4 ring-1 ring-rosa-100" /> : <div className="mt-4 h-[216px] w-[216px] animate-pulse rounded-3xl bg-rosa-50" />}
        <p className="mt-3 font-mono text-sm font-bold tracking-widest text-ciruela">{folio(datos.i)}</p>
        <p className="mt-1 text-center text-xs text-ciruela-suave">Muestra este código en recepción al llegar: registra tu visita y suma un sello a tu tarjeta.</p>
      </div>

      <div className="pase-corte mx-0" />

      {/* Detalle */}
      <div className="space-y-3 px-6 py-5 text-sm">
        <p className="flex gap-3">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-rosa-500" />
          <span>
            <span className="font-bold">{suc?.nombre}</span>
            <span className="block text-xs text-ciruela-suave">{suc?.direccion}</span>
          </span>
        </p>
        <p className="flex gap-3">
          <CreditCard className="mt-0.5 h-4 w-4 shrink-0 text-rosa-500" />
          <span className="flex-1">
            {datos.a > 0 ? (
              <>
                Anticipo {mxn.format(datos.a)} <span className={`pill ml-1 ${pagado ? "bg-menta text-emerald-700" : "bg-miel-100 text-miel-600"}`}>{pagado ? "pagado" : "pendiente"}</span>
                <span className="block text-xs text-ciruela-suave">Resta en sucursal: {mxn.format(Math.max(0, resta))}</span>
              </>
            ) : (
              <>{datos.p > 0 ? `Pagas ${mxn.format(datos.p)} en sucursal` : "Servicio sin costo"}</>
            )}
          </span>
        </p>
      </div>

      {/* Acciones */}
      <div className="space-y-3 px-6 pb-6">
        {futuro && estado !== "cancelada" && (
          <>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-ciruela-suave">Agrégala a tu calendario</p>
            <div className="grid grid-cols-3 gap-2">
              <a href={urlGoogleCalendar(datos, url)} target="_blank" rel="noopener noreferrer" className="btn-blanco flex-col gap-1 rounded-2xl px-2 py-3 text-[11px]">
                <GoogleMark className="h-5 w-5" /> Google
              </a>
              <button onClick={() => descargarIcs(datos, url)} className="btn-blanco flex-col gap-1 rounded-2xl px-2 py-3 text-[11px]">
                <Download className="h-5 w-5" /> Apple / .ics
              </button>
              <a href={urlOutlook(datos)} target="_blank" rel="noopener noreferrer" className="btn-blanco flex-col gap-1 rounded-2xl px-2 py-3 text-[11px]">
                <CalendarPlus className="h-5 w-5" /> Outlook
              </a>
            </div>
          </>
        )}
        {onConfirmar && futuro && estado === "pendiente" && (
          <button onClick={onConfirmar} className="btn-rosa w-full py-3 text-sm">
            <CalendarCheck2 className="h-4 w-4" /> Confirmar mi asistencia
          </button>
        )}
        <div className="grid grid-cols-2 gap-2">
          <button onClick={compartir} className="btn-blanco py-2.5 text-xs">
            <Share2 className="h-4 w-4" /> {copiado ? "Enlace copiado" : "Compartir"}
          </button>
          <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(suc?.direccion ?? "CandyBee")}`} target="_blank" rel="noopener noreferrer" className="btn-blanco py-2.5 text-xs">
            <Navigation className="h-4 w-4" /> Cómo llegar
          </a>
          <a href={NEGOCIO.whatsapp} target="_blank" rel="noopener noreferrer" className="btn-blanco py-2.5 text-xs">
            <WhatsAppIcon /> Reagendar
          </a>
          <Link href={cita ? `/tarjeta?c=${cita.clienta_id}` : "/tarjeta"} className="btn-blanco py-2.5 text-xs">
            <Sparkles className="h-4 w-4" /> Mi tarjeta
          </Link>
        </div>
        {onCancelar && futuro && (estado === "pendiente" || estado === "confirmada") && (
          <button onClick={onCancelar} className="mx-auto flex items-center gap-1.5 pt-1 text-xs font-bold text-ciruela-suave hover:text-rosa-600">
            <Clock className="h-3.5 w-3.5" /> No podré asistir, cancelar cita
          </button>
        )}
      </div>
    </div>
  );
}

function Dato({ k, v }: { k: string; v: string }) {
  return (
    <div className="rounded-2xl bg-white/10 px-2 py-2 ring-1 ring-white/15">
      <p className="text-[10px] font-bold uppercase tracking-wider text-white/60">{k}</p>
      <p className="text-sm font-bold">{v}</p>
    </div>
  );
}
