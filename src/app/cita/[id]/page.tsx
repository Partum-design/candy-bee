"use client";

import Link from "next/link";
import { Suspense, useEffect, useRef } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { ArrowLeft, PartyPopper } from "lucide-react";
import { acciones, useStore } from "@/lib/store";
import { datosDeCita, decodificarPase, rutaPase } from "@/lib/pase";
import { PaseCita } from "@/components/cita/PaseCita";
import { AbejaAmigable, Logo, PanalFlotante } from "@/components/marca";

export default function CitaPage() {
  return (
    <Suspense fallback={null}>
      <Pase />
    </Suspense>
  );
}

function Pase() {
  const { id } = useParams<{ id: string }>();
  const params = useSearchParams();
  const store = useStore();
  const cita = store?.citas.find((c) => c.id === id) ?? null;
  const datos = cita ? datosDeCita(cita) : decodificarPase(params.get("d"));
  const pago = params.get("pago");
  const registrado = useRef(false);

  // Regreso desde Stripe / Mercado Pago: registra el anticipo en la cita
  useEffect(() => {
    if (!cita || registrado.current || (pago !== "ok" && pago !== "pendiente")) return;
    registrado.current = true;
    const proveedor = params.get("proveedor") === "mercadopago" ? "mercadopago" : "stripe";
    acciones.registrarPago(cita.id, { proveedor, estado: pago === "ok" ? "pagado" : "pendiente", fecha: new Date().toISOString() });
  }, [cita, pago, params]);

  if (!store) return <main className="min-h-screen" />;

  return (
    <main className="panal-bg relative min-h-screen px-5 pb-16 pt-6">
      <PanalFlotante className="opacity-60" />
      <header className="relative mx-auto flex max-w-md items-center justify-between">
        <Link href="/" className="flex items-center gap-1.5 text-sm font-bold text-ciruela-suave hover:text-rosa-600">
          <ArrowLeft className="h-4 w-4" /> Inicio
        </Link>
        <Logo className="h-14 w-auto" />
        <span className="w-14" />
      </header>

      <div className="relative mt-6">
        {pago === "ok" && (
          <p className="anim-in mx-auto mb-4 flex max-w-md items-center justify-center gap-2 rounded-full bg-menta px-4 py-2 text-sm font-bold text-emerald-700">
            <PartyPopper className="h-4 w-4" /> Anticipo recibido, tu lugar está apartado
          </p>
        )}
        {datos ? (
          <PaseCita
            datos={datos}
            ruta={cita ? rutaPase(cita) : `/cita/${id}?d=${params.get("d") ?? ""}`}
            cita={cita}
            onConfirmar={cita ? () => acciones.confirmarAsistencia(cita.id) : undefined}
            onCancelar={cita ? () => confirm("¿Cancelar tu cita?") && acciones.estadoCita(cita.id, "cancelada") : undefined}
          />
        ) : (
          <div className="card mx-auto max-w-md p-10 text-center">
            <div className="mx-auto w-fit"><AbejaAmigable size={72} /></div>
            <h1 className="mt-4 text-xl font-bold">No encontramos esta cita</h1>
            <p className="mt-2 text-sm text-ciruela-suave">Revisa el enlace de tu confirmación o agenda una nueva.</p>
            <Link href="/reservar" className="btn-rosa mt-6 px-6 py-3 text-sm">Agendar cita</Link>
          </div>
        )}
      </div>
    </main>
  );
}
