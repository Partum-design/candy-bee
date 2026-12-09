"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Clock, Search, Sparkles } from "lucide-react";
import { CATEGORIAS, SERVICIOS, formatoDuracion, precioTexto, type Categoria, type SucursalId } from "@/lib/catalogo";
import { useStore } from "@/lib/store";
import { IconoCategoria } from "@/components/marca";

// Catálogo público. Lee del almacén (para que los cambios hechos en el panel
// se vean aquí) y cae al catálogo original mientras hidrata.
export function CatalogoExplorer() {
  const store = useStore();
  const servicios = (store?.servicios ?? SERVICIOS).filter((s) => s.activo);
  const [sucursal, setSucursal] = useState<SucursalId>("studio");
  const [categoria, setCategoria] = useState<Categoria | "todas">("todas");
  const [q, setQ] = useState("");

  const disponibles = useMemo(
    () => CATEGORIAS.filter((c) => servicios.some((s) => s.sucursal === sucursal && s.categoria === c.id)),
    [servicios, sucursal],
  );

  const lista = servicios.filter(
    (s) =>
      s.sucursal === sucursal &&
      (categoria === "todas" || s.categoria === categoria) &&
      s.nombre.toLowerCase().includes(q.toLowerCase()),
  );

  return (
    <div className="card p-5 sm:p-8">
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="inline-flex rounded-full bg-rosa-50 p-1.5 ring-1 ring-rosa-100">
          {(["studio", "spa"] as const).map((s) => (
            <button
              key={s}
              onClick={() => {
                setSucursal(s);
                setCategoria("todas");
              }}
              className={`rounded-full px-5 py-2 text-sm font-bold transition-all ${
                sucursal === s ? "bg-white text-rosa-700 shadow-md" : "text-ciruela-suave hover:text-rosa-700"
              }`}
            >
              {s === "studio" ? "Studio · Roma Sur" : "Spa · Hipódromo"}
            </button>
          ))}
        </div>
        <label className="relative w-full lg:w-72">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-rosa-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar servicio…" className="campo pl-10" />
        </label>
      </div>

      <div className="scroll-x -mx-1 mb-6 flex gap-2 px-1 pb-2">
        <button className={`chip ${categoria === "todas" ? "is-on" : ""}`} onClick={() => setCategoria("todas")}>
          <Sparkles className="h-3.5 w-3.5" /> Todo
        </button>
        {disponibles.map((c) => (
          <button key={c.id} className={`chip ${categoria === c.id ? "is-on" : ""}`} onClick={() => setCategoria(c.id)}>
            <IconoCategoria categoria={c.id} className="h-3.5 w-3.5" /> {c.id}
          </button>
        ))}
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {lista.map((s) => (
          <div key={s.id} className="group flex items-start gap-4 rounded-3xl border border-rosa-100 bg-rosa-50/40 p-4 transition-colors hover:border-rosa-200 hover:bg-white">
            <span className="hex mt-0.5 grid h-10 w-11 shrink-0 place-items-center bg-white text-rosa-600 shadow-sm">
              <IconoCategoria categoria={s.categoria} className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-3">
                <p className="font-bold leading-tight">{s.nombre}</p>
                <p className={`shrink-0 font-bold ${s.precio === 0 ? "text-emerald-600" : "text-rosa-600"}`}>{precioTexto(s.precio)}</p>
              </div>
              <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-ciruela-suave">
                <Clock className="h-3 w-3" /> {formatoDuracion(s.duracion)} · {s.categoria}
              </p>
              {s.nota && <p className="mt-1.5 text-xs leading-relaxed text-ciruela-suave">{s.nota}</p>}
              <Link href={`/reservar?servicio=${s.id}`} className="mt-2 inline-block text-xs font-bold text-rosa-600 opacity-80 group-hover:opacity-100">
                Agendar este servicio →
              </Link>
            </div>
          </div>
        ))}
        {!lista.length && <p className="py-10 text-center text-sm text-ciruela-suave md:col-span-2">No encontramos servicios con ese nombre.</p>}
      </div>
    </div>
  );
}
