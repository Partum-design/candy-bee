"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Clock, Search } from "lucide-react";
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
  const [todos, setTodos] = useState(false);
  const LIMITE = 12;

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
    <div className="catalogo">
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="inline-flex rounded-full bg-[#fcf3f4] p-1.5 ring-1 ring-ciruela/10">
          {(["studio", "spa"] as const).map((s) => (
            <button
              key={s}
              onClick={() => {
                setSucursal(s);
                setCategoria("todas");
                setTodos(false);
              }}
              className={`rounded-full px-5 py-2.5 text-sm font-semibold transition-all duration-300 ${
                sucursal === s ? "bg-noche text-white shadow-md" : "text-ciruela-suave hover:text-noche"
              }`}
            >
              {s === "studio" ? "Studio · Roma Sur" : "Spa · Hipódromo"}
            </button>
          ))}
        </div>
        <label className="relative w-full lg:w-72">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-rosa-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar servicio" placeholder="Buscar servicio…" className="campo" style={{ paddingLeft: "2.6rem" }} />
        </label>
      </div>

      <div className="scroll-x -mx-1 mb-6 flex gap-2 px-1 pb-2">
        <button className={`chip ${categoria === "todas" ? "is-on" : ""}`} onClick={() => { setCategoria("todas"); setTodos(false); }}>
          Todo
        </button>
        {disponibles.map((c) => (
          <button key={c.id} className={`chip ${categoria === c.id ? "is-on" : ""}`} onClick={() => { setCategoria(c.id); setTodos(false); }}>
            <IconoCategoria categoria={c.id} className="h-3.5 w-3.5" /> {c.id}
          </button>
        ))}
      </div>

      <div className="grid gap-x-10 md:grid-cols-2">
        {(todos || q ? lista : lista.slice(0, LIMITE)).map((s) => (
          <div key={s.id} className="group flex items-start gap-4 border-b border-ciruela/10 py-5">
            <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-rosa-50 text-rosa-600 transition-colors group-hover:bg-noche group-hover:text-white">
              <IconoCategoria categoria={s.categoria} className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline gap-3">
                <p className="font-semibold leading-snug text-noche">{s.nombre}</p>
                <span className="mb-1 hidden flex-1 border-b border-dotted border-ciruela/25 sm:block" aria-hidden />
                <p className={`ml-auto shrink-0 font-semibold tabular-nums ${s.precio === 0 ? "text-emerald-700" : "text-noche"}`}>{precioTexto(s.precio)}</p>
              </div>
              <p className="mt-1 flex items-center gap-1 text-xs font-medium text-ciruela-suave">
                <Clock className="h-3 w-3" /> {formatoDuracion(s.duracion)} · {s.categoria}
              </p>
              {s.nota && <p className="mt-1.5 text-xs leading-relaxed text-ciruela-suave">{s.nota}</p>}
              <Link href={`/reservar?servicio=${s.id}`} className="mt-2 inline-block text-xs font-semibold text-rosa-600 opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100 max-md:opacity-100">
                Agendar este servicio →
              </Link>
            </div>
          </div>
        ))}
        {!lista.length && <p className="py-10 text-center text-sm text-ciruela-suave md:col-span-2">No encontramos servicios con ese nombre.</p>}
      </div>
      {!q && lista.length > LIMITE && (
        <div className="mt-10 text-center">
          <button type="button" onClick={() => setTodos((v) => !v)} className="btn-claro px-7 py-3.5 text-sm">
            {todos ? "Mostrar menos" : `Ver los ${lista.length} servicios`}
          </button>
        </div>
      )}
    </div>
  );
}
