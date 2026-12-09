"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useEffect } from "react";
import { CalendarPlus, ChevronLeft, ChevronRight, Clock, List, CalendarDays, CheckCircle2, CircleDollarSign, Columns3, QrCode, ScanLine, Hourglass, UsersRound } from "lucide-react";
import { CATEGORIAS, SUCURSALES, formatoDuracion, horarioDia, mxn, type SucursalId } from "@/lib/catalogo";
import { acciones, porSucursal, useStore, type Cita, type EstadoCita } from "@/lib/store";
import { AVATAR_TONO, AvatarHex, Campo, Encabezado, EstadoPill, ETIQUETA_ESTADO, Modal, SucursalPill, Tarjeta } from "@/components/panel/ui";
import { folio, rutaPase } from "@/lib/pase";
import { IconoCategoria, WhatsAppIcon } from "@/components/marca";

const H_INI = 10;
const H_FIN = 20;
const PX_H = 72;

/** Color del borde izquierdo según estado (lectura rápida en la agenda). */
const BORDE_ESTADO: Record<EstadoCita, string> = {
  pendiente: "#ecc76b",
  confirmada: "#4fb894",
  completada: "#6f9bf0",
  cancelada: "#d1a3b5",
  "no-asistio": "#d93d78",
};

const hhmm = (d: Date) => d.toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit", hour12: false });

/** Hora actual en px dentro de la rejilla (o null fuera del horario). */
function useAhora() {
  const [ahora, setAhora] = useState<Date | null>(null);
  useEffect(() => {
    setAhora(new Date());
    const i = setInterval(() => setAhora(new Date()), 60000);
    return () => clearInterval(i);
  }, []);
  return ahora;
}

/** Reparte en carriles las citas que se enciman. */
function enCarriles(lista: Cita[]) {
  const carriles: number[] = [];
  const pos = [...lista]
    .sort((a, b) => a.inicio.localeCompare(b.inicio))
    .map((c) => {
      const ini = new Date(c.inicio).getTime();
      let l = carriles.findIndex((finCarril) => finCarril <= ini);
      if (l === -1) l = carriles.push(0) - 1;
      carriles[l] = ini + c.duracion * 60000;
      return { c, l };
    });
  return { pos, n: Math.max(1, carriles.length) };
}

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
  const [vista, setVista] = useState<"dia" | "semana" | "lista">(params.get("estado") ? "lista" : "dia");
  const [semana, setSemana] = useState(() => lunesDe(new Date()));
  const [diaSel, setDiaSel] = useState(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  });
  const ahora = useAhora();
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
  const delDiaSel = citas.filter((c) => new Date(c.inicio).toDateString() === diaSel.toDateString() && c.estado !== "cancelada");
  const equipoDia = porSucursal(store.equipo, store.filtroSucursal).filter((e) => e.activo);
  const moverDia = (n: number) => {
    const d = new Date(diaSel);
    d.setDate(d.getDate() + n);
    setDiaSel(d);
  };
  const lineaAhora = (d: Date) =>
    ahora && d.toDateString() === ahora.toDateString() && ahora.getHours() >= H_INI && ahora.getHours() < H_FIN
      ? (ahora.getHours() + ahora.getMinutes() / 60 - H_INI) * PX_H
      : null;

  return (
    <div>
      <Encabezado
        kicker="Agenda"
        titulo={vista === "dia" ? "Agenda del día" : vista === "semana" ? "Citas de la semana" : "Lista de citas"}
        lead={vista === "dia" ? `${delDiaSel.length} citas · ${mxn.format(delDiaSel.reduce((a, c) => a + c.precio, 0))} programados` : `${deSemana.length} citas · ${mxn.format(ingresosSemana)} programados esta semana`}
        extra={
          <>
            <div className="inline-flex rounded-full bg-white p-1 ring-1 ring-rosa-100">
              <button onClick={() => setVista("dia")} className={`chip border-0 ${vista === "dia" ? "is-on" : ""}`}>
                <Columns3 className="h-3.5 w-3.5" /> Día
              </button>
              <button onClick={() => setVista("semana")} className={`chip border-0 ${vista === "semana" ? "is-on" : ""}`}>
                <CalendarDays className="h-3.5 w-3.5" /> Semana
              </button>
              <button onClick={() => setVista("lista")} className={`chip border-0 ${vista === "lista" ? "is-on" : ""}`}>
                <List className="h-3.5 w-3.5" /> Lista
              </button>
            </div>
            <Link href="/dashboard/escaner" className="btn-blanco px-4 py-2.5 text-sm">
              <ScanLine className="h-4 w-4" /> Escanear
            </Link>
            <button onClick={() => setNueva(true)} className="btn-rosa px-5 py-2.5 text-sm">
              <CalendarPlus className="h-4 w-4" /> Nueva cita
            </button>
          </>
        }
      />

      {vista === "dia" && (
        <>
          <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { i: <UsersRound className="h-4 w-4" />, k: "Citas", v: String(delDiaSel.length), t: "tono-rosa" },
              { i: <CheckCircle2 className="h-4 w-4" />, k: "Confirmadas", v: String(delDiaSel.filter((c) => c.estado === "confirmada").length), t: "tono-menta" },
              { i: <Hourglass className="h-4 w-4" />, k: "Por confirmar", v: String(delDiaSel.filter((c) => c.estado === "pendiente").length), t: "tono-miel" },
              { i: <CircleDollarSign className="h-4 w-4" />, k: "Programado", v: mxn.format(delDiaSel.reduce((a, c) => a + c.precio, 0)), t: "tono-lila" },
            ].map((x) => (
              <div key={x.k} className={`flex items-center gap-3 rounded-3xl px-4 py-3 ${x.t}`}>
                <span className="hex grid h-9 w-10 shrink-0 place-items-center bg-white/80 text-rosa-600">{x.i}</span>
                <span className="min-w-0">
                  <span className="block text-lg font-bold tabular-nums leading-tight">{x.v}</span>
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-ciruela-suave">{x.k}</span>
                </span>
              </div>
            ))}
          </div>
          <Tarjeta
            titulo={diaSel.toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long" })}
            icono={<Columns3 className="h-3.5 w-3.5" />}
            extra={
              <div className="flex gap-1.5">
                <button className="chip px-2.5" onClick={() => moverDia(-1)} aria-label="Día anterior"><ChevronLeft className="h-4 w-4" /></button>
                <button className="chip" onClick={() => { const d = new Date(); d.setHours(0, 0, 0, 0); setDiaSel(d); }}>Hoy</button>
                <button className="chip px-2.5" onClick={() => moverDia(1)} aria-label="Día siguiente"><ChevronRight className="h-4 w-4" /></button>
              </div>
            }
          >
            <div className="scroll-x">
              <div className="grid" style={{ gridTemplateColumns: `60px repeat(${equipoDia.length}, minmax(170px, 1fr))`, minWidth: 60 + equipoDia.length * 170 }}>
                <div />
                {equipoDia.map((e) => (
                  <div key={e.id} className="flex items-center gap-2 px-2 pb-3">
                    <AvatarHex nombre={e.nombre} tono={e.tono} size={34} />
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-bold leading-tight">{e.nombre}</span>
                      <span className="block truncate text-[11px] text-ciruela-suave">{delDiaSel.filter((c) => c.especialista_id === e.id).length} citas · {e.rol}</span>
                    </span>
                  </div>
                ))}
                <ColumnaHoras />
                {equipoDia.map((e) => {
                  const { pos, n } = enCarriles(delDiaSel.filter((c) => c.especialista_id === e.id));
                  const linea = lineaAhora(diaSel);
                  return (
                    <div key={e.id} className="relative border-l border-rosa-100" style={{ height: (H_FIN - H_INI) * PX_H }}>
                      <LineasHora />
                      {linea != null && <LineaAhora top={linea} />}
                      {pos.map(({ c, l }) => (
                        <BloqueCita key={c.id} c={c} l={l} n={n} tono={AVATAR_TONO[e.tono]} onClick={() => setAbierta(c)} detalle />
                      ))}
                    </div>
                  );
                })}
              </div>
            </div>
            <Leyenda />
          </Tarjeta>
        </>
      )}

      {vista === "semana" && (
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
          <div className="scroll-x pb-2">
            <div className="grid min-w-[1120px] grid-cols-7 gap-3">
              {dias.map((d) => {
                const hoy = d.toDateString() === new Date().toDateString();
                const cerradoSpa = store.filtroSucursal === "spa" && !horarioDia("spa", d.getDay());
                const delDia = deSemana.filter((c) => new Date(c.inicio).toDateString() === d.toDateString()).sort((x, y) => x.inicio.localeCompare(y.inicio));
                const total = delDia.reduce((a, c) => a + c.precio, 0);
                return (
                  <div key={d.toISOString()} className={`flex min-w-0 flex-col rounded-3xl p-2 ${hoy ? "bg-rosa-100/70 ring-2 ring-rosa-300" : "bg-rosa-50/70"}`}>
                    <button onClick={() => { setDiaSel(d); setVista("dia"); }} className="flex items-center gap-2 rounded-2xl px-2 py-2 text-left transition-colors hover:bg-white" title="Ver el día por especialista">
                      <span className={`grid h-10 w-11 shrink-0 place-items-center text-base font-bold ${hoy ? "hex text-white" : "hex bg-white text-ciruela"}`} style={hoy ? { background: "var(--rosa-grad)" } : undefined}>
                        {d.getDate()}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-xs font-bold uppercase tracking-wider text-ciruela">{d.toLocaleDateString("es-MX", { weekday: "long" })}</span>
                        <span className="block text-[11px] text-ciruela-suave">{delDia.length} citas · {mxn.format(total)}</span>
                      </span>
                    </button>
                    <div className="mt-1 flex max-h-[620px] flex-1 flex-col gap-1.5 overflow-y-auto pr-0.5">
                      {cerradoSpa && <p className="rounded-2xl bg-white/70 p-3 text-center text-xs font-bold text-ciruela-suave">Spa cerrado</p>}
                      {delDia.map((c) => (
                        <button
                          key={c.id}
                          onClick={() => setAbierta(c)}
                          className="relative shrink-0 overflow-hidden rounded-2xl bg-white py-2 pl-3.5 pr-2.5 text-left shadow-sm ring-1 ring-rosa-100 transition-all hover:-translate-y-0.5 hover:shadow-md"
                          style={{ opacity: c.estado === "completada" ? 0.7 : 1 }}
                        >
                          <span className="absolute inset-y-0 left-0 w-1.5" style={{ background: BORDE_ESTADO[c.estado] }} />
                          <span className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-bold tabular-nums text-rosa-700">{hhmm(new Date(c.inicio))}</span>
                            <span className="hex h-2.5 w-3 shrink-0" style={{ background: AVATAR_TONO[tonoEsp(c.especialista_id)] }} title={nombreEsp(c.especialista_id)} />
                          </span>
                          <span className="block truncate text-[13px] font-bold leading-tight">{c.clienta}</span>
                          <span className="mt-0.5 flex items-center gap-1 text-[11px] leading-snug text-ciruela-suave">
                            <IconoCategoria categoria={c.categoria} className="h-3 w-3 shrink-0" />
                            <span className="truncate">{c.servicio}</span>
                          </span>
                        </button>
                      ))}
                      {!delDia.length && !cerradoSpa && <p className="rounded-2xl border-2 border-dashed border-rosa-100 p-3 text-center text-xs text-ciruela-suave">Sin citas</p>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <Leyenda equipo={porSucursal(store.equipo, store.filtroSucursal).map((e) => ({ nombre: e.nombre, color: AVATAR_TONO[e.tono] }))} />
        </Tarjeta>
      )}

      {vista === "lista" && (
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
                      <span className="text-rosa-600">{hhmm(new Date(c.inicio))}</span>
                    </td>
                    <td className="font-semibold">{c.clienta}</td>
                    <td className="text-ciruela-suave">
                      <span className="flex items-center gap-2"><IconoCategoria categoria={c.categoria} className="h-3.5 w-3.5 shrink-0 text-rosa-500" /> {c.servicio}</span>
                    </td>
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
            <div className="flex flex-wrap items-center gap-2 rounded-3xl border border-rosa-100 p-3">
              <span className="pill bg-rosa-50 font-mono text-rosa-700"><QrCode className="h-3.5 w-3.5" /> Pase {folio(abierta.id)}</span>
              {abierta.confirmadaPorClienta && <span className="pill bg-menta text-emerald-700">Confirmó desde su pase</span>}
              {abierta.checkin && <span className="pill bg-cielo text-sky-700">Llegó {new Date(abierta.checkin).toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" })}</span>}
              {abierta.pago && abierta.pago.proveedor !== "sucursal" && (
                <span className={`pill ${abierta.pago.estado === "pagado" ? "bg-menta text-emerald-700" : "bg-miel-100 text-miel-600"}`}>
                  Anticipo {abierta.pago.estado} · {abierta.pago.proveedor === "mercadopago" ? "Mercado Pago" : abierta.pago.proveedor === "stripe" ? "Stripe" : "demo"}
                </span>
              )}
            </div>
            <div className="grid gap-2 sm:grid-cols-3">
              {!abierta.checkin && abierta.estado !== "cancelada" && (
                <button
                  className="btn-rosa py-2.5 text-xs"
                  onClick={() => {
                    acciones.checkIn(abierta.id);
                    setAbierta({ ...abierta, estado: "completada", checkin: new Date().toISOString() });
                  }}
                >
                  <CheckCircle2 className="h-4 w-4" /> Registrar llegada
                </button>
              )}
              <a href={rutaPase(abierta)} target="_blank" className="btn-blanco py-2.5 text-xs"><QrCode className="h-4 w-4" /> Ver pase</a>
              <a
                target="_blank"
                rel="noopener noreferrer"
                className="btn-blanco py-2.5 text-xs"
                href={`https://wa.me/52${(store.clientas.find((x) => x.id === abierta.clienta_id)?.telefono ?? "").replace(/\D/g, "").slice(-10)}?text=${encodeURIComponent(
                  `Hola ${abierta.clienta.split(" ")[0]}, te esperamos el ${new Date(abierta.inicio).toLocaleString("es-MX", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })} para ${abierta.servicio}. Confirma tu cita aquí: ${typeof window !== "undefined" ? window.location.origin : ""}${rutaPase(abierta)}`,
                )}`}
              >
                <WhatsAppIcon /> Enviar pase
              </a>
            </div>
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
                <optgroup key={cat.id} label={cat.id}>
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

function ColumnaHoras() {
  return (
    <div className="relative" style={{ height: (H_FIN - H_INI) * PX_H }}>
      {Array.from({ length: H_FIN - H_INI + 1 }, (_, i) => (
        <span key={i} className="absolute right-2 -translate-y-1/2 text-[11px] font-bold tabular-nums text-ciruela-suave" style={{ top: Math.min(i * PX_H, (H_FIN - H_INI) * PX_H - 6) }}>
          {String(H_INI + i).padStart(2, "0")}:00
        </span>
      ))}
    </div>
  );
}

function LineasHora() {
  return (
    <>
      {Array.from({ length: H_FIN - H_INI }, (_, i) => (
        <span key={i}>
          <span className="absolute inset-x-0 border-t border-rosa-100" style={{ top: i * PX_H }} />
          <span className="absolute inset-x-0 border-t border-dashed border-rosa-100/60" style={{ top: i * PX_H + PX_H / 2 }} />
        </span>
      ))}
    </>
  );
}

function LineaAhora({ top }: { top: number }) {
  return (
    <div className="pointer-events-none absolute inset-x-0 z-20" style={{ top }}>
      <span className="absolute -left-1.5 -top-1.5 h-3 w-3 rounded-full bg-rosa-600 ring-2 ring-white" />
      <span className="block h-0.5 bg-rosa-600" />
    </div>
  );
}

/** Bloque de cita en la rejilla: tipografía legible, sin cortes. */
function BloqueCita({ c, l, n, tono, onClick, detalle = false }: { c: Cita; l: number; n: number; tono: string; onClick: () => void; detalle?: boolean }) {
  const t = new Date(c.inicio);
  const top = (t.getHours() + t.getMinutes() / 60 - H_INI) * PX_H;
  const alto = Math.max(34, (c.duracion / 60) * PX_H - 4);
  const compacto = alto < 52;
  const hora = hhmm(t);
  const fin = hhmm(new Date(t.getTime() + c.duracion * 60000));
  return (
    <button
      onClick={onClick}
      className="group absolute z-10 overflow-hidden rounded-xl bg-white text-left shadow-sm ring-1 ring-rosa-100 transition-all hover:z-30 hover:-translate-y-0.5 hover:shadow-lg"
      style={{
        top: top + 2,
        height: alto,
        left: `calc(${(l / n) * 100}% + 3px)`,
        width: `calc(${100 / n}% - 6px)`,
        opacity: c.estado === "completada" ? 0.75 : 1,
      }}
      title={`${hora} · ${c.clienta} · ${c.servicio}`}
    >
      <span className="absolute inset-y-0 left-0 w-1.5" style={{ background: BORDE_ESTADO[c.estado] }} />
      <span className="absolute inset-0 opacity-[0.16]" style={{ background: tono }} />
      <span className="relative flex h-full flex-col justify-start py-1 pl-3 pr-2">
        <span className="text-[10px] font-bold tabular-nums leading-tight text-rosa-700">
          {hora}
          {!compacto && n === 1 && <span className="font-semibold text-ciruela-suave"> – {fin}</span>}
        </span>
        <span className="truncate text-[12px] font-bold leading-tight text-ciruela">{c.clienta.split(" ").slice(0, detalle && n === 1 ? 2 : 1).join(" ")}</span>
        {!compacto && (
          <span className="mt-0.5 flex items-start gap-1 text-[11px] leading-snug text-ciruela-suave">
            <IconoCategoria categoria={c.categoria} className="mt-[2px] h-3 w-3 shrink-0" />
            <span className={alto > 90 ? "line-clamp-2" : "truncate"}>{c.servicio}</span>
          </span>
        )}
        {alto > 100 && detalle && <span className="mt-auto truncate text-[10px] font-bold text-ciruela-suave">{formatoDuracion(c.duracion)} · {mxn.format(c.precio)}</span>}
      </span>
    </button>
  );
}

function Leyenda({ equipo }: { equipo?: { nombre: string; color: string }[] }) {
  return (
    <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-rosa-100 pt-4 text-xs font-semibold text-ciruela-suave">
      {(Object.keys(BORDE_ESTADO) as EstadoCita[]).filter((e) => e !== "cancelada").map((e) => (
        <span key={e} className="flex items-center gap-1.5">
          <span className="h-3 w-1.5 rounded-full" style={{ background: BORDE_ESTADO[e] }} /> {ETIQUETA_ESTADO[e]}
        </span>
      ))}
      {equipo && <span className="h-4 w-px bg-rosa-100" />}
      {equipo?.map((e) => (
        <span key={e.nombre} className="flex items-center gap-1.5">
          <span className="hex h-3 w-3.5" style={{ background: e.color }} /> {e.nombre}
        </span>
      ))}
    </div>
  );
}
