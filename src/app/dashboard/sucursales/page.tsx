"use client";

import { useMemo } from "react";
import { CalendarCheck, Clock, ExternalLink, MapPin, Sparkles, Store, Users, Wallet } from "lucide-react";
import { mxn, SUCURSALES } from "@/lib/catalogo";
import { useStore } from "@/lib/store";
import { Barra, Encabezado } from "@/components/panel/ui";
import { Simbolo } from "@/components/marca";

export default function SucursalesPage() {
  const store = useStore()!;
  const stats = useMemo(() => {
    const inicioMes = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    return SUCURSALES.map((s) => {
      const mes = store.citas.filter((c) => c.sucursal === s.id && new Date(c.inicio) >= inicioMes && new Date(c.inicio) <= new Date());
      const hechas = mes.filter((c) => c.estado === "completada");
      return {
        id: s.id,
        citas: mes.length,
        ingresos: hechas.reduce((a, c) => a + c.precio, 0),
        asistencia: mes.length ? hechas.length / mes.length : 0,
        servicios: store.servicios.filter((x) => x.sucursal === s.id && x.activo).length,
        equipo: store.equipo.filter((e) => e.activo && (e.sucursal === s.id || e.sucursal === "ambas")).length,
        clientas: new Set(mes.map((c) => c.clienta_id)).size,
      };
    });
  }, [store]);
  const max = Math.max(1, ...stats.map((s) => s.ingresos));

  return (
    <div>
      <Encabezado kicker="Negocio" titulo="Sucursales" lead="Dos panales con dirección, horario y catálogo distintos. Comparativo del mes en curso." />
      <div className="grid gap-6 xl:grid-cols-2">
        {SUCURSALES.map((s, i) => {
          const st = stats.find((x) => x.id === s.id)!;
          return (
            <article key={s.id} className="card anim-in relative overflow-hidden">
              <div className={`panal-bg relative overflow-hidden p-7 ${i ? "tono-lila" : "tono-rosa"}`}>
                <div className="absolute -right-6 -top-6 opacity-30"><Simbolo size={170} /></div>
                <p className="kicker relative">{s.colonia}</p>
                <h2 className="relative mt-1 text-2xl font-bold">{s.nombre}</h2>
                <p className="relative mt-1 max-w-sm text-sm text-ciruela-suave">{s.enfoque}</p>
              </div>
              <div className="p-7">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {[
                    [<Wallet key="w" className="h-4 w-4" />, mxn.format(st.ingresos), "Ingresos del mes"],
                    [<CalendarCheck key="c" className="h-4 w-4" />, String(st.citas), "Citas del mes"],
                    [<Users key="u" className="h-4 w-4" />, String(st.clientas), "Clientas atendidas"],
                    [<Sparkles key="s" className="h-4 w-4" />, String(st.servicios), "Servicios activos"],
                    [<Store key="e" className="h-4 w-4" />, String(st.equipo), "Especialistas"],
                    [<CalendarCheck key="a" className="h-4 w-4" />, `${Math.round(st.asistencia * 100)}%`, "Asistencia"],
                  ].map(([ic, v, l]) => (
                    <div key={l as string} className="rounded-3xl border border-rosa-100 p-3">
                      <span className="hex grid h-8 w-9 place-items-center bg-rosa-50 text-rosa-600">{ic}</span>
                      <p className="mt-2 text-lg font-bold tabular-nums">{v}</p>
                      <p className="text-[11px] font-semibold text-ciruela-suave">{l}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-5">
                  <p className="etiqueta">Participación en ingresos</p>
                  <Barra valor={st.ingresos / max} color={i ? "linear-gradient(90deg,#d9c2ff,#a87ef0)" : undefined} />
                </div>
                <div className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
                  <div>
                    <p className="etiqueta flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> Dirección</p>
                    <p className="font-semibold">{s.direccion}</p>
                    {s.referencia && <p className="text-xs text-ciruela-suave">{s.referencia}</p>}
                  </div>
                  <div>
                    <p className="etiqueta flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> Horario</p>
                    {s.horario.map((h) => (
                      <p key={h.dia} className="flex justify-between gap-2">
                        <span className="text-ciruela-suave">{h.dia}</span>
                        <span className={`font-bold ${h.horas === "Cerrado" ? "text-rosa-400" : ""}`}>{h.horas}</span>
                      </p>
                    ))}
                  </div>
                </div>
                <a href={s.agendaUrl} target="_blank" rel="noopener noreferrer" className="btn-blanco mt-6 px-5 py-2.5 text-xs">
                  <ExternalLink className="h-3.5 w-3.5" /> Ver ficha en AgendaPro
                </a>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
