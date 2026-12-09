"use client";

import { useState } from "react";
import { AlertTriangle, Boxes, Minus, PackagePlus, Plus, Warehouse } from "lucide-react";
import { mxn, SUCURSALES, type SucursalId } from "@/lib/catalogo";
import { acciones, nuevoId, porSucursal, useStore, type Producto } from "@/lib/store";
import { Barra, Campo, Encabezado, Kpi, Modal, SucursalPill, Tarjeta } from "@/components/panel/ui";

const CATS: Producto["categoria"][] = ["Uñas", "Pestañas", "Faciales", "Cera", "Cabello", "Spa", "Consumible"];

export default function InventarioPage() {
  const store = useStore()!;
  const [cat, setCat] = useState<Producto["categoria"] | "todas">("todas");
  const [soloBajo, setSoloBajo] = useState(false);
  const [editar, setEditar] = useState<Producto | null>(null);

  const base = porSucursal(store.productos, store.filtroSucursal);
  const lista = base.filter((p) => (cat === "todas" || p.categoria === cat) && (!soloBajo || p.existencias <= p.minimo));
  const bajos = base.filter((p) => p.existencias <= p.minimo);
  const valor = base.reduce((s, p) => s + p.existencias * p.costo, 0);
  const reponer = bajos.reduce((s, p) => s + Math.max(0, p.minimo * 2 - p.existencias) * p.costo, 0);

  return (
    <div>
      <Encabezado
        kicker="Almacén"
        titulo="Inventario de insumos"
        lead="Existencias por sucursal con mínimos y alertas de reposición. (Productos de ejemplo.)"
        extra={
          <button onClick={() => setEditar({ id: "", nombre: "", categoria: "Uñas", sucursal: "studio", existencias: 0, minimo: 1, costo: 0, unidad: "pzas" })} className="btn-rosa px-5 py-2.5 text-sm">
            <PackagePlus className="h-4 w-4" /> Nuevo producto
          </button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi tono="rosa" icono={<Boxes className="h-5 w-5" />} valor={String(base.length)} label="Productos" />
        <Kpi tono="miel" icono={<Warehouse className="h-5 w-5" />} valor={mxn.format(valor)} label="Valor del almacén" nota="A costo de compra" />
        <Kpi tono="durazno" icono={<AlertTriangle className="h-5 w-5" />} valor={String(bajos.length)} label="Por reponer" nota="En o por debajo del mínimo" />
        <Kpi tono="lila" icono={<PackagePlus className="h-5 w-5" />} valor={mxn.format(reponer)} label="Compra sugerida" nota="Para llegar al doble del mínimo" />
      </div>

      <Tarjeta
        extra={
          <label className="flex items-center gap-2 text-xs font-bold text-ciruela-suave">
            <input type="checkbox" checked={soloBajo} onChange={(e) => setSoloBajo(e.target.checked)} className="h-4 w-4 accent-rosa-500" /> Solo por reponer
          </label>
        }
        titulo="Existencias"
        icono={<Boxes className="h-3.5 w-3.5" />}
      >
        <div className="scroll-x mb-4 flex gap-2 pb-1">
          <button className={`chip ${cat === "todas" ? "is-on" : ""}`} onClick={() => setCat("todas")}>Todo</button>
          {CATS.map((c) => (
            <button key={c} className={`chip ${cat === c ? "is-on" : ""}`} onClick={() => setCat(c)}>{c}</button>
          ))}
        </div>
        <div className="scroll-x">
          <table className="tabla min-w-[760px]">
            <thead>
              <tr>
                <th>Producto</th>
                <th>Sucursal</th>
                <th>Nivel</th>
                <th className="text-right">Costo</th>
                <th className="text-right">Valor</th>
                <th className="text-center">Ajustar</th>
              </tr>
            </thead>
            <tbody>
              {lista.map((p) => {
                const bajo = p.existencias <= p.minimo;
                return (
                  <tr key={p.id}>
                    <td>
                      <button onClick={() => setEditar(p)} className="text-left">
                        <p className="font-bold hover:text-rosa-600">{p.nombre}</p>
                        <p className="text-xs text-ciruela-suave">{p.categoria}</p>
                      </button>
                    </td>
                    <td><SucursalPill s={p.sucursal} /></td>
                    <td className="w-56">
                      <div className="mb-1 flex justify-between text-xs">
                        <span className={`font-bold ${bajo ? "text-rosa-600" : ""}`}>{p.existencias} {p.unidad}</span>
                        <span className="text-ciruela-suave">mín. {p.minimo}</span>
                      </div>
                      <Barra valor={p.existencias / (p.minimo * 2.5)} color={bajo ? "linear-gradient(90deg,#f59a6b,#ec5a91)" : "var(--oro)"} />
                    </td>
                    <td className="text-right tabular-nums">{mxn.format(p.costo)}</td>
                    <td className="text-right font-bold tabular-nums">{mxn.format(p.costo * p.existencias)}</td>
                    <td>
                      <div className="flex items-center justify-center gap-1.5">
                        <button onClick={() => acciones.ajustarExistencias(p.id, -1)} className="hex grid h-8 w-9 place-items-center bg-rosa-50 text-rosa-600 hover:bg-rosa-100" aria-label="Restar"><Minus className="h-3.5 w-3.5" /></button>
                        <button onClick={() => acciones.ajustarExistencias(p.id, 1)} className="hex grid h-8 w-9 place-items-center text-white" style={{ background: "var(--rosa-grad)" }} aria-label="Sumar"><Plus className="h-3.5 w-3.5" /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Tarjeta>

      {editar && <EditarProducto key={editar.id || "nuevo"} p={editar} onCerrar={() => setEditar(null)} />}
    </div>
  );
}

function EditarProducto({ p, onCerrar }: { p: Producto; onCerrar: () => void }) {
  const [f, setF] = useState(p);
  const num = (k: keyof Producto) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: Number(e.target.value) });
  return (
    <Modal abierto titulo={f.id ? "Editar producto" : "Nuevo producto"} onCerrar={onCerrar}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo label="Nombre" className="sm:col-span-2"><input className="campo" value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} /></Campo>
        <Campo label="Categoría">
          <select className="campo" value={f.categoria} onChange={(e) => setF({ ...f, categoria: e.target.value as Producto["categoria"] })}>
            {CATS.map((c) => <option key={c}>{c}</option>)}
          </select>
        </Campo>
        <Campo label="Sucursal">
          <select className="campo" value={f.sucursal} onChange={(e) => setF({ ...f, sucursal: e.target.value as SucursalId })}>
            {SUCURSALES.map((s) => <option key={s.id} value={s.id}>{s.nombre}</option>)}
          </select>
        </Campo>
        <Campo label="Existencias"><input type="number" min={0} className="campo" value={f.existencias} onChange={num("existencias")} /></Campo>
        <Campo label="Mínimo"><input type="number" min={0} className="campo" value={f.minimo} onChange={num("minimo")} /></Campo>
        <Campo label="Costo unitario"><input type="number" min={0} className="campo" value={f.costo} onChange={num("costo")} /></Campo>
        <Campo label="Unidad"><input className="campo" value={f.unidad} onChange={(e) => setF({ ...f, unidad: e.target.value })} /></Campo>
      </div>
      <button
        disabled={!f.nombre.trim()}
        onClick={() => {
          acciones.guardarProducto(f.id ? f : { ...f, id: nuevoId("p") });
          onCerrar();
        }}
        className="btn-rosa mt-6 w-full py-3 text-sm"
      >
        Guardar
      </button>
    </Modal>
  );
}
