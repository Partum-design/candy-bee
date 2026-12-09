"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CalendarPlus, ChevronLeft, ChevronRight, Clock, List, CalendarDays } from "lucide-react";
import { CATEGORIAS, SUCURSALES, formatoDuracion, horarioDia, mxn, type SucursalId } from "@/lib/catalogo";
import { acciones, porSucursal, useStore, type Cita, type EstadoCita } from "@/lib/store";
import { AVATAR_TONO, Campo, Encabezado, EstadoPill, ETIQUETA_ESTADO, Modal, SucursalPill, Tarjeta } from "@/components/panel/ui";

const H_INI = 10;
const H_FIN = 20;
const PX_H = 56;

export default function AgendaPage() {
  return (
    <Suspense fallback={null}>
      <Agenda />
    </Suspense>
  );
}

function lunesDe(d: Date) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  return x;
}

function Agenda() {
  const store = useStore()!;
  const params = useSearchParams();
  const [vista, setVista] = useState<"semana" | "lista">(params.get("estado") ? "lista" : "semana");
  const [semana, setSemana] = useState(() => lunesDe(new Date()));
  const [estado, setEstado] = useState<EstadoCita | "todas">((params.get("estado") as EstadoCita) ?? "todas");
  const [abierta, setAbierta] = useState<Cita | null>(null);
  const [nueva, setNueva] = useState(false);

  const citas = porSucursal(store.citas, store.filtroSucursal);
  const tonoEsp = (id: string) => store.equipo.find((e) => e.id === id)?.tono ?? "rosa";
  const nombreEsp = (id: string) => store.equipo.find((e) => e.id === id)?.nombre ?? "—";

  const dias = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(semana);
    d.setDate(d.getDate() + i);
    return d;
  });

  const deSemana = useMemo(() => {
    const fin = new Date(semana);
    fin.setDate(fin.getDate() + 7);
    return citas.filter((c) => {
      const t = new Date(c.inicio);
      return t >= semana && t < fin && c.estado !== "cancelada";
    });
  }, [citas, semana]);

  const lista = useMemo(() => {
    const ahora = Date.now() - 864e5;
    return citas
      .filter((c) => (estado === "todas" ? new Date(c.inicio).getTime() > ahora : c.estado === estado))
      .sort((a, b) => a.inicio.localeCompare(b.inicio))
      .slice(0, 120);
  }, [citas, estado]);

  const ingresosSemana = deSemana.reduce((s, c) => s + c.precio, 0);

  return (
    <div>
      <Encabezado
        kicker="Agenda"
        titulo="Citas de la semana"
        lead={`${deSemana.length} citas · ${mxn.format(ingresosSemana)} programados esta semana`}
        extra={
          <>
            <div className="inline-flex rounded-full bg-white p-1 ring-1 ring-rosa-100">
              <button onClick={() => setVista("semana")} className={`chip border-0 ${vista === "semana" ? "is-on" : ""}`}>
                <CalendarDays className="h-3.5 w-3.5" /> Semana
              </button>
              <button onClick={() => setVista("lista")} className={`chip border-0 ${vista === "lista" ? "is-on" : ""}`}>
                <List className="h-3.5 w-3.5" /> Lista
              </button>
            </div>
            <button onClick={() => setNueva(true)} className="btn-rosa px-5 py-2.5 text-sm">
              <CalendarPlus className="h-4 w-4" /> Nueva cita
            </button>
          </>
        }
      />

      {vista === "semana" ? (
        <Tarjeta
          titulo={`${dias[0].toLocaleDateString("es-MX", { day: "numeric", month: "short" })} – ${dias[6].toLocaleDateString("es-MX", { day: "numeric", month: "short", year: "numeric" })}`}
          icono={<CalendarDays className="h-3.5 w-3.5" />}
          extra={
            <div className="flex gap-1.5">
              <button className="chip px-2.5" onClick={() => setSemana(new Date(semana.getTime() - 7 * 864e5))} aria-label="Semana anterior">
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button className="chip" onClick={() => setSemana(lunesDe(new Date()))}>Hoy</button>
              <button className="chip px-2.5" onClick={() => setSemana(new Date(semana.getTime() + 7 * 864e5))} aria-label="Semana siguiente">
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          }
        >
          <div className="scroll-x">
            <div className="grid min-w-[900px]" style={{ gridTemplateColumns: "52px repeat(7, 1fr)" }}>
              <div />
              {dias.map((d) => {
                const hoy = d.toDateString() === new Date().toDateString();
                return (
                  <div key={d.toISOString()} className="pb-3 text-center">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-ciruela-suave">{d.toLocaleDateString("es-MX", { weekday: "short" })}</p>
                    <p className={`mx-auto mt-1 grid h-9 w-10 place-items-center text-sm font-bold ${hoy ? "hex text-white" : ""}`} style={hoy ? { background: "var(--rosa-grad)" } : undefined}>
                      {d.getDate()}
                    </p>
                  </div>
                );
              })}
              {/* columna de horas */}
              <div className="relative" style={{ height: (H_FIN - H_INI) * PX_H }}>
                {Array.from({ length: H_FIN - H_INI }, (_, i) => (
                  <span key={i} className="absolute right-2 -translate-y-1/2 text-[10px] font-bold text-ciruela-suave" style={{ top: i * PX_H }}>
                    {H_INI + i}:00
                  </span>
                ))}
              </div>
              {dias.map((d) => {
                const delDia = deSemana.filter((c) => new Date(c.inicio).toDateString() === d.toDateString());
                const cerradoSpa = store.filtroSucursal === "spa" && !horarioDia("spa", d.getDay());
                // reparte en carriles las citas que se enciman
                const carriles: number[] = [];
                const pos = delDia
                  .sort((a, b) => a.inicio.localeCompare(b.inicio))
                  .map((c) => {
                    const ini = new Date(c.inicio).getTime();
                    let l = carriles.findIndex((finCarril) => finCarril <= ini);
                    if (l === -1) l = carriles.push(0) - 1;
                    carriles[l] = ini + c.duracion * 60000;
                    return { c, l };
                  });
                const n = Math.max(1, carriles.length);
                return (
                  <div key={d.toISOString()} className={`relative border-l border-rosa-100 ${cerradoSpa ? "panal-bg bg-rosa-50/50" : ""}`} style={{ height: (H_FIN - H_INI) * PX_H }}>
                    {Array.from({ length: H_FIN - H_INI }, (_, i) => (
                      <span key={i} className="absolute inset-x-0 border-t border-dashed border-rosa-100" style={{ top: i * PX_H }} />
                    ))}
                    {pos.map(({ c, l }) => {
                      const t = new Date(c.inicio);
                      const top = (t.getHours() + t.getMinutes() / 60 - H_INI) * PX_H;
                      const alto = Math.max(22, (c.duracion / 60) * PX_H - 3);
                      return (
                        <button
                          key={c.id}
                          onClick={() => setAbierta(c)}
                          className="absolute overflow-hidden rounded-xl px-1.5 py-1 text-left text-[10px] leading-tight text-white shadow-sm transition-transform hover:z-10 hover:scale-[1.03]"
                          style={{
                            top,
                            height: alto,
                            left: `calc(${(l / n) * 100}% + 2px)`,
                            width: `calc(${100 / n}% - 4px)`,
                            background: AVATAR_TONO[tonoEsp(c.especialista_id)],
                            opacity: c.estado === "completada" ? 0.65 : 1,
                          }}
                          title={`${c.clienta} · ${c.servicio}`}
                        >
                          <span className="block truncate font-bold">{c.clienta.split(" ")[0]}</span>
                          <span className="block truncate opacity-90">{c.servicio}</span>
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-3 border-t border-rosa-100 pt-4">
            {porSucursal(store.equipo, store.filtroSucursal).map((e) => (
              <span key={e.id} className="flex items-center gap-1.5 text-xs font-semibold text-ciruela-suave">
                <span className="hex h-3 w-3.5" style={{ background: AVATAR_TONO[e.tono] }} /> {e.nombre}
              </span>
            ))}
          </div>
        </Tarjeta>
      ) : (
        <Tarjeta
          titulo="Próximas citas"
          icono={<List className="h-3.5 w-3.5" />}
          extra={
            <select value={estado} onChange={(e) => setEstado(e.target.value as EstadoCita | "todas")} className="campo w-auto py-1.5 text-xs font-bold">
              <option value="todas">Próximas</option>
              {Object.entries(ETIQUETA_ESTADO).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          }
        >
          <div className="scroll-x">
            <table className="tabla min-w-[760px]">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Clienta</th>
                  <th>Servicio</th>
                  <th>Especialista</th>
                  <th>Sucursal</th>
                  <th className="text-right">Precio</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {lista.map((c) => (
                  <tr key={c.id} className="cursor-pointer" onClick={() => setAbierta(c)}>
                    <td className="whitespace-nowrap">
                      <span className="font-bold">{new Date(c.inicio).toLocaleDateString("es-MX", { day: "numeric", month: "short" })}</span>{" "}
                      <span className="text-rosa-600">{new Date(c.inicio).toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" })}</span>
                    </td>
                    <td className="font-semibold">{c.clienta}</td>
                    <td className="text-ciruela-suave">{c.servicio}</td>
                    <td>{nombreEsp(c.especialista_id)}</td>
                    <td><SucursalPill s={c.sucursal} /></td>
                    <td className="text-right font-bold tabular-nums">{mxn.format(c.precio)}</td>
                    <td><EstadoPill estado={c.estado} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!lista.length && <p className="py-8 text-center text-sm text-ciruela-suave">Sin citas con este filtro.</p>}
          </div>
        </Tarjeta>
      )}

      <Modal abierto={!!abierta} titulo="Detalle de la cita" onCerrar={() => setAbierta(null)}>
        {abierta && (
          <div className="space-y-4 text-sm">
            <div className="rounded-3xl bg-rosa-50 p-4">
              <p className="text-lg font-bold">{abierta.clienta}</p>
              <p className="text-ciruela-suave">{abierta.servicio} · {abierta.categoria}</p>
              <p className="mt-2 flex items-center gap-1.5 font-semibold">
                <Clock className="h-4 w-4 text-rosa-500" />
                {new Date(abierta.inicio).toLocaleString("es-MX", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })} · {formatoDuracion(abierta.duracion)}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Dato k="Especialista" v={nombreEsp(abierta.especialista_id)} />
              <Dato k="Sucursal" v={SUCURSALES.find((s) => s.id === abierta.sucursal)?.nombre ?? ""} />
              <Dato k="Precio" v={mxn.format(abierta.precio)} />
              <Dato k="Anticipo" v={mxn.format(abierta.anticipo)} />
              <Dato k="Método" v={abierta.metodo} />
              <Dato k="Origen" v={abierta.origen} />
            </div>
            {abierta.notas && <p className="rounded-2xl bg-miel-100/60 p-3 text-xs">{abierta.notas}</p>}
            <div>
              <p className="etiqueta">Cambiar estado</p>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(ETIQUETA_ESTADO) as EstadoCita[]).map((e) => (
                  <button
                    key={e}
                    className={`chip ${abierta.estado === e ? "is-on" : ""}`}
                    onClick={() => {
                      acciones.estadoCita(abierta.id, e);
                      setAbierta({ ...abierta, estado: e });
                    }}
                  >
                    {ETIQUETA_ESTADO[e]}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>

      <NuevaCita abierto={nueva} onCerrar={() => setNueva(false)} />
    </div>
  );
}

function Dato({ k, v }: { k: string; v: string }) {
  return (
    <div className="rounded-2xl border border-rosa-100 px-3 py-2">
      <p className="text-[10px] font-bold uppercase tracking-wider text-ciruela-suave">{k}</p>
      <p className="font-bold capitalize">{v}</p>
    </div>
  );
}

function NuevaCita({ abierto, onCerrar }: { abierto: boolean; onCerrar: () => void }) {
  const store = useStore()!;
  const [sucursal, setSucursal] = useState<SucursalId>("studio");
  const [clienta, setClienta] = useState("");
  const [servicioId, setServicioId] = useState("");
  const [esp, setEsp] = useState("");
  const [fecha, setFecha] = useState(() => new Date().toISOString().slice(0, 10));
  const [hora, setHora] = useState("13:00");

  const servicios = store.servicios.filter((s) => s.activo && s.sucursal === sucursal);
  const servicio = servicios.find((s) => s.id === servicioId);
  const equipo = store.equipo.filter((e) => e.activo && (e.sucursal === sucursal || e.sucursal === "ambas"));

  function guardar() {
    const c = store.clientas.find((x) => x.id === clienta);
    if (!c || !servicio) return;
    const [h, m] = hora.split(":").map(Number);
    const inicio = new Date(`${fecha}T00:00:00`);
    inicio.setHours(h, m);
    acciones.crearCita({
      clienta_id: c.id,
      clienta: c.nombre,
      servicio_id: servicio.id,
      servicio: servicio.nombre,
      categoria: servicio.categoria,
      sucursal,
      especialista_id: esp || equipo[0]?.id || "e1",
      inicio: inicio.toISOString(),
      duracion: servicio.duracion ?? 60,
      precio: servicio.precio,
      anticipo: 0,
      estado: "confirmada",
      metodo: "efectivo",
      origen: "mostrador",
    });
    onCerrar();
  }

  return (
    <Modal abierto={abierto} titulo="Agendar desde mostrador" onCerrar={onCerrar}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo label="Sucursal">
          <select className="campo" value={sucursal} onChange={(e) => { setSucursal(e.target.value as SucursalId); setServicioId(""); setEsp(""); }}>
            {SUCURSALES.map((s) => <option key={s.id} value={s.id}>{s.nombre}</option>)}
          </select>
        </Campo>
        <Campo label="Clienta">
          <select className="campo" value={clienta} onChange={(e) => setClienta(e.target.value)}>
            <option value="">Elegir…</option>
            {[...store.clientas].sort((a, b) => a.nombre.localeCompare(b.nombre)).map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
          </select>
        </Campo>
        <Campo label="Servicio" className="sm:col-span-2">
          <select className="campo" value={servicioId} onChange={(e) => setServicioId(e.target.value)}>
            <option value="">Elegir…</option>
            {CATEGORIAS.map((cat) => {
              const del = servicios.filter((s) => s.categoria === cat.id);
              return del.length ? (
                <optgroup key={cat.id} label={`${cat.emoji} ${cat.id}`}>
                  {del.map((s) => <option key={s.id} value={s.id}>{s.nombre} · {mxn.format(s.precio)}</option>)}
                </optgroup>
              ) : null;
            })}
          </select>
        </Campo>
        <Campo label="Especialista">
          <select className="campo" value={esp} onChange={(e) => setEsp(e.target.value)}>
            <option value="">Asignar automáticamente</option>
            {equipo.map((e) => <option key={e.id} value={e.id}>{e.nombre} · {e.rol}</option>)}
          </select>
        </Campo>
        <div className="grid grid-cols-2 gap-2">
          <Campo label="Fecha"><input type="date" className="campo px-3" value={fecha} onChange={(e) => setFecha(e.target.value)} /></Campo>
          <Campo label="Hora"><input type="time" step={1800} className="campo px-3" value={hora} onChange={(e) => setHora(e.target.value)} /></Campo>
        </div>
      </div>
      <button disabled={!clienta || !servicio} onClick={guardar} className="btn-rosa mt-6 w-full py-3 text-sm">
        Guardar cita
      </button>
    </Modal>
  );
}
