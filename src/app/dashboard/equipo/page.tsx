"use client";

import { useMemo, useState } from "react";
import { Award, CalendarCheck, Percent, Plus, UserRoundCog, Wallet } from "lucide-react";
import { CATEGORIAS, mxn, type Categoria } from "@/lib/catalogo";
import { acciones, nuevoId, porSucursal, useStore, type Especialista } from "@/lib/store";
import { AvatarHex, Campo, Encabezado, Kpi, Modal, SucursalPill } from "@/components/panel/ui";
import { IconoCategoria } from "@/components/marca";

const TONOS: Especialista["tono"][] = ["rosa", "lila", "durazno", "menta", "miel", "cielo"];

export default function EquipoPage() {
  const store = useStore()!;
  const [editar, setEditar] = useState<Especialista | null>(null);

  const filas = useMemo(() => {
    const inicioMes = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    return porSucursal(store.equipo, store.filtroSucursal).map((e) => {
      const mes = store.citas.filter((c) => c.especialista_id === e.id && c.estado === "completada" && new Date(c.inicio) >= inicioMes);
      const futuras = store.citas.filter((c) => c.especialista_id === e.id && new Date(c.inicio) > new Date() && c.estado !== "cancelada");
      const total = mes.reduce((s, c) => s + c.precio, 0);
      return { ...e, servicios: mes.length, total, comisionMonto: (total * e.comision) / 100, futuras: futuras.length };
    });
  }, [store]);

  const totalComisiones = filas.reduce((s, e) => s + e.comisionMonto, 0);
  const estrella = [...filas].sort((a, b) => b.total - a.total)[0];

  return (
    <div>
      <Encabezado
        kicker="Equipo"
        titulo="Especialistas"
        lead="Producción del mes, comisiones y especialidades de cada integrante. (Equipo de ejemplo: el sitio actual solo muestra a la especialista “M”.)"
        extra={
          <button
            onClick={() => setEditar({ id: "", nombre: "", rol: "", sucursal: "studio", categorias: [], comision: 40, activo: true, tono: TONOS[store.equipo.length % TONOS.length] })}
            className="btn-rosa px-5 py-2.5 text-sm"
          >
            <Plus className="h-4 w-4" /> Dar de alta
          </button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi tono="rosa" icono={<UserRoundCog className="h-5 w-5" />} valor={String(filas.filter((e) => e.activo).length)} label="Especialistas activas" />
        <Kpi tono="miel" icono={<Award className="h-5 w-5" />} valor={estrella?.nombre ?? "—"} label="Abeja reina del mes" nota={estrella ? mxn.format(estrella.total) : ""} />
        <Kpi tono="lila" icono={<Wallet className="h-5 w-5" />} valor={mxn.format(totalComisiones)} label="Comisiones del mes" />
        <Kpi tono="menta" icono={<CalendarCheck className="h-5 w-5" />} valor={String(filas.reduce((s, e) => s + e.futuras, 0))} label="Citas próximas asignadas" />
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {filas.map((e) => (
          <article key={e.id} className={`card card-hover relative overflow-hidden p-6 ${e.activo ? "" : "opacity-60"}`}>
            <span className={`hex absolute -right-8 -top-8 h-32 w-36 opacity-70 tono-${e.tono}`} />
            <div className="relative flex items-center gap-4">
              <AvatarHex nombre={e.nombre} tono={e.tono} size={58} />
              <div>
                <p className="text-lg font-bold">{e.nombre}</p>
                <p className="text-sm text-ciruela-suave">{e.rol}</p>
                <div className="mt-1 flex gap-1.5">
                  <SucursalPill s={e.sucursal} />
                  {!e.activo && <span className="pill bg-slate-100 text-slate-500">Inactiva</span>}
                </div>
              </div>
            </div>
            <div className="relative mt-5 flex flex-wrap gap-1.5">
              {e.categorias.map((c) => (
                <span key={c} className="pill bg-rosa-50 text-rosa-700"><IconoCategoria categoria={c} className="h-3 w-3" /> {c}</span>
              ))}
            </div>
            <div className="relative mt-5 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-2xl bg-rosa-50 py-2.5"><p className="font-bold">{e.servicios}</p><p className="text-[10px] font-bold uppercase text-ciruela-suave">Servicios</p></div>
              <div className="rounded-2xl bg-miel-100/70 py-2.5"><p className="font-bold">{mxn.format(e.total)}</p><p className="text-[10px] font-bold uppercase text-ciruela-suave">Producción</p></div>
              <div className="rounded-2xl bg-lila py-2.5"><p className="font-bold">{mxn.format(e.comisionMonto)}</p><p className="text-[10px] font-bold uppercase text-ciruela-suave">{e.comision}% com.</p></div>
            </div>
            <button onClick={() => setEditar(e)} className="btn-blanco relative mt-5 w-full py-2.5 text-xs">Editar perfil</button>
          </article>
        ))}
      </div>

      {editar && <EditarEspecialista key={editar.id || "nueva"} p={editar} onCerrar={() => setEditar(null)} />}
    </div>
  );
}

function EditarEspecialista({ p, onCerrar }: { p: Especialista; onCerrar: () => void }) {
  const [f, setF] = useState(p);
  const toggle = (c: Categoria) => setF({ ...f, categorias: f.categorias.includes(c) ? f.categorias.filter((x) => x !== c) : [...f.categorias, c] });
  return (
    <Modal abierto titulo={f.id ? "Editar especialista" : "Nueva especialista"} onCerrar={onCerrar}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo label="Nombre"><input className="campo" value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} /></Campo>
        <Campo label="Puesto"><input className="campo" placeholder="Nail artist" value={f.rol} onChange={(e) => setF({ ...f, rol: e.target.value })} /></Campo>
        <Campo label="Sucursal">
          <select className="campo" value={f.sucursal} onChange={(e) => setF({ ...f, sucursal: e.target.value as Especialista["sucursal"] })}>
            <option value="studio">Studio · Roma Sur</option>
            <option value="spa">Spa · Hipódromo</option>
            <option value="ambas">Ambas</option>
          </select>
        </Campo>
        <Campo label="Comisión (%)">
          <span className="relative block">
            <input type="number" min={0} max={100} className="campo pr-9" value={f.comision} onChange={(e) => setF({ ...f, comision: Number(e.target.value) })} />
            <Percent className="absolute right-4 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-rosa-400" />
          </span>
        </Campo>
        <div className="sm:col-span-2">
          <p className="etiqueta">Especialidades</p>
          <div className="flex flex-wrap gap-2">
            {CATEGORIAS.map((c) => (
              <button key={c.id} type="button" className={`chip ${f.categorias.includes(c.id) ? "is-on" : ""}`} onClick={() => toggle(c.id)}><IconoCategoria categoria={c.id} className="h-3.5 w-3.5" /> {c.id}</button>
            ))}
          </div>
        </div>
        <div className="sm:col-span-2">
          <p className="etiqueta">Color en agenda</p>
          <div className="flex gap-2">
            {TONOS.map((t) => (
              <button key={t} type="button" onClick={() => setF({ ...f, tono: t })} className={`hex h-8 w-9 tono-${t} ${f.tono === t ? "ring-4 ring-rosa-400" : ""}`} style={{ outline: f.tono === t ? "3px solid #ec5a91" : undefined }} aria-label={t} />
            ))}
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm font-bold sm:col-span-2">
          <input type="checkbox" checked={f.activo} onChange={(e) => setF({ ...f, activo: e.target.checked })} className="h-4 w-4 accent-rosa-500" /> Activa (recibe citas)
        </label>
      </div>
      <button
        disabled={!f.nombre.trim()}
        onClick={() => {
          acciones.guardarEspecialista(f.id ? f : { ...f, id: nuevoId("e") });
          onCerrar();
        }}
        className="btn-rosa mt-6 w-full py-3 text-sm"
      >
        Guardar
      </button>
    </Modal>
  );
}
