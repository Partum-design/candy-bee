"use client";

import { useEffect, useState, type ReactNode } from "react";
import { CalendarDays, Check, Circle, CreditCard, Loader2, MessageCircle, Plug, TrendingUp, Zap } from "lucide-react";
import { INTEGRACIONES, type Integracion } from "@/lib/integraciones";
import { useStore } from "@/lib/store";
import { mxn } from "@/lib/catalogo";
import { Encabezado, Kpi, Tarjeta } from "@/components/panel/ui";
import { AmexMark, GoogleAnalyticsMark, GoogleMark, MastercardMark, MercadoPagoMark, StripeMark, VisaMark } from "@/components/pagos/Marcas";
import { WhatsAppIcon } from "@/components/marca";

type Estado = Record<string, { variables: { nombre: string; definida: boolean }[]; conectada: boolean }>;

const LOGO: Record<Integracion["id"], ReactNode> = {
  stripe: <StripeMark compact className="h-9 w-9" />,
  mercadopago: <MercadoPagoMark compact className="h-9 w-12" />,
  "google-calendar": (
    <span className="grid h-9 w-9 place-items-center rounded-xl bg-white ring-1 ring-rosa-100">
      <GoogleMark className="h-5 w-5" />
    </span>
  ),
  whatsapp: (
    <span className="grid h-9 w-9 place-items-center rounded-xl text-white" style={{ background: "#25D366" }}>
      <WhatsAppIcon className="h-5 w-5" />
    </span>
  ),
  "google-analytics": <GoogleAnalyticsMark className="h-8 w-8" />,
};

const ICONO_GRUPO: Record<Integracion["grupo"], ReactNode> = {
  Cobros: <CreditCard className="h-3.5 w-3.5" />,
  Agenda: <CalendarDays className="h-3.5 w-3.5" />,
  Mensajería: <MessageCircle className="h-3.5 w-3.5" />,
  Marketing: <TrendingUp className="h-3.5 w-3.5" />,
};

export default function IntegracionesPage() {
  const store = useStore();
  const [estado, setEstado] = useState<Estado | null>(null);

  useEffect(() => {
    fetch("/api/integraciones/estado")
      .then((r) => r.json())
      .then(setEstado)
      .catch(() => setEstado({}));
  }, []);

  if (!store) return null;

  const web = store.citas.filter((c) => c.origen === "web");
  const pagadas = web.filter((c) => c.pago?.estado === "pagado" || c.anticipo > 0);
  const conectadas = estado ? Object.values(estado).filter((e) => e.conectada).length : 0;
  const grupos = [...new Set(INTEGRACIONES.map((i) => i.grupo))];

  return (
    <div>
      <Encabezado
        kicker="Conexiones"
        titulo="Integraciones"
        lead="Pagos en línea, calendarios, WhatsApp y analítica. Cada tarjeta dice exactamente qué variable de entorno falta en Vercel para activarla."
      />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Kpi tono="rosa" icono={<Plug className="h-5 w-5" />} valor={estado ? `${conectadas}/${INTEGRACIONES.length}` : "…"} label="Conectadas" />
        <Kpi tono="miel" icono={<Zap className="h-5 w-5" />} valor={String(web.length)} label="Reservas en línea" />
        <Kpi tono="menta" icono={<CreditCard className="h-5 w-5" />} valor={mxn.format(pagadas.reduce((s, c) => s + c.anticipo, 0))} label="Anticipos cobrados" />
        <Kpi tono="lila" icono={<CalendarDays className="h-5 w-5" />} valor={String(store.citas.filter((c) => c.confirmadaPorClienta).length)} label="Confirmadas por QR" />
      </div>

      <div className="space-y-6">
        {grupos.map((g) => (
          <Tarjeta key={g} titulo={g} icono={ICONO_GRUPO[g]}>
            <div className="grid gap-4 md:grid-cols-2">
              {INTEGRACIONES.filter((i) => i.grupo === g).map((i) => {
                const e = estado?.[i.id];
                return (
                  <article key={i.id} className="rounded-3xl border border-rosa-100 bg-white p-5">
                    <div className="flex items-start gap-4">
                      <span className="shrink-0">{LOGO[i.id]}</span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-bold">{i.nombre}</p>
                          {!estado ? (
                            <Loader2 className="h-4 w-4 animate-spin text-rosa-400" />
                          ) : e?.conectada ? (
                            <span className="pill bg-menta text-emerald-700"><Check className="h-3 w-3" /> Conectada</span>
                          ) : (
                            <span className="pill bg-miel-100 text-miel-600">Modo demostración</span>
                          )}
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-ciruela-suave">{i.descripcion}</p>
                      </div>
                    </div>
                    {i.id === "stripe" && (
                      <div className="mt-4 flex items-center gap-3">
                        <VisaMark className="h-3.5 w-auto" />
                        <MastercardMark compact className="h-5 w-auto" />
                        <AmexMark className="h-5 w-5" />
                      </div>
                    )}
                    {i.sinCredenciales && (
                      <p className="mt-4 flex items-center gap-2 rounded-2xl bg-menta/60 px-3 py-2 text-[11px] font-bold text-emerald-800">
                        <Check className="h-3.5 w-3.5" /> {i.sinCredenciales}
                      </p>
                    )}
                    <ul className="mt-4 flex flex-wrap gap-2">
                      {i.variables.map((v) => {
                        const ok = e?.variables.find((x) => x.nombre === v)?.definida;
                        return (
                          <li key={v} className={`pill font-mono ${ok ? "bg-menta text-emerald-700" : "bg-rosa-50 text-ciruela-suave"}`}>
                            {ok ? <Check className="h-3 w-3" /> : <Circle className="h-3 w-3" />} {v}
                          </li>
                        );
                      })}
                    </ul>
                  </article>
                );
              })}
            </div>
          </Tarjeta>
        ))}
      </div>
      <p className="mt-6 text-xs text-ciruela-suave">
        Los valores nunca se muestran ni salen del servidor; solo se informa si cada variable existe. Guía completa en <span className="font-mono">docs/INTEGRACIONES.md</span>.
      </p>
    </div>
  );
}
