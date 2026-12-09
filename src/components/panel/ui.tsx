"use client";

import { X } from "lucide-react";
import type { ReactNode } from "react";
import type { EstadoCita } from "@/lib/store";

export function Encabezado({ kicker, titulo, lead, extra }: { kicker: string; titulo: string; lead?: string; extra?: ReactNode }) {
  return (
    <div className="anim-in mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="kicker">{kicker}</p>
        <h1 className="mt-1 text-2xl font-bold sm:text-3xl">{titulo}</h1>
        {lead && <p className="mt-1 max-w-2xl text-sm text-ciruela-suave">{lead}</p>}
      </div>
      {extra && <div className="flex flex-wrap gap-2">{extra}</div>}
    </div>
  );
}

type Tono = "rosa" | "lila" | "durazno" | "menta" | "miel" | "cielo";

/** Mosaico pastel con icono en hexágono, al estilo de las referencias. */
export function Kpi({
  icono,
  label,
  valor,
  nota,
  tono = "rosa",
  className = "",
}: {
  icono: ReactNode;
  label: string;
  valor: string;
  nota?: string;
  tono?: Tono;
  className?: string;
}) {
  return (
    <div className={`card-hover anim-in relative overflow-hidden rounded-[1.75rem] p-5 shadow-sm tono-${tono} ${className}`}>
      <span className="hex absolute -bottom-7 -right-5 h-24 w-28 bg-white/40" />
      <span className="hex relative grid h-11 w-12 place-items-center bg-white/80 text-rosa-600 shadow-sm">{icono}</span>
      <p className="relative mt-4 text-2xl font-bold tabular-nums">{valor}</p>
      <p className="relative text-sm font-semibold text-ciruela">{label}</p>
      {nota && <p className="relative mt-1 text-[11px] text-ciruela-suave">{nota}</p>}
    </div>
  );
}

/** Mini mosaico tipo "quick glance". */
export function MiniKpi({ icono, valor, label, tono = "rosa" }: { icono: ReactNode; valor: string; label: string; tono?: Tono }) {
  return (
    <div className={`flex flex-col items-center rounded-3xl px-3 py-3 text-center tono-${tono}`}>
      <span className="text-rosa-700">{icono}</span>
      <span className="mt-1 text-sm font-bold tabular-nums">{valor}</span>
      <span className="text-[9px] font-bold uppercase tracking-wider text-ciruela-suave">{label}</span>
    </div>
  );
}

export function Tarjeta({ titulo, icono, extra, children, className = "" }: { titulo?: string; icono?: ReactNode; extra?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`card anim-in p-5 sm:p-6 ${className}`}>
      {(titulo || extra) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          {titulo && (
            <h2 className="flex items-center gap-2 rounded-full bg-rosa-50 py-1.5 pl-2 pr-4 text-sm font-bold">
              {icono && <span className="hex grid h-7 w-8 place-items-center bg-white text-rosa-500">{icono}</span>}
              {titulo}
            </h2>
          )}
          {extra}
        </div>
      )}
      {children}
    </section>
  );
}

const ESTADOS: Record<EstadoCita, { label: string; clase: string }> = {
  pendiente: { label: "Pendiente", clase: "bg-miel-100 text-miel-600" },
  confirmada: { label: "Confirmada", clase: "bg-rosa-100 text-rosa-700" },
  completada: { label: "Completada", clase: "bg-emerald-50 text-emerald-700" },
  cancelada: { label: "Cancelada", clase: "bg-slate-100 text-slate-500" },
  "no-asistio": { label: "No asistió", clase: "bg-orange-50 text-orange-600" },
};

export function EstadoPill({ estado }: { estado: EstadoCita }) {
  const e = ESTADOS[estado];
  return <span className={`pill ${e.clase}`}>{e.label}</span>;
}
export const ETIQUETA_ESTADO = Object.fromEntries(Object.entries(ESTADOS).map(([k, v]) => [k, v.label])) as Record<EstadoCita, string>;

export function SucursalPill({ s }: { s: "spa" | "studio" | "ambas" }) {
  const m = { spa: ["Spa", "bg-lila text-purple-700"], studio: ["Studio", "bg-rosa-100 text-rosa-700"], ambas: ["Ambas", "bg-miel-100 text-miel-600"] }[s];
  return <span className={`pill ${m[1]}`}>{m[0]}</span>;
}

export function Modal({ abierto, titulo, onCerrar, children }: { abierto: boolean; titulo: string; onCerrar: () => void; children: ReactNode }) {
  if (!abierto) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ciruela/30 p-4 backdrop-blur-sm" onClick={onCerrar}>
      <div className="card anim-in max-h-[90vh] w-full max-w-lg overflow-y-auto p-6 sm:p-7" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal>
        <div className="mb-5 flex items-center justify-between">
          <h3 className="text-lg font-bold">{titulo}</h3>
          <button onClick={onCerrar} className="grid h-8 w-8 place-items-center rounded-full bg-rosa-50 text-rosa-600" aria-label="Cerrar">
            <X className="h-4 w-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Campo({ label, children, className = "" }: { label: string; children: ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="etiqueta">{label}</span>
      {children}
    </label>
  );
}

export function Barra({ valor, color = "var(--rosa-grad)" }: { valor: number; color?: string }) {
  return (
    <div className="h-2.5 w-full overflow-hidden rounded-full bg-rosa-100">
      <div className="h-full rounded-full" style={{ width: `${Math.max(2, Math.min(100, valor * 100))}%`, background: color }} />
    </div>
  );
}

export const AVATAR_TONO: Record<string, string> = {
  rosa: "linear-gradient(135deg,#ffadc8,#ec5a91)",
  lila: "linear-gradient(135deg,#d9c2ff,#a87ef0)",
  durazno: "linear-gradient(135deg,#ffcfae,#f59a6b)",
  menta: "linear-gradient(135deg,#a8e6cc,#4fb894)",
  miel: "linear-gradient(135deg,#f6dd96,#d9a943)",
  cielo: "linear-gradient(135deg,#bcd3ff,#6f9bf0)",
};

export function AvatarHex({ nombre, tono = "rosa", size = 36 }: { nombre: string; tono?: string; size?: number }) {
  const ini = nombre
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0])
    .join("");
  return (
    <span className="hex grid shrink-0 place-items-center text-xs font-bold text-white" style={{ width: size * 1.1, height: size, background: AVATAR_TONO[tono] ?? AVATAR_TONO.rosa }}>
      {ini}
    </span>
  );
}

export const COLORES_GRAFICA = ["#ec5a91", "#d9a943", "#b48cf0", "#f59a6b", "#4fb894", "#6f9bf0", "#ffadc8", "#8c2149", "#ecc76b", "#a8e6cc", "#d9c2ff", "#ffcfae"];
