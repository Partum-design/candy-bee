"use client";

import Link from "next/link";
import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, CalendarDays, Check, ChevronLeft, ChevronRight, Clock, CreditCard, Heart, Lock, MapPin, ShieldCheck, Store } from "lucide-react";
import {
  CATEGORIAS,
  SUCURSALES,
  formatoDuracion,
  horarioDia,
  mxn,
  precioTexto,
  type Categoria,
  type SucursalId,
} from "@/lib/catalogo";
import { acciones, useStore, type Cita, type ProveedorPago } from "@/lib/store";
import { rutaPase, datosDeCita } from "@/lib/pase";
import { PaseCita } from "@/components/cita/PaseCita";
import { AmexMark, MastercardMark, MercadoPagoMark, StripeMark, VisaMark } from "@/components/pagos/Marcas";
import { Simbolo, IconoCategoria, Logo, PanalFlotante } from "@/components/marca";

const PASOS = ["Sucursal", "Servicio", "Fecha y hora", "Tus datos"];
/** Cuántos días hacia adelante se puede reservar. */
const DIAS_RESERVA = 60;
const SEMANA = ["L", "M", "M", "J", "V", "S", "D"];
const capitalizar = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/**
 * Calendario mensual: semanas de lunes a domingo, navegación por mes y días
 * fuera de rango o cerrados deshabilitados.
 */
function Calendario({
  dia,
  hasta,
  cerrado,
  onElegir,
}: {
  dia: Date | null;
  hasta: number;
  cerrado: (d: Date) => boolean;
  onElegir: (d: Date) => void;
}) {
  const hoy = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);
  const limite = useMemo(() => {
    const d = new Date(hoy);
    d.setDate(d.getDate() + hasta - 1);
    return d;
  }, [hoy, hasta]);
  const [mes, setMes] = useState(() => new Date(hoy.getFullYear(), hoy.getMonth(), 1));

  const celdas = useMemo(() => {
    const desfase = (mes.getDay() + 6) % 7; // lunes = 0
    const total = new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate();
    return [
      ...Array.from({ length: desfase }, () => null),
      ...Array.from({ length: total }, (_, i) => new Date(mes.getFullYear(), mes.getMonth(), i + 1)),
    ];
  }, [mes]);

  const puedeAtras = mes > new Date(hoy.getFullYear(), hoy.getMonth(), 1);
  const puedeAdelante = new Date(mes.getFullYear(), mes.getMonth() + 1, 1) <= limite;
  const mover = (n: number) => setMes(new Date(mes.getFullYear(), mes.getMonth() + n, 1));

  return (
    <div>
      <div className="flex items-center justify-between">
        <p className="text-lg font-bold">{capitalizar(mes.toLocaleDateString("es-MX", { month: "long", year: "numeric" }))}</p>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => mover(-1)}
            disabled={!puedeAtras}
            aria-label="Mes anterior"
            className="grid h-9 w-9 place-items-center rounded-full border border-rosa-100 text-ciruela transition-colors hover:bg-rosa-50 disabled:opacity-30"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => mover(1)}
            disabled={!puedeAdelante}
            aria-label="Mes siguiente"
            className="grid h-9 w-9 place-items-center rounded-full border border-rosa-100 text-ciruela transition-colors hover:bg-rosa-50 disabled:opacity-30"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-7 gap-1 text-center">
        {SEMANA.map((d, i) => (
          <span key={i} className="pb-2 text-[11px] font-bold uppercase tracking-wider text-ciruela-suave">
            {d}
          </span>
        ))}
        {celdas.map((d, i) => {
          if (!d) return <span key={`v${i}`} />;
          const fuera = d < hoy || d > limite;
          const sinServicio = !fuera && cerrado(d);
          const activo = dia?.toDateString() === d.toDateString();
          const esHoy = d.getTime() === hoy.getTime();
          return (
            <button
              key={d.toISOString()}
              type="button"
              disabled={fuera || sinServicio}
              onClick={() => onElegir(d)}
              aria-pressed={activo}
              aria-label={d.toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long" }) + (sinServicio ? ", cerrado" : "")}
              className={`relative mx-auto grid aspect-square w-full max-w-[3rem] place-items-center rounded-full text-sm font-semibold tabular-nums transition-all ${
                activo
                  ? "bg-noche text-white shadow-md"
                  : fuera
                    ? "text-ciruela-suave/30"
                    : sinServicio
                      ? "text-ciruela-suave/40 line-through"
                      : "text-ciruela hover:bg-rosa-50"
              }`}
            >
              {d.getDate()}
              {esHoy && !activo && <span className="absolute bottom-1.5 h-1 w-1 rounded-full bg-rosa-500" />}
            </button>
          );
        })}
      </div>
      <p className="mt-4 flex items-center gap-4 text-[11px] text-ciruela-suave">
        <span className="flex items-center gap-1.5"><span className="h-1 w-1 rounded-full bg-rosa-500" /> Hoy</span>
        <span className="flex items-center gap-1.5"><span className="line-through">00</span> Sucursal cerrada</span>
      </p>
    </div>
  );
}

export default function ReservarPage() {
  return (
    <Suspense fallback={null}>
      <Reserva />
    </Suspense>
  );
}

function Reserva() {
  const params = useSearchParams();
  const store = useStore();
  const servicioInicial = params.get("servicio");
  const sucursalInicial = (params.get("sucursal") as SucursalId | null) ?? (servicioInicial?.split("-")[0] as SucursalId | undefined) ?? null;

  const [paso, setPaso] = useState(servicioInicial ? 2 : sucursalInicial ? 1 : 0);
  const [sucursal, setSucursal] = useState<SucursalId | null>(sucursalInicial);
  const [servicioId, setServicioId] = useState<string | null>(servicioInicial);
  const [categoria, setCategoria] = useState<Categoria | null>(null);
  const [dia, setDia] = useState<Date | null>(null);
  const [hora, setHora] = useState<string | null>(null);
  const [datos, setDatos] = useState({ nombre: "", apellido: "", correo: "", telefono: "", notas: "", acepta: false });
  const [pagando, setPagando] = useState(false);
  const [proveedor, setProveedor] = useState<"stripe" | "mercadopago" | "sucursal">("stripe");
  const [errorPago, setErrorPago] = useState("");
  const [confirmada, setConfirmada] = useState<string | null>(null);

  const servicios = store?.servicios.filter((s) => s.activo && s.sucursal === sucursal) ?? [];
  const servicio = store?.servicios.find((s) => s.id === servicioId) ?? null;
  const anticipo = servicio && servicio.precio > 0 ? Math.min(store?.config.anticipo ?? 100, servicio.precio) : 0;

  const horarios = useMemo(() => {
    if (!dia || !sucursal || !servicio || !store) return [];
    const rango = horarioDia(sucursal, dia.getDay());
    if (!rango) return [];
    const dur = (servicio.duracion ?? 60) / 60;
    const ahora = new Date();
    const capacidad = Math.max(
      1,
      store.equipo.filter((e) => e.activo && e.categorias.includes(servicio.categoria) && (e.sucursal === sucursal || e.sucursal === "ambas")).length,
    );
    const lista: { h: string; libre: boolean }[] = [];
    for (let t = rango[0]; t + dur <= rango[1] + 0.001; t += 0.5) {
      const ini = new Date(dia);
      ini.setHours(Math.floor(t), t % 1 ? 30 : 0, 0, 0);
      const fin = new Date(ini.getTime() + dur * 3600000);
      const ocupadas = store.citas.filter((c) => {
        if (c.sucursal !== sucursal || c.categoria !== servicio.categoria || c.estado === "cancelada") return false;
        const ci = new Date(c.inicio).getTime();
        const cf = ci + c.duracion * 60000;
        return ci < fin.getTime() && cf > ini.getTime();
      }).length;
      lista.push({
        h: `${String(Math.floor(t)).padStart(2, "0")}:${t % 1 ? "30" : "00"}`,
        libre: ini > ahora && ocupadas < capacidad,
      });
    }
    return lista;
  }, [dia, sucursal, servicio, store]);

  if (!store) return <main className="min-h-screen" />;

  const datosOk = datos.nombre.trim() && datos.apellido.trim() && /\S+@\S+\.\S+/.test(datos.correo) && datos.telefono.replace(/\D/g, "").length >= 10 && datos.acepta;

  async function confirmar() {
    if (!servicio || !sucursal || !dia || !hora || !store) return;
    setPagando(true);
    setErrorPago("");
    const nombre = `${datos.nombre.trim()} ${datos.apellido.trim()}`;
    const tel = datos.telefono.replace(/\D/g, "");
    const existente = store.clientas.find((c) => c.telefono.replace(/\D/g, "") === tel);
    const clientaId =
      existente?.id ??
      acciones.nuevaClienta({ nombre, telefono: datos.telefono, correo: datos.correo, sucursal, cumple: "", notas: datos.notas, etiquetas: ["Nueva"] });
    const [h, m] = hora.split(":").map(Number);
    const inicio = new Date(dia);
    inicio.setHours(h, m, 0, 0);
    const apta = store.equipo.find((e) => e.activo && e.categorias.includes(servicio.categoria) && (e.sucursal === sucursal || e.sucursal === "ambas"));
    const enLinea = anticipo > 0 && proveedor !== "sucursal";
    const nueva: Omit<Cita, "id"> = {
      clienta_id: clientaId,
      clienta: existente?.nombre ?? nombre,
      servicio_id: servicio.id,
      servicio: servicio.nombre,
      categoria: servicio.categoria,
      sucursal,
      especialista_id: apta?.id ?? store.equipo[0].id,
      inicio: inicio.toISOString(),
      duracion: servicio.duracion ?? 60,
      precio: servicio.precio,
      anticipo: enLinea ? anticipo : 0,
      estado: enLinea ? "confirmada" : "pendiente",
      metodo: proveedor === "mercadopago" ? "mercadopago" : "tarjeta",
      notas: datos.notas,
      origen: "web",
      pago: enLinea ? { proveedor: proveedor as ProveedorPago, estado: "pendiente" } : { proveedor: "sucursal", estado: "pendiente" },
    };
    const id = acciones.crearCita(nueva);
    try {
      localStorage.setItem("cb-socia", clientaId);
    } catch {
      /* sin almacenamiento */
    }

    if (enLinea) {
      const retorno = rutaPase({ ...nueva, id });
      try {
        const r = await fetch("/api/pagos/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ proveedor, citaId: id, concepto: servicio.nombre, monto: anticipo, correo: datos.correo, retorno }),
        });
        const j = (await r.json()) as { url?: string; demo?: boolean; error?: string };
        if (j.url) {
          window.location.href = j.url;
          return;
        }
        if (!j.demo) throw new Error(j.error ?? "No se pudo iniciar el pago");
        // Demostración: pasarela sin credenciales, se simula el cobro
        await new Promise((ok) => setTimeout(ok, 1100));
        acciones.registrarPago(id, { proveedor: "demo", estado: "pagado", fecha: new Date().toISOString() });
      } catch (e) {
        setErrorPago(e instanceof Error ? e.message : "No se pudo iniciar el pago");
        acciones.estadoCita(id, "cancelada");
        setPagando(false);
        return;
      }
    }
    setPagando(false);
    setConfirmada(id);
  }

  const suc = SUCURSALES.find((s) => s.id === sucursal);

  const citaConfirmada = confirmada ? store.citas.find((c) => c.id === confirmada) : null;
  if (citaConfirmada) {
    return (
      <main className="panal-bg relative min-h-screen px-5 pb-16 pt-8">
        <PanalFlotante className="opacity-60" />
        <div className="relative mx-auto max-w-md text-center">
          <div className="mx-auto w-fit"><Simbolo size={76} animada /></div>
          <h1 className="anim-in mt-3 text-3xl font-bold">
            ¡Lista, <span className="script texto-oro text-5xl">{datos.nombre}</span>!
          </h1>
          <p className="mt-1 text-sm text-ciruela-suave">
            {citaConfirmada.estado === "confirmada" ? "Tu cita quedó confirmada." : "Tu cita quedó apartada; confírmala desde tu pase."} Guarda tu pase: el QR registra tu llegada y suma un sello a tu tarjeta.
          </p>
        </div>
        <div className="relative mt-6">
          <PaseCita
            datos={datosDeCita(citaConfirmada)}
            ruta={rutaPase(citaConfirmada)}
            cita={citaConfirmada}
            onConfirmar={() => acciones.confirmarAsistencia(citaConfirmada.id)}
          />
        </div>
        <p className="relative mx-auto mt-5 max-w-md text-center text-[11px] text-ciruela-suave">
          {citaConfirmada.pago?.proveedor === "demo" ? "Demostración: el pago se simuló porque la pasarela aún no tiene credenciales. " : ""}
          <Link href="/" className="font-bold text-rosa-600">Volver al inicio</Link>
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen pb-20">
      <header className="border-b border-rosa-100 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
          <Link href="/" className="flex items-center gap-2 text-sm font-bold text-ciruela-suave hover:text-rosa-600">
            <ArrowLeft className="h-4 w-4" /> Inicio
          </Link>
          <Logo className="h-14 w-auto sm:h-16" />
          <span className="w-16" />
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 pt-10">
        <div className="text-center">
          <p className="kicker">Agenda en línea</p>
          <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
            Reserva tu <span className="script texto-oro text-5xl sm:text-6xl">momento dulce</span>
          </h1>
        </div>

        {/* Pasos en hexágonos */}
        <ol className="mx-auto mt-8 flex max-w-2xl items-center justify-between">
          {PASOS.map((p, i) => (
            <li key={p} className="flex flex-1 items-center">
              <button
                disabled={i > paso}
                onClick={() => setPaso(i)}
                className="flex flex-col items-center gap-1.5 disabled:cursor-default"
              >
                <span
                  className="hex grid h-10 w-11 place-items-center text-sm font-bold transition-all"
                  style={{
                    background: i < paso ? "var(--oro)" : i === paso ? "var(--rosa-grad)" : "#ffe8f0",
                    color: i <= paso ? "white" : "#d93d78",
                  }}
                >
                  {i < paso ? <Check className="h-4 w-4" /> : i + 1}
                </span>
                <span className={`text-[11px] font-bold ${i === paso ? "text-rosa-700" : "text-ciruela-suave"}`}>{p}</span>
              </button>
              {i < PASOS.length - 1 && <span className={`mx-1 mb-5 h-0.5 flex-1 rounded ${i < paso ? "bg-miel-300" : "bg-rosa-100"}`} />}
            </li>
          ))}
        </ol>

        <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <section className="card anim-in p-5 sm:p-8">
            {paso === 0 && (
              <div className="grid gap-4 sm:grid-cols-2">
                {SUCURSALES.map((s, i) => (
                  <button
                    key={s.id}
                    onClick={() => {
                      setSucursal(s.id);
                      setServicioId(null);
                      setCategoria(null);
                      setDia(null);
                      setHora(null);
                      setPaso(1);
                    }}
                    className={`card-hover relative overflow-hidden rounded-[1.75rem] p-6 text-left ring-2 ${sucursal === s.id ? "ring-rosa-400" : "ring-transparent"} ${i ? "tono-lila" : "tono-rosa"}`}
                  >
                    <span className="hex absolute -bottom-8 -right-6 h-28 w-32 bg-white/50" />
                    <p className="kicker">{s.colonia}</p>
                    <p className="mt-1 text-xl font-bold">{s.nombre}</p>
                    <p className="mt-2 text-sm text-ciruela-suave">{s.enfoque}</p>
                    <p className="mt-4 flex items-start gap-1.5 text-xs font-semibold text-ciruela-suave">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {s.direccion}
                    </p>
                  </button>
                ))}
              </div>
            )}

            {paso === 1 && (
              <div>
                <div className="scroll-x -mx-1 mb-5 flex gap-2 px-1 pb-2">
                  <button className={`chip ${!categoria ? "is-on" : ""}`} onClick={() => setCategoria(null)}>Todo</button>
                  {CATEGORIAS.filter((c) => servicios.some((s) => s.categoria === c.id)).map((c) => (
                    <button key={c.id} className={`chip ${categoria === c.id ? "is-on" : ""}`} onClick={() => setCategoria(c.id)}>
                      <IconoCategoria categoria={c.id} className="h-3.5 w-3.5" /> {c.id}
                    </button>
                  ))}
                </div>
                <div className="grid max-h-[520px] gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2">
                  {servicios
                    .filter((s) => !categoria || s.categoria === categoria)
                    .map((s) => (
                      <button
                        key={s.id}
                        onClick={() => {
                          setServicioId(s.id);
                          setHora(null);
                          setPaso(2);
                        }}
                        className={`rounded-3xl border-2 p-4 text-left transition-all hover:border-rosa-300 ${servicioId === s.id ? "border-rosa-400 bg-rosa-50" : "border-rosa-100 bg-white"}`}
                      >
                        <div className="flex justify-between gap-2">
                          <span className="font-bold leading-tight">{s.nombre}</span>
                          <span className="shrink-0 font-bold text-rosa-600">{precioTexto(s.precio)}</span>
                        </div>
                        <span className="mt-1 flex items-center gap-1 text-xs text-ciruela-suave">
                          <Clock className="h-3 w-3" /> {formatoDuracion(s.duracion)} · {s.categoria}
                        </span>
                      </button>
                    ))}
                </div>
              </div>
            )}

            {paso === 2 && servicio && (
              <div>
                <div className="grid gap-8 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:gap-10">
                  <Calendario
                    dia={dia}
                    hasta={DIAS_RESERVA}
                    cerrado={(d) => !horarioDia(servicio.sucursal, d.getDay())}
                    onElegir={(d) => {
                      setDia(d);
                      setHora(null);
                    }}
                  />

                  <div className="md:border-l md:border-rosa-100 md:pl-10">
                    {!dia ? (
                      <div className="grid h-full min-h-[200px] place-items-center rounded-3xl border border-dashed border-rosa-200 p-6 text-center">
                        <p className="text-sm text-ciruela-suave">
                          <CalendarDays className="mx-auto mb-3 h-6 w-6 text-rosa-400" />
                          Elige un día en el calendario para ver los horarios.
                        </p>
                      </div>
                    ) : (
                      <>
                        <p className="text-xs font-bold uppercase tracking-[0.18em] text-rosa-600">Horarios</p>
                        <p className="mt-1 text-lg font-bold">
                          {capitalizar(dia.toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long" }))}
                        </p>
                        {!horarios.some((h) => h.libre) ? (
                          <p className="mt-5 text-sm text-ciruela-suave">No quedan horarios este día. Prueba otro.</p>
                        ) : (
                          [
                            { t: "Mañana", l: horarios.filter((h) => Number(h.h.slice(0, 2)) < 14) },
                            { t: "Tarde", l: horarios.filter((h) => Number(h.h.slice(0, 2)) >= 14) },
                          ]
                            .filter((g) => g.l.length)
                            .map((g) => (
                              <div key={g.t} className="mt-5">
                                <p className="mb-2 text-xs font-semibold text-ciruela-suave">{g.t}</p>
                                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-3">
                                  {g.l.map((h) => (
                                    <button
                                      key={h.h}
                                      disabled={!h.libre}
                                      onClick={() => setHora(h.h)}
                                      className={`rounded-full border py-2.5 text-sm font-semibold tabular-nums transition-all disabled:cursor-not-allowed disabled:border-transparent disabled:bg-transparent disabled:text-ciruela-suave/40 disabled:line-through ${
                                        hora === h.h
                                          ? "border-noche bg-noche text-white shadow-md"
                                          : "border-rosa-100 bg-white text-ciruela hover:border-rosa-300 hover:bg-rosa-50"
                                      }`}
                                    >
                                      {h.h}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            ))
                        )}
                      </>
                    )}
                  </div>
                </div>
                <div className="mt-8 flex items-center justify-between gap-4 border-t border-rosa-100 pt-6">
                  <p className="text-sm text-ciruela-suave">
                    {dia && hora ? (
                      <>
                        <span className="font-bold text-ciruela">{dia.toLocaleDateString("es-MX", { day: "numeric", month: "short" })}</span> a las{" "}
                        <span className="font-bold text-ciruela">{hora}</span>
                      </>
                    ) : (
                      "Elige día y hora"
                    )}
                  </p>
                  <button disabled={!hora} onClick={() => setPaso(3)} className="btn-rosa px-6 py-3 text-sm">
                    Continuar <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {paso === 3 && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (datosOk) confirmar();
                }}
                className="grid gap-4 sm:grid-cols-2"
              >
                <Campo label="Nombre" v={datos.nombre} on={(v) => setDatos({ ...datos, nombre: v })} />
                <Campo label="Apellido" v={datos.apellido} on={(v) => setDatos({ ...datos, apellido: v })} />
                <Campo label="Correo" type="email" v={datos.correo} on={(v) => setDatos({ ...datos, correo: v })} />
                <Campo label="Teléfono (10 dígitos)" type="tel" v={datos.telefono} on={(v) => setDatos({ ...datos, telefono: v })} />
                <label className="sm:col-span-2">
                  <span className="etiqueta">Observaciones (opcional)</span>
                  <textarea rows={3} className="campo" value={datos.notas} onChange={(e) => setDatos({ ...datos, notas: e.target.value })} placeholder="Diseño que te gustaría, alergias, etc." />
                </label>
                <label className="flex items-start gap-3 text-xs text-ciruela-suave sm:col-span-2">
                  <input type="checkbox" checked={datos.acepta} onChange={(e) => setDatos({ ...datos, acepta: e.target.checked })} className="mt-0.5 h-4 w-4 accent-rosa-500" />
                  Autorizo el uso de mis datos personales para gestionar mi cita y recibir recordatorios.
                </label>
                <div className="sm:col-span-2">
                  <p className="etiqueta"><span className="inline-flex items-center gap-1.5"><CreditCard className="h-3.5 w-3.5" /> {anticipo > 0 ? `Aparta tu lugar con ${mxn.format(anticipo)}` : "Pago"}</span></p>
                  {anticipo > 0 ? (
                    <div className="grid gap-2.5 sm:grid-cols-3">
                      {([
                        { id: "stripe", t: "Tarjeta", d: "Crédito o débito", logos: <><VisaMark className="h-3 w-auto" /><MastercardMark compact className="h-4 w-auto" /><AmexMark className="h-4 w-4" /></> },
                        { id: "mercadopago", t: "Mercado Pago", d: "Saldo, OXXO o SPEI", logos: <MercadoPagoMark compact className="h-7 w-9" /> },
                        { id: "sucursal", t: "En sucursal", d: "Sin anticipo, confirmas por QR", logos: <Store className="h-4 w-4 text-rosa-500" /> },
                      ] as const).map((m) => (
                        <button
                          type="button"
                          key={m.id}
                          onClick={() => setProveedor(m.id)}
                          className={`relative rounded-3xl border-2 p-4 text-left transition-all ${proveedor === m.id ? "border-rosa-400 bg-rosa-50 shadow-md" : "border-rosa-100 bg-white hover:border-rosa-200"}`}
                        >
                          {proveedor === m.id && <span className="absolute right-3 top-3 grid h-5 w-5 place-items-center rounded-full text-white" style={{ background: "var(--rosa-grad)" }}><Check className="h-3 w-3" /></span>}
                          <span className="flex h-5 items-center gap-1.5">{m.logos}</span>
                          <span className="mt-2 block text-sm font-bold">{m.t}</span>
                          <span className="block text-[11px] text-ciruela-suave">{m.d}</span>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="rounded-3xl bg-rosa-50 p-4 text-sm text-ciruela-suave">Este servicio no requiere anticipo.</p>
                  )}
                  {anticipo > 0 && proveedor !== "sucursal" && (
                    <p className="mt-2 flex items-center gap-1.5 text-[11px] text-ciruela-suave">
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" /> Pago seguro procesado por {proveedor === "stripe" ? <StripeMark compact className="inline h-3.5 w-3.5" /> : null} {proveedor === "stripe" ? "Stripe" : "Mercado Pago"}. No guardamos los datos de tu tarjeta.
                    </p>
                  )}
                  {errorPago && <p className="mt-2 text-xs font-bold text-rosa-700">{errorPago}</p>}
                </div>
                <div className="flex justify-between sm:col-span-2">
                  <button type="button" onClick={() => setPaso(2)} className="btn-blanco px-5 py-3 text-sm">
                    <ChevronLeft className="h-4 w-4" /> Atrás
                  </button>
                  <button disabled={!datosOk || pagando} className="btn-rosa px-6 py-3 text-sm">
                    <Lock className="h-4 w-4" /> {pagando ? "Procesando…" : anticipo > 0 && proveedor !== "sucursal" ? `Pagar ${mxn.format(anticipo)} y agendar` : "Agendar ahora"}
                  </button>
                </div>
              </form>
            )}
          </section>

          {/* Resumen */}
          <aside className="card relative h-fit overflow-hidden p-6 lg:sticky lg:top-6">
            <div className="panal-bg absolute inset-0 opacity-60" />
            <div className="relative">
              <div className="flex items-center gap-3">
                <Simbolo size={46} />
                <p className="font-bold">Tu cita</p>
              </div>
              <div className="mt-5 space-y-3 text-sm">
                <Fila k="Sucursal" v={suc?.nombre ?? "—"} />
                <Fila k="Servicio" v={servicio?.nombre ?? "—"} />
                <Fila k="Duración" v={servicio ? formatoDuracion(servicio.duracion) : "—"} />
                <Fila k="Fecha" v={dia ? dia.toLocaleDateString("es-MX", { weekday: "short", day: "numeric", month: "short" }) : "—"} />
                <Fila k="Hora" v={hora ?? "—"} />
              </div>
              {servicio && (
                <div className="mt-5 border-t border-rosa-100 pt-4">
                  <Fila k="Total" v={precioTexto(servicio.precio)} fuerte />
                  <Fila k="Anticipo hoy" v={mxn.format(proveedor === "sucursal" ? 0 : anticipo)} />
                </div>
              )}
              {servicio?.nota && <p className="mt-4 rounded-2xl bg-white/80 p-3 text-xs leading-relaxed text-ciruela-suave">{servicio.nota}</p>}
              <p className="mt-5 flex items-center gap-1.5 text-xs text-ciruela-suave">
                <Heart className="h-3.5 w-3.5 text-rosa-400" /> ¡Ponte linda para ti!
              </p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

function Fila({ k, v, fuerte }: { k: string; v: string; fuerte?: boolean }) {
  return (
    <p className="flex justify-between gap-4">
      <span className="text-ciruela-suave">{k}</span>
      <span className={`text-right ${fuerte ? "text-lg font-bold text-rosa-600" : "font-bold"}`}>{v}</span>
    </p>
  );
}

function Campo({ label, v, on, type = "text" }: { label: string; v: string; on: (v: string) => void; type?: string }) {
  return (
    <label>
      <span className="etiqueta">{label}</span>
      <input type={type} value={v} onChange={(e) => on(e.target.value)} className="campo" required />
    </label>
  );
}
