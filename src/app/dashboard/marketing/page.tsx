"use client";

import { useMemo, useState } from "react";
import { AlertCircle, Cake, Copy, Megaphone, MessageCircleHeart, Pencil, Plus, Share2, Target } from "lucide-react";
import { mxn, NEGOCIO } from "@/lib/catalogo";
import { acciones, nuevoId, porSucursal, useStore, type Promocion } from "@/lib/store";
import { Barra, Campo, COLORES_GRAFICA, Encabezado, Kpi, Modal, Tarjeta } from "@/components/panel/ui";
import { FacebookIcon, InstagramIcon, WhatsAppIcon } from "@/components/marca";

const ORIGEN: Record<string, string> = { web: "Sitio web", whatsapp: "WhatsApp", agendapro: "AgendaPro", mostrador: "Mostrador" };

export default function MarketingPage() {
  const store = useStore()!;
  const [editar, setEditar] = useState<Promocion | null>(null);
  const [copiado, setCopiado] = useState<string | null>(null);

  const d = useMemo(() => {
    const citas = porSucursal(store.citas, store.filtroSucursal).filter((c) => new Date(c.inicio) > new Date(Date.now() - 30 * 864e5));
    const origenes = Object.keys(ORIGEN).map((k) => ({ k, n: citas.filter((c) => c.origen === k).length, total: citas.filter((c) => c.origen === k && c.estado === "completada").reduce((s, c) => s + c.precio, 0) }));
    const mes = String(new Date().getMonth() + 1).padStart(2, "0");
    const ultimas = new Map<string, number>();
    store.citas.filter((c) => c.estado === "completada").forEach((c) => ultimas.set(c.clienta_id, Math.max(ultimas.get(c.clienta_id) ?? 0, new Date(c.inicio).getTime())));
    const riesgo = store.clientas.filter((c) => {
      const u = ultimas.get(c.id);
      return u && Date.now() - u > 45 * 864e5;
    });
    const cumple = store.clientas.filter((c) => c.cumple.startsWith(mes));
    return { origenes, total: citas.length, riesgo, cumple };
  }, [store]);

  const plantillas = [
    { id: "regreso", icono: <MessageCircleHeart className="h-4 w-4" />, titulo: "Te extrañamos", publico: `${d.riesgo.length} clientas sin visita en +45 días`, texto: `¡Hola, linda! 💕 Hace tiempo no te vemos por CandyBee. Agenda esta semana y consiéntete: ${NEGOCIO.agenda} 🐝` },
    { id: "cumple", icono: <Cake className="h-4 w-4" />, titulo: "Feliz cumpleaños", publico: `${d.cumple.length} cumpleañeras este mes`, texto: "¡Feliz cumple! 🎂 Celébrate con nuestro Day Spa de Cumpleaños (1 h 30 min) en CandyBee Spa. ¡Ponte linda para ti! 💖" },
    { id: "combo", icono: <Megaphone className="h-4 w-4" />, titulo: "Combo consentida", publico: "Todas las clientas de Studio", texto: "💅 Combo Mani + Pedi + Calcio + Gelish en CandyBee Studio, Roma Sur. Escríbenos para apartar tu lugar ✨" },
  ];

  const copiar = (id: string, t: string) => {
    navigator.clipboard?.writeText(t);
    setCopiado(id);
    setTimeout(() => setCopiado(null), 1600);
  };

  return (
    <div>
      <Encabezado
        kicker="Marketing"
        titulo="Promociones y canales"
        lead="Promos vigentes, de dónde llegan las citas y mensajes listos para WhatsApp por segmento."
        extra={
          <button
            onClick={() => setEditar({ id: "", titulo: "", descripcion: "", canal: "Instagram", inicio: new Date().toISOString().slice(0, 10), fin: new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10), activa: true })}
            className="btn-rosa px-5 py-2.5 text-sm"
          >
            <Plus className="h-4 w-4" /> Nueva promoción
          </button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi tono="rosa" icono={<FacebookIcon className="h-5 w-5" />} valor="1,6 mil" label="Seguidores en Facebook" nota="Revisado el 9 dic 2026 · 0 opiniones" />
        <Kpi tono="lila" icono={<InstagramIcon className="h-5 w-5" />} valor={NEGOCIO.instagram} label="Instagram" />
        <Kpi tono="miel" icono={<Megaphone className="h-5 w-5" />} valor={String(store.promociones.filter((p) => p.activa).length)} label="Promos activas" />
        <Kpi tono="menta" icono={<Target className="h-5 w-5" />} valor={String(d.total)} label="Citas en 30 días" nota="Todas las fuentes" />
      </div>

      <div className="mb-6 grid gap-6 xl:grid-cols-3">
        <Tarjeta titulo="Promociones" icono={<Megaphone className="h-3.5 w-3.5" />} className="xl:col-span-2">
          <div className="grid gap-4 sm:grid-cols-2">
            {store.promociones.map((p, i) => (
              <article key={p.id} className={`relative overflow-hidden rounded-[1.5rem] p-5 ${["tono-rosa", "tono-miel", "tono-lila", "tono-durazno"][i % 4]} ${p.activa ? "" : "opacity-60"}`}>
                <span className="hex absolute -bottom-6 -right-4 h-20 w-24 bg-white/45" />
                <div className="relative flex items-start justify-between gap-2">
                  <span className="pill bg-white/80 text-rosa-700">{p.canal}</span>
                  <button onClick={() => acciones.guardarPromocion({ ...p, activa: !p.activa })} className={`pill ${p.activa ? "bg-emerald-50 text-emerald-700" : "bg-white/70 text-ciruela-suave"}`}>
                    {p.activa ? "● Activa" : "Pausada"}
                  </button>
                </div>
                <p className="relative mt-3 font-bold leading-tight">{p.titulo}</p>
                <p className="relative mt-1 text-xs text-ciruela-suave">{p.descripcion}</p>
                <div className="relative mt-3 flex items-end justify-between">
                  <div>
                    {p.precio !== undefined && <p className="text-xl font-bold text-rosa-700">{mxn.format(p.precio)}</p>}
                    {p.descuento !== undefined && <p className="text-xl font-bold text-rosa-700">-{p.descuento}%</p>}
                    <p className="text-[11px] text-ciruela-suave">
                      {new Date(`${p.inicio}T12:00`).toLocaleDateString("es-MX", { day: "numeric", month: "short" })} – {new Date(`${p.fin}T12:00`).toLocaleDateString("es-MX", { day: "numeric", month: "short" })}
                    </p>
                  </div>
                  <button onClick={() => setEditar(p)} className="grid h-8 w-8 place-items-center rounded-full bg-white/80 text-rosa-600" aria-label="Editar"><Pencil className="h-3.5 w-3.5" /></button>
                </div>
              </article>
            ))}
          </div>
        </Tarjeta>

        <Tarjeta titulo="Origen de las citas" icono={<Share2 className="h-3.5 w-3.5" />}>
          <ul className="space-y-4">
            {d.origenes.map((o, i) => (
              <li key={o.k}>
                <div className="mb-1 flex justify-between text-sm">
                  <span className="font-bold">{ORIGEN[o.k]}</span>
                  <span className="text-ciruela-suave">{o.n} citas · {mxn.format(o.total)}</span>
                </div>
                <Barra valor={o.n / Math.max(1, d.total)} color={COLORES_GRAFICA[i]} />
              </li>
            ))}
          </ul>
          <p className="mt-5 rounded-2xl bg-rosa-50 p-3 text-xs text-ciruela-suave">
            Al conectar la base de datos, el origen se registra automáticamente (sitio, WhatsApp, AgendaPro o mostrador) para medir qué canal llena la agenda.
          </p>
        </Tarjeta>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Tarjeta titulo="Mensajes listos para WhatsApp" icono={<WhatsAppIcon className="h-3.5 w-3.5" />} className="xl:col-span-2">
          <div className="grid gap-4 md:grid-cols-3">
            {plantillas.map((p) => (
              <div key={p.id} className="flex flex-col rounded-[1.5rem] border border-rosa-100 p-4">
                <p className="flex items-center gap-2 font-bold"><span className="hex grid h-8 w-9 place-items-center bg-rosa-100 text-rosa-600">{p.icono}</span>{p.titulo}</p>
                <p className="mt-1 text-[11px] font-bold text-rosa-500">{p.publico}</p>
                <p className="mt-3 flex-1 rounded-2xl bg-[#e7fbe9] p-3 text-xs leading-relaxed">{p.texto}</p>
                <button onClick={() => copiar(p.id, p.texto)} className="btn-blanco mt-3 py-2 text-xs">
                  <Copy className="h-3.5 w-3.5" /> {copiado === p.id ? "¡Copiado!" : "Copiar mensaje"}
                </button>
              </div>
            ))}
          </div>
        </Tarjeta>

        <Tarjeta titulo="Datos por confirmar" icono={<AlertCircle className="h-3.5 w-3.5" />}>
          <p className="mb-3 text-xs text-ciruela-suave">Discrepancias encontradas en las fuentes del negocio; conviene confirmarlas antes de usarlas en publicidad.</p>
          <ul className="space-y-2.5 text-xs">
            {[
              ["WhatsApp", "AgendaPro: 56 4109 9654 · Facebook: 56 6628 5462 · Portada: 55 7845 3844"],
              ["Valoración láser", "La tarjeta dice Gratis; la descripción, $300 reembolsables"],
              ["Combo de Facebook", "Publicado a $730 (23 oct) y a $830 (16 oct)"],
              ["Política de cancelación", "No existe en el sitio ni en el flujo de reserva"],
            ].map(([t, v]) => (
              <li key={t} className="rounded-2xl bg-miel-100/60 p-3">
                <p className="font-bold">{t}</p>
                <p className="mt-0.5 text-ciruela-suave">{v}</p>
              </li>
            ))}
          </ul>
        </Tarjeta>
      </div>

      {editar && <EditarPromo key={editar.id || "nueva"} p={editar} onCerrar={() => setEditar(null)} />}
    </div>
  );
}

function EditarPromo({ p, onCerrar }: { p: Promocion; onCerrar: () => void }) {
  const [f, setF] = useState(p);
  return (
    <Modal abierto titulo={f.id ? "Editar promoción" : "Nueva promoción"} onCerrar={onCerrar}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo label="Título" className="sm:col-span-2"><input className="campo" value={f.titulo} onChange={(e) => setF({ ...f, titulo: e.target.value })} /></Campo>
        <Campo label="Descripción" className="sm:col-span-2"><textarea rows={3} className="campo" value={f.descripcion} onChange={(e) => setF({ ...f, descripcion: e.target.value })} /></Campo>
        <Campo label="Precio (opcional)"><input type="number" className="campo" value={f.precio ?? ""} onChange={(e) => setF({ ...f, precio: e.target.value ? Number(e.target.value) : undefined })} /></Campo>
        <Campo label="Descuento % (opcional)"><input type="number" className="campo" value={f.descuento ?? ""} onChange={(e) => setF({ ...f, descuento: e.target.value ? Number(e.target.value) : undefined })} /></Campo>
        <Campo label="Canal">
          <select className="campo" value={f.canal} onChange={(e) => setF({ ...f, canal: e.target.value as Promocion["canal"] })}>
            {["Facebook", "Instagram", "WhatsApp", "Sitio web"].map((c) => <option key={c}>{c}</option>)}
          </select>
        </Campo>
        <div />
        <Campo label="Inicio"><input type="date" className="campo" value={f.inicio} onChange={(e) => setF({ ...f, inicio: e.target.value })} /></Campo>
        <Campo label="Fin"><input type="date" className="campo" value={f.fin} onChange={(e) => setF({ ...f, fin: e.target.value })} /></Campo>
      </div>
      <button
        disabled={!f.titulo.trim()}
        onClick={() => {
          acciones.guardarPromocion(f.id ? f : { ...f, id: nuevoId("pr") });
          onCerrar();
        }}
        className="btn-rosa mt-6 w-full py-3 text-sm"
      >
        Guardar promoción
      </button>
    </Modal>
  );
}
