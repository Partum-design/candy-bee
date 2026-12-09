"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, CalendarHeart, ChevronRight, Gift, History, LogOut, Phone, QrCode, Search, Smartphone, Sparkles } from "lucide-react";
import { mxn } from "@/lib/catalogo";
import { buscarSocia, tarjetaDe } from "@/lib/lealtad";
import { rutaPase } from "@/lib/pase";
import { useStore } from "@/lib/store";
import { CodigoQR } from "@/components/ui/CodigoQR";
import { TarjetaFidelidad } from "@/components/lealtad/TarjetaFidelidad";
import { AbejaAmigable, HexIcon, IconoCategoria, Logo, PanalFlotante } from "@/components/marca";

const RECUERDA = "cb-socia";

export default function TarjetaPage() {
  return (
    <Suspense fallback={null}>
      <Tarjeta />
    </Suspense>
  );
}

function Tarjeta() {
  const store = useStore();
  const params = useSearchParams();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [error, setError] = useState("");
  const [recordada, setRecordada] = useState<string | null>(null);
  const [origen, setOrigen] = useState("");

  useEffect(() => {
    setOrigen(window.location.origin);
    try {
      setRecordada(localStorage.getItem(RECUERDA));
    } catch {
      /* sin almacenamiento */
    }
  }, []);

  if (!store) return <main className="min-h-screen" />;

  const id = params.get("c") ?? recordada;
  const clienta = id ? store.clientas.find((c) => c.id === id) ?? null : null;

  const buscar = (e: React.FormEvent) => {
    e.preventDefault();
    const s = buscarSocia(store, q);
    if (!s) return setError("No encontramos una tarjeta con ese teléfono o código. Se crea sola con tu primera reserva.");
    setError("");
    try {
      localStorage.setItem(RECUERDA, s.id);
    } catch {
      /* sin almacenamiento */
    }
    router.replace(`/tarjeta?c=${s.id}`);
  };

  const salir = () => {
    try {
      localStorage.removeItem(RECUERDA);
    } catch {
      /* sin almacenamiento */
    }
    setRecordada(null);
    router.replace("/tarjeta");
  };

  return (
    <main className="panal-bg relative min-h-screen px-5 pb-20 pt-6">
      <PanalFlotante className="opacity-50" />
      <header className="relative mx-auto flex max-w-5xl items-center justify-between">
        <Link href="/" className="flex items-center gap-1.5 text-sm font-bold text-ciruela-suave hover:text-rosa-600">
          <ArrowLeft className="h-4 w-4" /> Inicio
        </Link>
        <Logo className="h-14 w-auto sm:h-16" />
        {clienta ? (
          <button onClick={salir} className="flex items-center gap-1.5 text-sm font-bold text-ciruela-suave hover:text-rosa-600">
            <LogOut className="h-4 w-4" /> Salir
          </button>
        ) : (
          <span className="w-14" />
        )}
      </header>

      {!clienta ? (
        <section className="relative mx-auto mt-10 grid max-w-5xl items-center gap-10 lg:grid-cols-2">
          <div className="anim-in">
            <p className="kicker">Programa de fidelidad</p>
            <h1 className="mt-3 text-4xl font-bold leading-tight sm:text-5xl">
              Tu tarjeta <span className="script texto-oro text-6xl sm:text-7xl">CandyBee</span>
            </h1>
            <p className="mt-4 max-w-md text-ciruela-suave">
              Cada visita suma un sello en tu panal. Al completar {store.config.lealtadVisitas} sellos ganas {store.config.lealtadDescuento}% de descuento en tu siguiente servicio.
            </p>
            <ul className="mt-6 space-y-3 text-sm">
              {[
                { i: <QrCode className="h-4 w-4" />, t: "Muestra tu QR en recepción y se registra tu visita" },
                { i: <Gift className="h-4 w-4" />, t: store.config.lealtadSelloBienvenida ? "Tu primer sello es de regalo" : "Premios al completar tu panal" },
                { i: <Smartphone className="h-4 w-4" />, t: "Sin plástico: vive en tu teléfono" },
              ].map((b) => (
                <li key={b.t} className="flex items-center gap-3">
                  <HexIcon size={34}>{b.i}</HexIcon> {b.t}
                </li>
              ))}
            </ul>
          </div>
          <form onSubmit={buscar} className="card anim-in d2 p-7 sm:p-9">
            <div className="mx-auto w-fit"><AbejaAmigable size={84} animada /></div>
            <h2 className="mt-4 text-center text-xl font-bold">Consulta tus sellos</h2>
            <p className="mt-1 text-center text-sm text-ciruela-suave">Con el teléfono que usaste al reservar o tu código CB.</p>
            <label className="mt-6 block">
              <span className="etiqueta">Teléfono o código</span>
              <span className="relative block">
                <Phone className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-rosa-400" />
                <input value={q} onChange={(e) => setQ(e.target.value)} className="campo pl-10" placeholder="55 1234 5678 o CB-123-456" inputMode="text" autoComplete="tel" />
              </span>
            </label>
            {error && <p className="mt-3 text-xs font-semibold text-rosa-700">{error}</p>}
            <button className="btn-rosa mt-5 w-full py-3 text-sm">
              <Search className="h-4 w-4" /> Ver mi tarjeta
            </button>
            <p className="mt-4 text-center text-xs text-ciruela-suave">
              ¿Aún no tienes? <Link href="/reservar" className="font-bold text-rosa-600">Agenda tu primera cita</Link>
            </p>
            <p className="mt-4 rounded-2xl bg-rosa-50 p-3 text-[11px] text-ciruela-suave">
              Demo: prueba con el código de cualquier clienta del panel, por ejemplo {store.clientas[0] && <button type="button" className="font-bold text-rosa-600" onClick={() => setQ(store.clientas[0].telefono)}>{store.clientas[0].telefono}</button>}.
            </p>
          </form>
        </section>
      ) : (
        <Vista clientaId={clienta.id} origen={origen} />
      )}
    </main>
  );
}

function Vista({ clientaId, origen }: { clientaId: string; origen: string }) {
  const store = useStore()!;
  const clienta = store.clientas.find((c) => c.id === clientaId)!;
  const t = tarjetaDe(store, clienta);
  const nombre = clienta.nombre.split(" ")[0];

  return (
    <section className="relative mx-auto mt-8 grid max-w-5xl gap-6 lg:grid-cols-[1.1fr_1fr]">
      <div className="space-y-6">
        <h1 className="anim-in text-3xl font-bold">
          Hola, <span className="script texto-oro text-5xl">{nombre}</span>
        </h1>
        <div className="anim-in d1">
          <TarjetaFidelidad clienta={clienta} t={t} />
        </div>
        <div className="grid grid-cols-3 gap-3">
          {[
            ["Visitas", String(t.completadas.length)],
            ["Sellos", String(t.sellos)],
            ["Premios", String(t.disponibles)],
          ].map(([k, v]) => (
            <div key={k} className="card px-3 py-4 text-center">
              <p className="text-2xl font-bold text-rosa-600">{v}</p>
              <p className="text-[11px] font-bold uppercase tracking-wider text-ciruela-suave">{k}</p>
            </div>
          ))}
        </div>
        {t.siguiente && (
          <div className="card p-5">
            <p className="flex items-center justify-between text-sm font-bold">
              <span>Siguiente nivel: {t.siguiente.nombre}</span>
              <span className="text-rosa-600">{t.completadas.length}/{t.siguiente.desde}</span>
            </p>
            <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-rosa-100">
              <div className="h-full rounded-full" style={{ width: `${Math.min(100, (t.completadas.length / t.siguiente.desde) * 100)}%`, background: "var(--oro)" }} />
            </div>
          </div>
        )}
      </div>

      <div className="space-y-6">
        <div className="card anim-in d2 flex flex-col items-center p-6 text-center">
          <p className="kicker">Tu código de socia</p>
          {origen ? <CodigoQR valor={`${origen}/tarjeta?c=${clienta.id}`} size={200} className="mt-4 ring-1 ring-rosa-100" /> : <div className="mt-4 h-[200px] w-[200px] rounded-3xl bg-rosa-50" />}
          <p className="mt-3 font-mono text-sm font-bold tracking-widest">{t.codigo}</p>
          <p className="mt-1 text-xs text-ciruela-suave">Muéstralo en recepción para sumar sellos o canjear premios.</p>
          <p className="mt-4 flex items-center gap-2 rounded-2xl bg-rosa-50 px-4 py-2.5 text-left text-[11px] text-ciruela-suave">
            <Smartphone className="h-4 w-4 shrink-0 text-rosa-500" /> Guárdala: en el menú del navegador elige «Agregar a pantalla de inicio».
          </p>
        </div>

        {t.proxima && (
          <Link href={rutaPase(t.proxima)} className="card card-hover flex items-center gap-4 p-5">
            <HexIcon tono="solido" size={44}><CalendarHeart className="h-5 w-5" /></HexIcon>
            <span className="min-w-0 flex-1">
              <span className="block text-xs font-bold uppercase tracking-wider text-ciruela-suave">Próxima cita</span>
              <span className="block truncate font-bold">{t.proxima.servicio}</span>
              <span className="block text-xs text-ciruela-suave">
                {new Date(t.proxima.inicio).toLocaleString("es-MX", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}
              </span>
            </span>
            <ChevronRight className="h-5 w-5 text-rosa-400" />
          </Link>
        )}

        <div className="card p-5">
          <p className="flex items-center gap-2 font-bold"><History className="h-4 w-4 text-rosa-500" /> Tus visitas</p>
          <ul className="mt-3 divide-y divide-rosa-100">
            {t.completadas.slice(0, 6).map((c) => (
              <li key={c.id} className="flex items-center gap-3 py-2.5 text-sm">
                <span className="hex grid h-8 w-9 shrink-0 place-items-center bg-rosa-50 text-rosa-600"><IconoCategoria categoria={c.categoria} /></span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{c.servicio}</span>
                  <span className="block text-xs text-ciruela-suave">{new Date(c.inicio).toLocaleDateString("es-MX", { day: "numeric", month: "short", year: "numeric" })}</span>
                </span>
                <span className="text-xs font-bold text-miel-500">+1 sello</span>
              </li>
            ))}
            {!t.completadas.length && <li className="py-3 text-sm text-ciruela-suave">Aún no hay visitas. Tu primer sello llega con tu primera cita.</li>}
          </ul>
          {t.gastado > 0 && <p className="mt-2 text-right text-xs text-ciruela-suave">Te has consentido con {mxn.format(t.gastado)}</p>}
        </div>

        <Link href="/reservar" className="btn-rosa w-full py-3.5 text-sm">
          <Sparkles className="h-4 w-4" /> Agendar y sumar un sello
        </Link>
      </div>
    </section>
  );
}
