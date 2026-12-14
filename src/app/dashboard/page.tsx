"use client";

import Link from "next/link";
import { useMemo } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AlertTriangle, CalendarCheck, CalendarClock, Crown, Heart, Receipt, Sparkles, TrendingUp, Wallet } from "lucide-react";
import { CATEGORIAS, SUCURSALES, mxn } from "@/lib/catalogo";
import { porSucursal, useStore } from "@/lib/store";
import { AvatarHex, Barra, EstadoPill, Kpi, MiniKpi, SucursalPill, Tarjeta } from "@/components/panel/ui";
import { Simbolo, IconoCategoria, Logo } from "@/components/marca";

const mismoDia = (a: Date, b: Date) => a.toDateString() === b.toDateString();

export default function PanelPage() {
  const store = useStore()!;
  const f = store.filtroSucursal;

  const d = useMemo(() => {
    const citas = porSucursal(store.citas, f);
    const ahora = new Date();
    const inicioMes = new Date(ahora.getFullYear(), ahora.getMonth(), 1);
    const inicioMesAnt = new Date(ahora.getFullYear(), ahora.getMonth() - 1, 1);
    const completadas = citas.filter((c) => c.estado === "completada");
    const delMes = completadas.filter((c) => new Date(c.inicio) >= inicioMes);
    // Mismo tramo del mes anterior (del día 1 al día de hoy) para comparar parejo
    const corteAnt = new Date(ahora.getFullYear(), ahora.getMonth() - 1, ahora.getDate(), ahora.getHours(), ahora.getMinutes());
    const mesAnt = completadas.filter((c) => new Date(c.inicio) >= inicioMesAnt && new Date(c.inicio) < corteAnt);
    const ingresosMes = delMes.reduce((s, c) => s + c.precio, 0);
    const ingresosAnt = mesAnt.reduce((s, c) => s + c.precio, 0);
    const hoy = citas.filter((c) => mismoDia(new Date(c.inicio), ahora) && c.estado !== "cancelada").sort((a, b) => a.inicio.localeCompare(b.inicio));
    const proxima = citas
      .filter((c) => new Date(c.inicio) > ahora && (c.estado === "confirmada" || c.estado === "pendiente"))
      .sort((a, b) => a.inicio.localeCompare(b.inicio))[0];

    // Serie de 30 días por sucursal
    const serie = Array.from({ length: 30 }, (_, i) => {
      const dia = new Date(ahora);
      dia.setHours(0, 0, 0, 0);
      dia.setDate(dia.getDate() - 29 + i);
      const del = completadas.filter((c) => mismoDia(new Date(c.inicio), dia));
      return {
        dia: dia.toLocaleDateString("es-MX", { day: "numeric", month: "short" }),
        Studio: del.filter((c) => c.sucursal === "studio").reduce((s, c) => s + c.precio, 0),
        Spa: del.filter((c) => c.sucursal === "spa").reduce((s, c) => s + c.precio, 0),
      };
    });

    const porCat = CATEGORIAS.map((c) => ({ ...c, total: delMes.filter((x) => x.categoria === c.id).reduce((s, x) => s + x.precio, 0) }))
      .filter((c) => c.total > 0)
      .sort((a, b) => b.total - a.total);

    const conteo = new Map<string, { nombre: string; n: number; total: number }>();
    delMes.forEach((c) => {
      const k = conteo.get(c.servicio_id) ?? { nombre: c.servicio, n: 0, total: 0 };
      k.n++;
      k.total += c.precio;
      conteo.set(c.servicio_id, k);
    });
    const top = [...conteo.values()].sort((a, b) => b.n - a.n).slice(0, 5);

    const equipo = porSucursal(store.equipo, f).map((e) => {
      const suyas = delMes.filter((c) => c.especialista_id === e.id);
      return { ...e, n: suyas.length, total: suyas.reduce((s, c) => s + c.precio, 0) };
    });
    const maxEq = Math.max(1, ...equipo.map((e) => e.total));

    const del30 = citas.filter((c) => new Date(c.inicio) > new Date(ahora.getTime() - 30 * 864e5) && new Date(c.inicio) < ahora);
    const asistencia = del30.length ? del30.filter((c) => c.estado === "completada").length / del30.length : 0;
    const clientasActivas = new Set(del30.map((c) => c.clienta_id)).size;
    const anticipos = citas.filter((c) => new Date(c.inicio) > ahora && c.estado === "confirmada").reduce((s, c) => s + c.anticipo, 0);

    return {
      ingresosMes,
      variacion: ingresosAnt ? ingresosMes / ingresosAnt - 1 : 0,
      ticket: delMes.length ? ingresosMes / delMes.length : 0,
      citasMes: delMes.length,
      hoy,
      proxima,
      serie,
      porCat,
      top,
      equipo,
      maxEq,
      asistencia,
      clientasActivas,
      anticipos,
      pendientes: citas.filter((c) => c.estado === "pendiente" && new Date(c.inicio) > ahora).length,
    };
  }, [store, f]);

  const bajos = porSucursal(store.productos, f).filter((p) => p.existencias <= p.minimo);
  const tonos = ["rosa", "lila", "durazno", "menta", "miel", "cielo"] as const;
  const nombreEsp = (id: string) => store.equipo.find((e) => e.id === id)?.nombre ?? "—";

  return (
    <div className="space-y-6">
      {/* Fila principal: tarjeta de ingresos + próxima cita + mosaicos */}
      <div className="grid gap-5 xl:grid-cols-[minmax(300px,1fr)_minmax(220px,0.8fr)_1.6fr]">
        <div className="anim-in relative">
          <div className="absolute inset-x-4 -bottom-3 h-full rounded-[1.75rem] bg-miel-300/60" />
          <div className="absolute inset-x-2 -bottom-1.5 h-full rounded-[1.75rem] bg-rosa-300/70" />
          <div className="panal-bg-oro brillo relative overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-rosa-500 via-rosa-600 to-rosa-800 p-6 text-white shadow-xl">
            <div className="flex items-start justify-between">
              <span className="hex h-8 w-10" style={{ background: "var(--oro)" }} />
              <Logo variante="blanco" className="h-12 w-auto opacity-95" />
            </div>
            <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-white/70">Ingresos del mes</p>
            <p className="mt-1 text-4xl font-bold tabular-nums">{mxn.format(d.ingresosMes)}</p>
            <p className="mt-2 flex items-center gap-1.5 text-xs font-bold text-white/85">
              <TrendingUp className="h-3.5 w-3.5" />
              {d.variacion >= 0 ? "+" : ""}
              {(d.variacion * 100).toFixed(1)}% vs. mismo periodo del mes anterior · {d.citasMes} servicios
            </p>
          </div>
        </div>

        <div className="card anim-in d1 flex flex-col justify-between p-5">
          <div>
            <p className="kicker">Próxima cita</p>
            {d.proxima ? (
              <>
                <p className="mt-3 text-3xl font-bold text-rosa-600">
                  {new Date(d.proxima.inicio).toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" })}
                </p>
                <p className="text-xs capitalize text-ciruela-suave">{new Date(d.proxima.inicio).toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "short" })}</p>
                <p className="mt-3 font-bold leading-tight">{d.proxima.clienta}</p>
                <p className="text-sm text-ciruela-suave">{d.proxima.servicio}</p>
              </>
            ) : (
              <p className="mt-3 text-sm text-ciruela-suave">Sin citas próximas.</p>
            )}
          </div>
          {d.proxima && (
            <div className="mt-4 flex items-center justify-between">
              <SucursalPill s={d.proxima.sucursal} />
              <EstadoPill estado={d.proxima.estado} />
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Kpi tono="miel" className="d2" icono={<CalendarCheck className="h-5 w-5" />} valor={String(d.hoy.length)} label="Citas hoy" nota={`${d.pendientes} pendientes de confirmar`} />
          <Kpi tono="lila" className="d3" icono={<Heart className="h-5 w-5" />} valor={String(d.clientasActivas)} label="Clientas activas" nota="Últimos 30 días" />
          <Kpi tono="cielo" className="d4" icono={<Receipt className="h-5 w-5" />} valor={mxn.format(d.ticket)} label="Ticket promedio" nota={`Asistencia ${Math.round(d.asistencia * 100)}%`} />
        </div>
      </div>

      {/* Vistazo rápido por categoría */}
      <Tarjeta titulo="Vistazo rápido · ingresos del mes por categoría" icono={<Sparkles className="h-3.5 w-3.5" />}>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-9">
          <MiniKpi tono="rosa" icono={<Wallet className="h-4 w-4" />} valor={mxn.format(d.anticipos)} label="Anticipos" />
          {d.porCat.slice(0, 8).map((c, i) => (
            <MiniKpi key={c.id} tono={tonos[(i + 1) % tonos.length]} icono={<IconoCategoria categoria={c.id} className="h-4 w-4" />} valor={mxn.format(c.total)} label={c.id} />
          ))}
        </div>
      </Tarjeta>

      <div className="grid gap-6 xl:grid-cols-3">
        <Tarjeta titulo="Ingresos · últimos 30 días" icono={<TrendingUp className="h-3.5 w-3.5" />} className="xl:col-span-2">
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={d.serie} margin={{ left: -10, right: 8, top: 8 }}>
                <defs>
                  <linearGradient id="gStudio" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ec5a91" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="#ec5a91" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gSpa" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#d9a943" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="#d9a943" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#fbe1ec" vertical={false} />
                <XAxis dataKey="dia" tick={{ fontSize: 11, fill: "#8d6577" }} tickLine={false} axisLine={false} interval={4} />
                <YAxis tick={{ fontSize: 11, fill: "#8d6577" }} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v / 1000}k`} />
                <Tooltip formatter={(v) => mxn.format(Number(v))} />
                {f !== "spa" && <Area type="monotone" dataKey="Studio" stroke="#ec5a91" strokeWidth={2.5} fill="url(#gStudio)" />}
                {f !== "studio" && <Area type="monotone" dataKey="Spa" stroke="#d9a943" strokeWidth={2.5} fill="url(#gSpa)" />}
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Tarjeta>

        <Tarjeta titulo="Lo más pedido" icono={<Crown className="h-3.5 w-3.5" />}>
          <ul className="space-y-3">
            {d.top.map((t, i) => (
              <li key={t.nombre} className="flex items-center gap-3">
                <span className="hex grid h-9 w-10 shrink-0 place-items-center text-sm font-bold" style={{ background: i === 0 ? "var(--oro)" : "#ffe8f0", color: i === 0 ? "#4b2a06" : "#b52a5f" }}>
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold">{t.nombre}</p>
                  <p className="text-xs text-ciruela-suave">
                    {t.n} veces · {mxn.format(t.total)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </Tarjeta>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Tarjeta
          titulo="Agenda de hoy"
          icono={<CalendarClock className="h-3.5 w-3.5" />}
          className="xl:col-span-2"
          extra={<Link href="/dashboard/agenda" className="text-xs font-bold text-rosa-600">Ver agenda →</Link>}
        >
          {d.hoy.length ? (
            <div className="scroll-x">
              <table className="tabla min-w-[560px]">
                <thead>
                  <tr>
                    <th>Hora</th>
                    <th>Clienta</th>
                    <th>Servicio</th>
                    <th>Especialista</th>
                    <th>Sucursal</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {d.hoy.map((c) => (
                    <tr key={c.id}>
                      <td className="font-bold text-rosa-600">{new Date(c.inicio).toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" })}</td>
                      <td className="font-semibold">{c.clienta}</td>
                      <td className="text-ciruela-suave">{c.servicio}</td>
                      <td>{nombreEsp(c.especialista_id)}</td>
                      <td><SucursalPill s={c.sucursal} /></td>
                      <td><EstadoPill estado={c.estado} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="py-8 text-center text-sm text-ciruela-suave">Hoy no hay citas en esta sucursal.</p>
          )}
        </Tarjeta>

        <div className="space-y-6">
          <Tarjeta titulo="Producción del equipo" icono={<Sparkles className="h-3.5 w-3.5" />}>
            <ul className="space-y-3.5">
              {d.equipo.map((e) => (
                <li key={e.id} className="flex items-center gap-3">
                  <AvatarHex nombre={e.nombre} tono={e.tono} size={32} />
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between text-sm">
                      <span className="font-bold">{e.nombre}</span>
                      <span className="font-bold tabular-nums">{mxn.format(e.total)}</span>
                    </div>
                    <Barra valor={e.total / d.maxEq} />
                  </div>
                </li>
              ))}
            </ul>
          </Tarjeta>

          <Tarjeta titulo="Alertas" icono={<AlertTriangle className="h-3.5 w-3.5" />}>
            <ul className="space-y-2 text-sm">
              {bajos.slice(0, 4).map((p) => (
                <li key={p.id} className="flex items-center justify-between rounded-2xl bg-miel-100/70 px-3 py-2">
                  <span className="truncate font-semibold">{p.nombre}</span>
                  <span className="shrink-0 text-xs font-bold text-miel-600">
                    {p.existencias} {p.unidad} · {SUCURSALES.find((s) => s.id === p.sucursal)?.colonia}
                  </span>
                </li>
              ))}
              {bajos.length > 4 && (
                <Link href="/dashboard/inventario" className="block text-xs font-bold text-rosa-600">+{bajos.length - 4} productos más por reponer →</Link>
              )}
              {!bajos.length && <li className="text-ciruela-suave">Inventario en orden</li>}
            </ul>
          </Tarjeta>
        </div>
      </div>

      <div className="flex items-center justify-center gap-2 pb-4 text-xs text-ciruela-suave">
        <Simbolo size={20} /> Datos de demostración guardados en este navegador · listos para conectar la base de datos
      </div>
    </div>
  );
}
