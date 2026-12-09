"use client";

import Link from "next/link";
import { CalendarCheck2, Gift, QrCode, ScanLine } from "lucide-react";
import { useStore } from "@/lib/store";
import { tarjetaDe } from "@/lib/lealtad";
import { TarjetaFidelidad } from "@/components/lealtad/TarjetaFidelidad";
import { CodigoQR } from "@/components/ui/CodigoQR";
import { HexIcon } from "@/components/marca";
import { Revelar } from "@/components/ui/Revelar";

/** Sección del sitio: tarjeta de fidelidad + pase con QR. */
export function SeccionLealtad() {
  const store = useStore();
  const ejemplo = store?.clientas.find((c) => c.etiquetas.includes("VIP")) ?? store?.clientas[0];
  const t = store && ejemplo ? tarjetaDe(store, { ...ejemplo, nombre: "Tu nombre aquí" }) : null;
  const N = store?.config.lealtadVisitas ?? 8;
  const desc = store?.config.lealtadDescuento ?? 15;

  return (
    <section id="tarjeta" className="scroll-mt-24 px-5 py-20">
      <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2">
        <Revelar>
          <p className="kicker">Tarjeta CandyBee</p>
          <h2 className="mt-3 text-3xl font-bold leading-tight sm:text-5xl">
            Cada visita llena <span className="script texto-oro text-5xl sm:text-7xl">tu panal</span>
          </h2>
          <p className="mt-5 max-w-lg text-ciruela-suave">
            Tu tarjeta de fidelidad vive en tu teléfono. Al reservar recibes un pase con QR; lo muestras al llegar, se registra tu visita y sumas un sello. Con {N} sellos ganas {desc}% de descuento.
          </p>
          <ol className="mt-8 space-y-4">
            {[
              { i: <CalendarCheck2 className="h-5 w-5" />, t: "Reserva en línea", d: "Paga tu anticipo con tarjeta o Mercado Pago y recibe tu pase." },
              { i: <ScanLine className="h-5 w-5" />, t: "Escanea al llegar", d: "Recepción lee tu QR: tu cita queda registrada al instante." },
              { i: <Gift className="h-5 w-5" />, t: "Gana premios", d: `Completa ${N} sellos y canjea tu ${desc}% de descuento.` },
            ].map((p, k) => (
              <li key={p.t} className="flex gap-4">
                <HexIcon tono={k === 1 ? "solido" : "rosa"} size={50}>{p.i}</HexIcon>
                <span>
                  <span className="block font-bold">{p.t}</span>
                  <span className="block text-sm text-ciruela-suave">{p.d}</span>
                </span>
              </li>
            ))}
          </ol>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/tarjeta" className="btn-rosa px-6 py-3 text-sm"><QrCode className="h-4 w-4" /> Ver mi tarjeta</Link>
            <Link href="/reservar" className="btn-blanco px-6 py-3 text-sm">Reservar y sumar sello</Link>
          </div>
        </Revelar>

        <Revelar retraso={150} className="relative">
          <div className="absolute -inset-6 -z-10 rounded-[3rem] bg-gradient-to-br from-rosa-200/70 via-miel-100/60 to-lila/70 blur-2xl" />
          <div className="mx-auto max-w-md rotate-[-3deg] transition-transform duration-500 hover:rotate-0">
            {t && ejemplo ? (
              <TarjetaFidelidad clienta={{ ...ejemplo, nombre: "Tu nombre aquí" }} t={{ ...t, progreso: Math.min(N - 1, 5), faltan: N - Math.min(N - 1, 5), disponibles: 0 }} />
            ) : (
              <div className="tarjeta-cb h-72" />
            )}
          </div>
          <div className="relative -mt-10 ml-auto mr-4 w-fit rotate-[4deg] rounded-[1.75rem] bg-white p-3 shadow-2xl ring-1 ring-rosa-100 sm:mr-10">
            <CodigoQR valor="https://candybee.mx/tarjeta" size={150} />
            <p className="mt-1 text-center text-[10px] font-bold uppercase tracking-[0.25em] text-ciruela-suave">Tu pase</p>
          </div>
        </Revelar>
      </div>
    </section>
  );
}
