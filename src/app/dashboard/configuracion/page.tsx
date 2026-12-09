"use client";

import { useState } from "react";
import { Bell, CreditCard, Database, Gift, Heart, RotateCcw, Save, ScrollText } from "lucide-react";
import { NEGOCIO } from "@/lib/catalogo";
import { acciones, useStore } from "@/lib/store";
import { Campo, Encabezado, Tarjeta } from "@/components/panel/ui";

export default function ConfiguracionPage() {
  const store = useStore()!;
  const [f, setF] = useState(store.config);
  const [guardado, setGuardado] = useState(false);

  return (
    <div>
      <Encabezado
        kicker="Ajustes"
        titulo="Configuración"
        lead="Reglas de reserva, recordatorios, lealtad y datos del negocio."
        extra={
          <button
            onClick={() => {
              acciones.guardarConfig(f);
              setGuardado(true);
              setTimeout(() => setGuardado(false), 1800);
            }}
            className="btn-rosa px-5 py-2.5 text-sm"
          >
            <Save className="h-4 w-4" /> {guardado ? "¡Guardado!" : "Guardar cambios"}
          </button>
        }
      />
      <div className="grid gap-6 xl:grid-cols-2">
        <Tarjeta titulo="Reserva en línea" icono={<CreditCard className="h-3.5 w-3.5" />}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo label="Anticipo por cita (MXN)">
              <input type="number" min={0} className="campo" value={f.anticipo} onChange={(e) => setF({ ...f, anticipo: Number(e.target.value) })} />
            </Campo>
            <Campo label="Recordatorio (horas antes)">
              <input type="number" min={1} className="campo" value={f.recordatorioHoras} onChange={(e) => setF({ ...f, recordatorioHoras: Number(e.target.value) })} />
            </Campo>
            <Campo label="Política de cancelación" className="sm:col-span-2">
              <textarea rows={3} className="campo" value={f.politicaCancelacion} onChange={(e) => setF({ ...f, politicaCancelacion: e.target.value })} />
            </Campo>
          </div>
          <p className="mt-3 text-xs text-ciruela-suave">En AgendaPro se verificó un abono de $100 para Esmalte en Gel; para otros servicios no se comprobó el monto.</p>
        </Tarjeta>

        <Tarjeta titulo="Programa de lealtad" icono={<Gift className="h-3.5 w-3.5" />}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo label="Visitas para recompensa">
              <input type="number" min={1} className="campo" value={f.lealtadVisitas} onChange={(e) => setF({ ...f, lealtadVisitas: Number(e.target.value) })} />
            </Campo>
            <Campo label="Descuento de recompensa (%)">
              <input type="number" min={0} max={100} className="campo" value={f.lealtadDescuento} onChange={(e) => setF({ ...f, lealtadDescuento: Number(e.target.value) })} />
            </Campo>
          </div>
          <div className="mt-4 flex items-center gap-2">
            {Array.from({ length: Math.min(12, f.lealtadVisitas) }, (_, i) => (
              <span key={i} className="hex grid h-8 w-9 place-items-center text-[10px] font-bold" style={{ background: i === f.lealtadVisitas - 1 ? "var(--oro)" : "#ffe8f0", color: "#b52a5f" }}>
                {i === f.lealtadVisitas - 1 ? <Gift className="h-3.5 w-3.5" /> : i + 1}
              </span>
            ))}
          </div>
          <p className="mt-2 text-xs text-ciruela-suave">Cada visita llena una celda del panal; la última es la recompensa.</p>
        </Tarjeta>

        <Tarjeta titulo="Mensajes" icono={<Bell className="h-3.5 w-3.5" />}>
          <Campo label="Mensaje de bienvenida / confirmación">
            <textarea rows={3} className="campo" value={f.mensajeBienvenida} onChange={(e) => setF({ ...f, mensajeBienvenida: e.target.value })} />
          </Campo>
          <div className="mt-4 rounded-2xl bg-[#e7fbe9] p-4 text-sm">{f.mensajeBienvenida}</div>
        </Tarjeta>

        <Tarjeta titulo="Datos del negocio" icono={<Heart className="h-3.5 w-3.5" />}>
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            {[
              ["Nombre", NEGOCIO.nombre],
              ["Eslogan", NEGOCIO.eslogan],
              ["WhatsApp", NEGOCIO.telefono],
              ["Correo", NEGOCIO.correo],
              ["Instagram", NEGOCIO.instagram],
              ["Linktree", NEGOCIO.linktree.replace("https://", "")],
            ].map(([k, v]) => (
              <div key={k} className="rounded-2xl border border-rosa-100 px-3 py-2">
                <dt className="text-[10px] font-bold uppercase tracking-wider text-ciruela-suave">{k}</dt>
                <dd className="font-bold">{v}</dd>
              </div>
            ))}
          </dl>
        </Tarjeta>

        <Tarjeta titulo="Base de datos" icono={<Database className="h-3.5 w-3.5" />}>
          <div className="flex items-start gap-3 rounded-2xl bg-miel-100/60 p-4 text-sm">
            <ScrollText className="mt-0.5 h-5 w-5 shrink-0 text-miel-600" />
            <p>
              <b>Modo diseño.</b> Los datos viven en este navegador. El esquema ya está definido (servicios, citas, clientas, equipo, inventario, gastos y promociones) para conectarlo a la base de datos en la siguiente fase.
            </p>
          </div>
          <button
            onClick={() => {
              if (confirm("¿Restablecer todos los datos de demostración?")) {
                acciones.reiniciar();
                location.reload();
              }
            }}
            className="btn-blanco mt-4 px-5 py-2.5 text-xs"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Restablecer datos de demostración
          </button>
        </Tarjeta>
      </div>
    </div>
  );
}
