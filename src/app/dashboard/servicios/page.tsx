"use client";

import { useState } from "react";
import { Clock, Layers, Pencil, Plus, Search, Sparkles, Tag, Trash2 } from "lucide-react";
import { CATEGORIAS, formatoDuracion, mxn, precioTexto, type Categoria, type Servicio, type SucursalId } from "@/lib/catalogo";
import { acciones, nuevoId, porSucursal, useStore } from "@/lib/store";
import { Campo, Encabezado, Kpi, Modal, SucursalPill } from "@/components/panel/ui";
import { IconoCategoria } from "@/components/marca";

export default function ServiciosPage() {
  const store = useStore()!;
  const [cat, setCat] = useState<Categoria | "todas">("todas");
  const [q, setQ] = useState("");
  const [editar, setEditar] = useState<Servicio | null>(null);

  const base = porSucursal(store.servicios, store.filtroSucursal);
  const lista = base.filter((s) => (cat === "todas" || s.categoria === cat) && s.nombre.toLowerCase().includes(q.toLowerCase()));
  const conPrecio = base.filter((s) => s.precio > 0);
  const grupos = CATEGORIAS.filter((c) => lista.some((s) => s.categoria === c.id));

  return (
    <div>
      <Encabezado
        kicker="Catálogo"
        titulo="Servicios y precios"
        lead="Catálogo real de AgendaPro para ambas sucursales. Los cambios se reflejan al instante en el sitio público y en la reserva en línea."
        extra={
          <button
            onClick={() => setEditar({ id: "", sucursal: store.filtroSucursal === "spa" ? "spa" : "studio", categoria: "Manos", nombre: "", duracion: 60, precio: 0, nota: "", activo: true })}
            className="btn-rosa px-5 py-2.5 text-sm"
          >
            <Plus className="h-4 w-4" /> Nuevo servicio
          </button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi tono="rosa" icono={<Sparkles className="h-5 w-5" />} valor={String(base.length)} label="Servicios" nota={`${base.filter((s) => s.activo).length} visibles al público`} />
        <Kpi tono="lila" icono={<Layers className="h-5 w-5" />} valor={String(new Set(base.map((s) => s.categoria)).size)} label="Categorías" />
        <Kpi tono="miel" icono={<Tag className="h-5 w-5" />} valor={mxn.format(conPrecio.reduce((s, x) => s + x.precio, 0) / Math.max(1, conPrecio.length))} label="Precio promedio" />
        <Kpi
          tono="durazno"
          icono={<Tag className="h-5 w-5" />}
          valor={`${mxn.format(Math.min(...conPrecio.map((s) => s.precio)))} – ${mxn.format(Math.max(...conPrecio.filter((s) => !s.nombre.includes("Paquete")).map((s) => s.precio)))}`}
          label="Rango sin paquetes láser"
        />
      </div>

      <div className="card mb-6 p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <label className="relative lg:w-72">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-rosa-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar servicio…" className="campo pl-10" />
          </label>
          <div className="scroll-x flex gap-2 pb-1">
            <button className={`chip ${cat === "todas" ? "is-on" : ""}`} onClick={() => setCat("todas")}>Todas</button>
            {CATEGORIAS.filter((c) => base.some((s) => s.categoria === c.id)).map((c) => (
              <button key={c.id} className={`chip ${cat === c.id ? "is-on" : ""}`} onClick={() => setCat(c.id)}>
                <IconoCategoria categoria={c.id} className="h-3.5 w-3.5" /> {c.id} <span className="opacity-60">{base.filter((s) => s.categoria === c.id).length}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-8">
        {grupos.map((g) => (
          <section key={g.id}>
            <div className="mb-3 flex items-center gap-3">
              <span className={`hex grid h-10 w-11 place-items-center text-rosa-700 tono-${g.tono}`}><IconoCategoria categoria={g.id} className="h-5 w-5" /></span>
              <h2 className="text-lg font-bold">{g.id}</h2>
              <span className="text-xs font-bold text-ciruela-suave">{g.resumen}</span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {lista
                .filter((s) => s.categoria === g.id)
                .map((s) => (
                  <article key={s.id} className={`card card-hover relative overflow-hidden p-4 ${s.activo ? "" : "opacity-55"}`}>
                    <span className={`hex absolute -right-5 -top-5 h-16 w-20 opacity-60 tono-${g.tono}`} />
                    <div className="relative flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-bold leading-tight">{s.nombre}</p>
                        <p className="mt-1 flex items-center gap-2 text-xs text-ciruela-suave">
                          <Clock className="h-3 w-3" /> {formatoDuracion(s.duracion)} <SucursalPill s={s.sucursal} />
                        </p>
                      </div>
                      <p className={`relative shrink-0 text-lg font-bold ${s.precio === 0 ? "text-emerald-600" : "text-rosa-600"}`}>{precioTexto(s.precio)}</p>
                    </div>
                    <p className="relative mt-2 line-clamp-2 min-h-8 text-xs text-ciruela-suave">{s.nota || "Sin descripción publicada"}</p>
                    <div className="relative mt-3 flex items-center justify-between border-t border-rosa-100 pt-3">
                      <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-ciruela-suave">
                        <span className={`relative h-5 w-9 rounded-full transition-colors ${s.activo ? "bg-rosa-500" : "bg-rosa-100"}`}>
                          <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${s.activo ? "left-[18px]" : "left-0.5"}`} />
                        </span>
                        <input type="checkbox" className="sr-only" checked={s.activo} onChange={() => acciones.guardarServicio({ ...s, activo: !s.activo })} />
                        {s.activo ? "Visible" : "Oculto"}
                      </label>
                      <button onClick={() => setEditar(s)} className="flex items-center gap-1 text-xs font-bold text-rosa-600">
                        <Pencil className="h-3.5 w-3.5" /> Editar
                      </button>
                    </div>
                  </article>
                ))}
            </div>
          </section>
        ))}
        {!grupos.length && <p className="py-10 text-center text-sm text-ciruela-suave">No hay servicios con ese filtro.</p>}
      </div>

      {editar && <EditarServicio key={editar.id || "nuevo"} servicio={editar} onCerrar={() => setEditar(null)} />}
    </div>
  );
}

function EditarServicio({ servicio, onCerrar }: { servicio: Servicio; onCerrar: () => void }) {
  const [f, setF] = useState(servicio);
  return (
    <Modal abierto titulo={f.id ? "Editar servicio" : "Nuevo servicio"} onCerrar={onCerrar}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo label="Nombre" className="sm:col-span-2"><input className="campo" value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} /></Campo>
        <Campo label="Categoría">
          <select className="campo" value={f.categoria} onChange={(e) => setF({ ...f, categoria: e.target.value as Categoria })}>
            {CATEGORIAS.map((c) => <option key={c.id} value={c.id}>{c.id}</option>)}
          </select>
        </Campo>
        <Campo label="Sucursal">
          <select className="campo" value={f.sucursal} onChange={(e) => setF({ ...f, sucursal: e.target.value as SucursalId })}>
            <option value="studio">Studio · Roma Sur</option>
            <option value="spa">Spa · Hipódromo</option>
          </select>
        </Campo>
        <Campo label="Duración (min)"><input type="number" min={5} step={5} className="campo" value={f.duracion ?? ""} onChange={(e) => setF({ ...f, duracion: e.target.value ? Number(e.target.value) : null })} /></Campo>
        <Campo label="Precio (MXN)"><input type="number" min={0} className="campo" value={f.precio} onChange={(e) => setF({ ...f, precio: Number(e.target.value) })} /></Campo>
        <Campo label="Descripción" className="sm:col-span-2"><textarea rows={3} className="campo" value={f.nota} onChange={(e) => setF({ ...f, nota: e.target.value })} /></Campo>
      </div>
      <div className="mt-6 flex gap-3">
        {f.id && (
          <button
            onClick={() => {
              if (confirm(`¿Eliminar "${f.nombre}" del catálogo?`)) {
                acciones.eliminarServicio(f.id);
                onCerrar();
              }
            }}
            className="btn-blanco px-4 py-3 text-sm"
            aria-label="Eliminar"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
        <button
          disabled={!f.nombre.trim()}
          onClick={() => {
            acciones.guardarServicio(f.id ? f : { ...f, id: nuevoId("s") });
            onCerrar();
          }}
          className="btn-rosa flex-1 py-3 text-sm"
        >
          Guardar servicio
        </button>
      </div>
    </Modal>
  );
}
