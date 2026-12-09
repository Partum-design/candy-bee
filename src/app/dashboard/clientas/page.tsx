"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Cake, Gift, Heart, Mail, Phone, Plus, QrCode, Search, Star, UserRound } from "lucide-react";
import { tarjetaDe } from "@/lib/lealtad";
import { mxn, type SucursalId } from "@/lib/catalogo";
import { acciones, porSucursal, useStore, type Clienta } from "@/lib/store";
import { AvatarHex, Barra, Campo, Encabezado, EstadoPill, Kpi, Modal, SucursalPill, Tarjeta } from "@/components/panel/ui";
import { WhatsAppIcon } from "@/components/marca";

type Segmento = "todas" | "VIP" | "Frecuente" | "Nueva" | "riesgo" | "cumple";
const TONOS = ["rosa", "lila", "durazno", "menta", "miel", "cielo"];

export default function ClientasPage() {
  const store = useStore()!;
  const [q, setQ] = useState("");
  const [seg, setSeg] = useState<Segmento>("todas");
  const [sel, setSel] = useState<string | null>(() => (typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("id") : null));
  const [editar, setEditar] = useState<Clienta | null>(null);

  const filas = useMemo(() => {
    const ahora = Date.now();
    const mes = String(new Date().getMonth() + 1).padStart(2, "0");
    return porSucursal(store.clientas, store.filtroSucursal).map((c, i) => {
      const suyas = store.citas.filter((x) => x.clienta_id === c.id);
      const hechas = suyas.filter((x) => x.estado === "completada");
      const ultima = hechas.map((x) => new Date(x.inicio).getTime()).sort((a, b) => b - a)[0];
      const fav = Object.entries(hechas.reduce<Record<string, number>>((m, x) => ((m[x.servicio] = (m[x.servicio] ?? 0) + 1), m), {})).sort((a, b) => b[1] - a[1])[0]?.[0];
      const dias = ultima ? Math.floor((ahora - ultima) / 864e5) : null;
      return {
        ...c,
        tono: TONOS[i % TONOS.length],
        visitas: hechas.length,
        gasto: hechas.reduce((s, x) => s + x.precio, 0),
        ultima,
        dias,
        fav,
        riesgo: dias !== null && dias > 45,
        cumpleMes: c.cumple.startsWith(mes),
        historial: suyas.sort((a, b) => b.inicio.localeCompare(a.inicio)),
      };
    });
  }, [store]);

  const lista = filas
    .filter((c) => c.nombre.toLowerCase().includes(q.toLowerCase()) || c.telefono.includes(q))
    .filter((c) =>
      seg === "todas" ? true : seg === "riesgo" ? c.riesgo : seg === "cumple" ? c.cumpleMes : c.etiquetas.includes(seg),
    )
    .sort((a, b) => b.gasto - a.gasto);

  const actual = filas.find((c) => c.id === sel) ?? lista[0];
  const totalGasto = filas.reduce((s, c) => s + c.gasto, 0);

  return (
    <div>
      <Encabezado
        kicker="CRM"
        titulo="Clientas"
        lead="Historial, gasto, servicio favorito y quién necesita un mensajito para volver."
        extra={
          <button onClick={() => setEditar({ id: "", nombre: "", telefono: "", correo: "", sucursal: "studio", alta: "", cumple: "", notas: "", etiquetas: [] })} className="btn-rosa px-5 py-2.5 text-sm">
            <Plus className="h-4 w-4" /> Nueva clienta
          </button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi tono="rosa" icono={<Heart className="h-5 w-5" />} valor={String(filas.length)} label="Clientas registradas" />
        <Kpi tono="miel" icono={<Gift className="h-5 w-5" />} valor={mxn.format(filas.length ? totalGasto / filas.length : 0)} label="Valor promedio por clienta" />
        <Kpi tono="lila" icono={<UserRound className="h-5 w-5" />} valor={String(filas.filter((c) => c.riesgo).length)} label="Sin visitar en +45 días" nota="Ideal para campaña de regreso" />
        <Kpi tono="menta" icono={<Cake className="h-5 w-5" />} valor={String(filas.filter((c) => c.cumpleMes).length)} label="Cumplen este mes" nota="Ofrece el Day Spa de cumpleaños" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Tarjeta>
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
            <label className="relative flex-1">
              <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-rosa-400" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por nombre o teléfono" className="campo pl-10" />
            </label>
          </div>
          <div className="scroll-x mb-4 flex gap-2 pb-1">
            {([
              ["todas", "Todas"],
              ["VIP", "VIP"],
              ["Frecuente", "Frecuentes"],
              ["Nueva", "Nuevas"],
              ["riesgo", "⏳ En riesgo"],
              ["cumple", "Cumpleañeras"],
            ] as [Segmento, string][]).map(([k, l]) => (
              <button key={k} className={`chip ${seg === k ? "is-on" : ""}`} onClick={() => setSeg(k)}>{l}</button>
            ))}
          </div>
          <div className="scroll-x">
            <table className="tabla min-w-[640px]">
              <thead>
                <tr>
                  <th>Clienta</th>
                  <th>Sucursal</th>
                  <th className="text-right">Visitas</th>
                  <th className="text-right">Gasto</th>
                  <th>Última visita</th>
                </tr>
              </thead>
              <tbody>
                {lista.map((c) => (
                  <tr key={c.id} onClick={() => setSel(c.id)} className={`cursor-pointer ${actual?.id === c.id ? "bg-rosa-50" : ""}`}>
                    <td>
                      <div className="flex items-center gap-3">
                        <AvatarHex nombre={c.nombre} tono={c.tono} size={32} />
                        <div>
                          <p className="font-bold">{c.nombre}</p>
                          <p className="text-xs text-ciruela-suave">{c.telefono}</p>
                        </div>
                        {c.etiquetas.map((e) => (
                          <span key={e} className="pill bg-miel-100 text-miel-600">{e}</span>
                        ))}
                      </div>
                    </td>
                    <td><SucursalPill s={c.sucursal} /></td>
                    <td className="text-right font-bold tabular-nums">{c.visitas}</td>
                    <td className="text-right font-bold tabular-nums">{mxn.format(c.gasto)}</td>
                    <td className={c.riesgo ? "font-bold text-rosa-600" : "text-ciruela-suave"}>
                      {c.dias === null ? "Sin visitas" : c.dias === 0 ? "Hoy" : `Hace ${c.dias} días`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Tarjeta>

        {actual && (
          <Tarjeta className="h-fit xl:sticky xl:top-24">
            <div className="relative -m-5 mb-4 overflow-hidden rounded-t-[1.75rem] p-6 tono-rosa sm:-m-6 sm:mb-4">
              <span className="hex absolute -right-6 -top-6 h-28 w-32 bg-white/40" />
              <div className="relative flex items-center gap-4">
                <AvatarHex nombre={actual.nombre} tono={actual.tono} size={56} />
                <div>
                  <p className="text-xl font-bold">{actual.nombre}</p>
                  <p className="text-xs text-ciruela-suave">Clienta desde {new Date(actual.alta).toLocaleDateString("es-MX", { month: "long", year: "numeric" })}</p>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-2xl bg-rosa-50 p-3"><p className="text-lg font-bold">{actual.visitas}</p><p className="text-[10px] font-bold uppercase text-ciruela-suave">Visitas</p></div>
              <div className="rounded-2xl bg-miel-100/70 p-3"><p className="text-lg font-bold">{mxn.format(actual.gasto)}</p><p className="text-[10px] font-bold uppercase text-ciruela-suave">Gasto</p></div>
              <div className="rounded-2xl bg-lila p-3"><p className="text-lg font-bold">{actual.cumple ? actual.cumple.split("-").reverse().join("/") : "—"}</p><p className="text-[10px] font-bold uppercase text-ciruela-suave">Cumple</p></div>
            </div>
            {(() => {
              const t = tarjetaDe(store, actual);
              return (
                <div className="mt-4 rounded-3xl border border-rosa-100 p-4">
                  <div className="mb-2 flex items-center justify-between text-xs font-bold">
                    <span className="flex items-center gap-1.5"><Star className="h-3.5 w-3.5 text-miel-400" /> Tarjeta {t.codigo}</span>
                    <span className="text-rosa-600">{t.progreso}/{t.N} sellos</span>
                  </div>
                  <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${Math.min(t.N, 12)}, minmax(0,1fr))` }}>
                    {Array.from({ length: t.N }, (_, i) => (
                      <span key={i} className="hex grid aspect-[1.12] place-items-center" style={{ background: i < t.progreso ? "var(--oro)" : i === t.N - 1 ? "#ffd0e1" : "#ffe8f0", color: "#b52a5f" }}>
                        {i === t.N - 1 && <Gift className="h-3 w-3" />}
                      </span>
                    ))}
                  </div>
                  <p className="mt-2 text-[11px] text-ciruela-suave">
                    {t.disponibles > 0 ? `${t.disponibles} premio(s) por canjear: ${t.premio}.` : `Le faltan ${t.faltan} visitas para ${store.config.lealtadDescuento}% de descuento.`} Nivel {t.nivel.nombre}.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {t.disponibles > 0 && (
                      <button onClick={() => acciones.canjearPremio(actual.id, t.premio)} className="btn-oro px-3 py-1.5 text-[11px]"><Gift className="h-3.5 w-3.5" /> Canjear premio</button>
                    )}
                    <Link href={`/tarjeta?c=${actual.id}`} target="_blank" className="btn-blanco px-3 py-1.5 text-[11px]"><QrCode className="h-3.5 w-3.5" /> Ver tarjeta digital</Link>
                  </div>
                </div>
              );
            })()}
            <div className="mt-4 space-y-2 text-sm">
              <p className="flex items-center gap-2"><Phone className="h-4 w-4 text-rosa-400" /> {actual.telefono}</p>
              <p className="flex items-center gap-2"><Mail className="h-4 w-4 text-rosa-400" /> {actual.correo}</p>
              {actual.fav && <p className="flex items-center gap-2"><Heart className="h-4 w-4 text-rosa-400" /> Favorito: <b>{actual.fav}</b></p>}
              {actual.notas && <p className="rounded-2xl bg-miel-100/60 p-3 text-xs">{actual.notas}</p>}
            </div>
            <div className="mt-4 flex gap-2">
              <a href={`https://wa.me/52${actual.telefono.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="btn-rosa flex-1 py-2.5 text-xs">
                <WhatsAppIcon /> WhatsApp
              </a>
              <button onClick={() => setEditar(actual)} className="btn-blanco flex-1 py-2.5 text-xs">Editar ficha</button>
            </div>
            <p className="etiqueta mt-5">Historial</p>
            <ul className="max-h-64 space-y-2 overflow-y-auto pr-1">
              {actual.historial.slice(0, 12).map((h) => (
                <li key={h.id} className="flex items-center justify-between gap-2 rounded-2xl border border-rosa-100 px-3 py-2 text-xs">
                  <div className="min-w-0">
                    <p className="truncate font-bold">{h.servicio}</p>
                    <p className="text-ciruela-suave">{new Date(h.inicio).toLocaleDateString("es-MX", { day: "numeric", month: "short", year: "2-digit" })} · {mxn.format(h.precio)}</p>
                  </div>
                  <EstadoPill estado={h.estado} />
                </li>
              ))}
            </ul>
          </Tarjeta>
        )}
      </div>

      {editar && <EditarClienta key={editar.id || "nueva"} clienta={editar} onCerrar={() => setEditar(null)} />}
    </div>
  );
}

function EditarClienta({ clienta, onCerrar }: { clienta: Clienta; onCerrar: () => void }) {
  const [f, setF] = useState<Clienta>(clienta);
  const etiquetas = ["VIP", "Frecuente", "Nueva", "Novia 2027"];
  return (
    <Modal abierto titulo={f.id ? "Editar clienta" : "Nueva clienta"} onCerrar={onCerrar}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo label="Nombre completo" className="sm:col-span-2"><input className="campo" value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} /></Campo>
        <Campo label="Teléfono"><input className="campo" value={f.telefono} onChange={(e) => setF({ ...f, telefono: e.target.value })} /></Campo>
        <Campo label="Correo"><input className="campo" value={f.correo} onChange={(e) => setF({ ...f, correo: e.target.value })} /></Campo>
        <Campo label="Sucursal preferida">
          <select className="campo" value={f.sucursal} onChange={(e) => setF({ ...f, sucursal: e.target.value as SucursalId })}>
            <option value="studio">Studio · Roma Sur</option>
            <option value="spa">Spa · Hipódromo</option>
          </select>
        </Campo>
        <Campo label="Cumpleaños (MM-DD)"><input className="campo" placeholder="05-14" value={f.cumple} onChange={(e) => setF({ ...f, cumple: e.target.value })} /></Campo>
        <div className="sm:col-span-2">
          <p className="etiqueta">Etiquetas</p>
          <div className="flex flex-wrap gap-2">
            {etiquetas.map((e) => (
              <button key={e} type="button" className={`chip ${f.etiquetas.includes(e) ? "is-on" : ""}`} onClick={() => setF({ ...f, etiquetas: f.etiquetas.includes(e) ? f.etiquetas.filter((x) => x !== e) : [...f.etiquetas, e] })}>{e}</button>
            ))}
          </div>
        </div>
        <Campo label="Notas" className="sm:col-span-2"><textarea rows={3} className="campo" value={f.notas} onChange={(e) => setF({ ...f, notas: e.target.value })} /></Campo>
      </div>
      <button
        disabled={!f.nombre.trim()}
        onClick={() => {
          if (f.id) acciones.guardarClienta(f);
          else acciones.nuevaClienta({ nombre: f.nombre, telefono: f.telefono, correo: f.correo, sucursal: f.sucursal, cumple: f.cumple, notas: f.notas, etiquetas: f.etiquetas });
          onCerrar();
        }}
        className="btn-rosa mt-6 w-full py-3 text-sm"
      >
        Guardar
      </button>
    </Modal>
  );
}
