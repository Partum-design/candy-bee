"use client";

import { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Banknote, CreditCard, Landmark, PiggyBank, Plus, Receipt, TrendingDown, Wallet } from "lucide-react";
import { mxn, type SucursalId } from "@/lib/catalogo";
import { acciones, porSucursal, useStore, type Gasto } from "@/lib/store";
import { Campo, COLORES_GRAFICA, Encabezado, Kpi, Modal, SucursalPill, Tarjeta } from "@/components/panel/ui";

type Periodo = "mes" | "anterior" | "trimestre";

export default function CajaPage() {
  const store = useStore()!;
  const [periodo, setPeriodo] = useState<Periodo>("mes");
  const [nuevo, setNuevo] = useState(false);

  const d = useMemo(() => {
    const hoy = new Date();
    const [ini, fin] =
      periodo === "mes"
        ? [new Date(hoy.getFullYear(), hoy.getMonth(), 1), new Date(hoy.getFullYear(), hoy.getMonth() + 1, 1)]
        : periodo === "anterior"
          ? [new Date(hoy.getFullYear(), hoy.getMonth() - 1, 1), new Date(hoy.getFullYear(), hoy.getMonth(), 1)]
          : [new Date(hoy.getFullYear(), hoy.getMonth() - 2, 1), new Date(hoy.getFullYear(), hoy.getMonth() + 1, 1)];
    const en = (iso: string) => new Date(iso) >= ini && new Date(iso) < fin;
    const cobradas = porSucursal(store.citas, store.filtroSucursal).filter((c) => c.estado === "completada" && en(c.inicio));
    const gastos = porSucursal(store.gastos, store.filtroSucursal).filter((g) => en(g.fecha));
    const ingresos = cobradas.reduce((s, c) => s + c.precio, 0);
    const egresos = gastos.reduce((s, g) => s + g.monto, 0);
    const comisiones = cobradas.reduce((s, c) => s + (c.precio * (store.equipo.find((e) => e.id === c.especialista_id)?.comision ?? 0)) / 100, 0);
    const metodos = (["tarjeta", "efectivo", "transferencia"] as const).map((m) => ({
      name: m[0].toUpperCase() + m.slice(1),
      value: cobradas.filter((c) => c.metodo === m).reduce((s, c) => s + c.precio, 0),
    }));
    const meses = Array.from({ length: 3 }, (_, i) => {
      const a = new Date(hoy.getFullYear(), hoy.getMonth() - 2 + i, 1);
      const b = new Date(hoy.getFullYear(), hoy.getMonth() - 1 + i, 1);
      const r = (iso: string) => new Date(iso) >= a && new Date(iso) < b;
      return {
        mes: a.toLocaleDateString("es-MX", { month: "short" }),
        Ingresos: porSucursal(store.citas, store.filtroSucursal).filter((c) => c.estado === "completada" && r(c.inicio)).reduce((s, c) => s + c.precio, 0),
        Gastos: porSucursal(store.gastos, store.filtroSucursal).filter((g) => r(g.fecha)).reduce((s, g) => s + g.monto, 0),
      };
    });
    const porCat = Object.entries(gastos.reduce<Record<string, number>>((m, g) => ((m[g.categoria] = (m[g.categoria] ?? 0) + g.monto), m), {})).sort((a, b) => b[1] - a[1]);
    return { ingresos, egresos, comisiones, utilidad: ingresos - egresos - comisiones, metodos, meses, gastos: gastos.sort((a, b) => b.fecha.localeCompare(a.fecha)), porCat, n: cobradas.length };
  }, [store, periodo]);

  return (
    <div>
      <Encabezado
        kicker="Finanzas"
        titulo="Caja y finanzas"
        lead="Corte del periodo con ingresos por método de pago, comisiones, gastos y utilidad."
        extra={
          <>
            <div className="inline-flex rounded-full bg-white p-1 ring-1 ring-rosa-100">
              {([
                ["mes", "Este mes"],
                ["anterior", "Mes anterior"],
                ["trimestre", "3 meses"],
              ] as [Periodo, string][]).map(([k, l]) => (
                <button key={k} onClick={() => setPeriodo(k)} className={`chip border-0 ${periodo === k ? "is-on" : ""}`}>{l}</button>
              ))}
            </div>
            <button onClick={() => setNuevo(true)} className="btn-rosa px-5 py-2.5 text-sm">
              <Plus className="h-4 w-4" /> Registrar gasto
            </button>
          </>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi tono="rosa" icono={<Wallet className="h-5 w-5" />} valor={mxn.format(d.ingresos)} label="Ingresos" nota={`${d.n} servicios cobrados`} />
        <Kpi tono="durazno" icono={<TrendingDown className="h-5 w-5" />} valor={mxn.format(d.egresos)} label="Gastos" />
        <Kpi tono="lila" icono={<Receipt className="h-5 w-5" />} valor={mxn.format(d.comisiones)} label="Comisiones" />
        <Kpi tono="menta" icono={<PiggyBank className="h-5 w-5" />} valor={mxn.format(d.utilidad)} label="Utilidad estimada" nota={d.ingresos ? `Margen ${Math.round((d.utilidad / d.ingresos) * 100)}%` : ""} />
      </div>

      <div className="mb-6 grid gap-6 xl:grid-cols-3">
        <Tarjeta titulo="Ingresos vs. gastos" icono={<Landmark className="h-3.5 w-3.5" />} className="xl:col-span-2">
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={d.meses} margin={{ left: -6, right: 8 }}>
                <CartesianGrid stroke="#fbe1ec" vertical={false} />
                <XAxis dataKey="mes" tick={{ fontSize: 12, fill: "#8d6577" }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#8d6577" }} tickLine={false} axisLine={false} tickFormatter={(v) => `$${Math.round(v / 1000)}k`} />
                <Tooltip formatter={(v) => mxn.format(Number(v))} cursor={{ fill: "#fff0f5" }} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="Ingresos" fill="#ec5a91" radius={[12, 12, 4, 4]} />
                <Bar dataKey="Gastos" fill="#d9a943" radius={[12, 12, 4, 4]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Tarjeta>

        <Tarjeta titulo="Métodos de pago" icono={<CreditCard className="h-3.5 w-3.5" />}>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={d.metodos} dataKey="value" nameKey="name" innerRadius={50} outerRadius={78} paddingAngle={4} stroke="none">
                  {d.metodos.map((_, i) => <Cell key={i} fill={COLORES_GRAFICA[i]} />)}
                </Pie>
                <Tooltip formatter={(v) => mxn.format(Number(v))} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="mt-2 space-y-2 text-sm">
            {d.metodos.map((m, i) => (
              <li key={m.name} className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <span className="hex h-3 w-3.5" style={{ background: COLORES_GRAFICA[i] }} />
                  {m.name === "Tarjeta" ? <CreditCard className="h-4 w-4 text-ciruela-suave" /> : m.name === "Efectivo" ? <Banknote className="h-4 w-4 text-ciruela-suave" /> : <Landmark className="h-4 w-4 text-ciruela-suave" />}
                  {m.name}
                </span>
                <span className="font-bold tabular-nums">{mxn.format(m.value)}</span>
              </li>
            ))}
          </ul>
        </Tarjeta>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Tarjeta titulo="Gastos del periodo" icono={<Receipt className="h-3.5 w-3.5" />} className="xl:col-span-2">
          <div className="scroll-x">
            <table className="tabla min-w-[560px]">
              <thead>
                <tr><th>Fecha</th><th>Concepto</th><th>Categoría</th><th>Sucursal</th><th className="text-right">Monto</th></tr>
              </thead>
              <tbody>
                {d.gastos.map((g) => (
                  <tr key={g.id}>
                    <td className="text-ciruela-suave">{new Date(g.fecha).toLocaleDateString("es-MX", { day: "numeric", month: "short" })}</td>
                    <td className="font-semibold">{g.concepto}</td>
                    <td><span className="pill bg-rosa-50 text-rosa-700">{g.categoria}</span></td>
                    <td><SucursalPill s={g.sucursal} /></td>
                    <td className="text-right font-bold tabular-nums">{mxn.format(g.monto)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!d.gastos.length && <p className="py-6 text-center text-sm text-ciruela-suave">Sin gastos registrados en el periodo.</p>}
          </div>
        </Tarjeta>
        <Tarjeta titulo="Gasto por rubro" icono={<TrendingDown className="h-3.5 w-3.5" />}>
          <ul className="space-y-3">
            {d.porCat.map(([c, m], i) => (
              <li key={c}>
                <div className="mb-1 flex justify-between text-sm"><span className="font-bold">{c}</span><span className="tabular-nums">{mxn.format(m)}</span></div>
                <div className="h-2.5 overflow-hidden rounded-full bg-rosa-100">
                  <div className="h-full rounded-full" style={{ width: `${(m / Math.max(1, d.egresos)) * 100}%`, background: COLORES_GRAFICA[i % COLORES_GRAFICA.length] }} />
                </div>
              </li>
            ))}
          </ul>
        </Tarjeta>
      </div>

      {nuevo && <NuevoGasto onCerrar={() => setNuevo(false)} />}
    </div>
  );
}

function NuevoGasto({ onCerrar }: { onCerrar: () => void }) {
  const [f, setF] = useState<Omit<Gasto, "id">>({ concepto: "", categoria: "Insumos", sucursal: "studio", monto: 0, fecha: new Date().toISOString() });
  return (
    <Modal abierto titulo="Registrar gasto" onCerrar={onCerrar}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo label="Concepto" className="sm:col-span-2"><input className="campo" value={f.concepto} onChange={(e) => setF({ ...f, concepto: e.target.value })} /></Campo>
        <Campo label="Categoría">
          <select className="campo" value={f.categoria} onChange={(e) => setF({ ...f, categoria: e.target.value as Gasto["categoria"] })}>
            {["Renta", "Insumos", "Nómina", "Servicios", "Marketing", "Otros"].map((c) => <option key={c}>{c}</option>)}
          </select>
        </Campo>
        <Campo label="Sucursal">
          <select className="campo" value={f.sucursal} onChange={(e) => setF({ ...f, sucursal: e.target.value as SucursalId })}>
            <option value="studio">Studio · Roma Sur</option>
            <option value="spa">Spa · Hipódromo</option>
          </select>
        </Campo>
        <Campo label="Monto (MXN)"><input type="number" min={0} className="campo" value={f.monto || ""} onChange={(e) => setF({ ...f, monto: Number(e.target.value) })} /></Campo>
        <Campo label="Fecha"><input type="date" className="campo" value={f.fecha.slice(0, 10)} onChange={(e) => setF({ ...f, fecha: new Date(`${e.target.value}T12:00:00`).toISOString() })} /></Campo>
      </div>
      <button
        disabled={!f.concepto.trim() || f.monto <= 0}
        onClick={() => {
          acciones.nuevoGasto(f);
          onCerrar();
        }}
        className="btn-rosa mt-6 w-full py-3 text-sm"
      >
        Guardar gasto
      </button>
    </Modal>
  );
}
