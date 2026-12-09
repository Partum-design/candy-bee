"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import jsQR from "jsqr";
import { Camera, CameraOff, CheckCircle2, Gift, Keyboard, RotateCcw, ScanLine, Star, UserRound } from "lucide-react";
import { SUCURSALES, mxn } from "@/lib/catalogo";
import { buscarSocia, tarjetaDe } from "@/lib/lealtad";
import { folio } from "@/lib/pase";
import { acciones, useStore, type Cita, type Clienta } from "@/lib/store";
import { Encabezado, EstadoPill, Tarjeta } from "@/components/panel/ui";
import { TarjetaFidelidad } from "@/components/lealtad/TarjetaFidelidad";
import { AbejaAmigable, HexIcon, IconoCategoria } from "@/components/marca";

type Lectura = { tipo: "cita"; id: string } | { tipo: "socia"; id: string } | { tipo: "desconocido"; texto: string };

/** Interpreta el contenido de un QR de CandyBee (pase de cita o tarjeta). */
function interpretar(texto: string, buscar: (q: string) => Clienta | null): Lectura {
  try {
    const u = new URL(texto, "https://candybee.local");
    const m = u.pathname.match(/^\/cita\/([^/]+)/);
    if (m) return { tipo: "cita", id: decodeURIComponent(m[1]) };
    if (u.pathname.startsWith("/tarjeta") && u.searchParams.get("c")) return { tipo: "socia", id: u.searchParams.get("c")! };
  } catch {
    /* no es URL */
  }
  const socia = buscar(texto);
  if (socia) return { tipo: "socia", id: socia.id };
  return { tipo: "desconocido", texto };
}

export default function EscanerPage() {
  const store = useStore();
  const video = useRef<HTMLVideoElement>(null);
  const lienzo = useRef<HTMLCanvasElement>(null);
  const flujo = useRef<MediaStream | null>(null);
  const [camara, setCamara] = useState<"apagada" | "encendida" | "error">("apagada");
  const [lectura, setLectura] = useState<Lectura | null>(null);
  const [manual, setManual] = useState("");
  const [aviso, setAviso] = useState("");

  const detener = useCallback(() => {
    flujo.current?.getTracks().forEach((t) => t.stop());
    flujo.current = null;
    setCamara((c) => (c === "encendida" ? "apagada" : c));
  }, []);

  const leer = useCallback(
    (texto: string) => {
      if (!store) return;
      setLectura(interpretar(texto, (q) => buscarSocia(store, q)));
      setAviso("");
      navigator.vibrate?.(80);
      detener();
    },
    [store, detener],
  );

  const encender = async () => {
    setLectura(null);
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
      flujo.current = s;
      if (video.current) {
        video.current.srcObject = s;
        await video.current.play();
      }
      setCamara("encendida");
    } catch {
      setCamara("error");
    }
  };

  // Bucle de lectura: BarcodeDetector nativo si existe, si no jsQR
  useEffect(() => {
    if (camara !== "encendida") return;
    let vivo = true;
    type Detector = { detect: (v: HTMLVideoElement) => Promise<{ rawValue: string }[]> };
    const Nativo = (window as unknown as { BarcodeDetector?: new (o: { formats: string[] }) => Detector }).BarcodeDetector;
    const detector = Nativo ? new Nativo({ formats: ["qr_code"] }) : null;
    const ciclo = async () => {
      if (!vivo || !video.current || !lienzo.current) return;
      const v = video.current;
      if (v.readyState >= 2) {
        if (detector) {
          const r = await detector.detect(v).catch(() => []);
          if (r[0]?.rawValue) return leer(r[0].rawValue);
        } else {
          const c = lienzo.current;
          const w = (c.width = Math.min(640, v.videoWidth));
          const h = (c.height = Math.round((v.videoHeight / v.videoWidth) * w));
          const ctx = c.getContext("2d", { willReadFrequently: true })!;
          ctx.drawImage(v, 0, 0, w, h);
          const r = jsQR(ctx.getImageData(0, 0, w, h).data, w, h, { inversionAttempts: "dontInvert" });
          if (r?.data) return leer(r.data);
        }
      }
      requestAnimationFrame(ciclo);
    };
    requestAnimationFrame(ciclo);
    return () => {
      vivo = false;
    };
  }, [camara, leer]);

  useEffect(() => detener, [detener]);

  if (!store) return null;

  const cita = lectura?.tipo === "cita" ? store.citas.find((c) => c.id === lectura.id) ?? null : null;
  const socia = lectura?.tipo === "socia" ? store.clientas.find((c) => c.id === lectura.id) ?? null : cita ? store.clientas.find((c) => c.id === cita.clienta_id) ?? null : null;
  const hoy = new Date().toDateString();
  const llegadasHoy = store.citas.filter((c) => c.checkin && new Date(c.checkin).toDateString() === hoy).sort((a, b) => b.checkin!.localeCompare(a.checkin!));

  return (
    <div>
      <Encabezado kicker="Recepción" titulo="Escanear QR" lead="Lee el pase de cita para registrar la llegada y sumar el sello, o la tarjeta de la clienta para canjear premios." />

      <div className="grid gap-6 lg:grid-cols-[420px_1fr]">
        <div className="space-y-4">
          <div className="visor">
            <video ref={video} className={`h-full w-full object-cover ${camara === "encendida" ? "" : "hidden"}`} playsInline muted />
            <canvas ref={lienzo} className="hidden" />
            {camara === "encendida" ? (
              <>
                <div className="visor-marco" />
                <div className="visor-linea" />
              </>
            ) : (
              <div className="absolute inset-0 grid place-items-center p-8 text-center text-white">
                <div>
                  <div className="mx-auto w-fit opacity-90"><AbejaAmigable size={96} animada /></div>
                  <p className="mt-4 font-bold">{camara === "error" ? "No pudimos abrir la cámara" : "Listo para escanear"}</p>
                  <p className="mt-1 text-xs text-white/60">{camara === "error" ? "Revisa el permiso de cámara del navegador o escribe el código abajo." : "Apunta al QR del pase o de la tarjeta de la clienta."}</p>
                </div>
              </div>
            )}
          </div>
          <div className="flex gap-2">
            {camara === "encendida" ? (
              <button onClick={detener} className="btn-blanco flex-1 py-3 text-sm"><CameraOff className="h-4 w-4" /> Detener</button>
            ) : (
              <button onClick={encender} className="btn-rosa flex-1 py-3 text-sm"><Camera className="h-4 w-4" /> Encender cámara</button>
            )}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!manual.trim()) return;
              const porFolio = store.citas.find((c) => folio(c.id) === `#${manual.replace(/^#/, "").toUpperCase()}`);
              if (porFolio) return leer(`/cita/${porFolio.id}`);
              const r = interpretar(manual, (q) => buscarSocia(store, q));
              if (r.tipo === "desconocido") setAviso("No encontramos ese folio, código o teléfono.");
              else leer(manual);
            }}
            className="card p-4"
          >
            <p className="flex items-center gap-2 text-sm font-bold"><Keyboard className="h-4 w-4 text-rosa-500" /> Sin cámara</p>
            <div className="mt-3 flex gap-2">
              <input value={manual} onChange={(e) => setManual(e.target.value)} className="campo" placeholder="Folio #ABC123, código CB o teléfono" />
              <button className="btn-rosa shrink-0 px-4 text-sm">Buscar</button>
            </div>
            {aviso && <p className="mt-2 text-xs font-semibold text-rosa-700">{aviso}</p>}
          </form>
        </div>

        <div className="space-y-6">
          {!lectura && (
            <Tarjeta titulo="Cómo funciona" icono={<ScanLine className="h-3.5 w-3.5" />}>
              <ol className="grid gap-4 sm:grid-cols-3">
                {[
                  ["Reserva", "La clienta recibe su pase con QR al agendar en línea."],
                  ["Llegada", "Escaneas el pase: la cita pasa a asistida y se suma un sello."],
                  ["Premio", "Al completar el panal, escaneas su tarjeta y canjeas el descuento."],
                ].map(([t, d], i) => (
                  <li key={t} className="rounded-3xl bg-rosa-50 p-4">
                    <span className="hex grid h-9 w-10 place-items-center text-sm font-bold text-white" style={{ background: "var(--rosa-grad)" }}>{i + 1}</span>
                    <p className="mt-2 font-bold">{t}</p>
                    <p className="mt-1 text-xs text-ciruela-suave">{d}</p>
                  </li>
                ))}
              </ol>
            </Tarjeta>
          )}

          {lectura?.tipo === "desconocido" && (
            <Tarjeta titulo="Código no reconocido">
              <p className="break-all text-sm text-ciruela-suave">{lectura.texto}</p>
            </Tarjeta>
          )}

          {lectura?.tipo === "cita" && !cita && (
            <Tarjeta titulo="Cita no encontrada">
              <p className="text-sm text-ciruela-suave">El pase es válido pero la cita no está en esta agenda (en la demo, las citas viven en el navegador donde se crearon).</p>
            </Tarjeta>
          )}

          {cita && <CitaLeida cita={cita} />}
          {socia && <SociaLeida clienta={socia} />}

          {lectura && (
            <button onClick={encender} className="btn-blanco px-5 py-2.5 text-sm"><RotateCcw className="h-4 w-4" /> Escanear otro</button>
          )}

          <Tarjeta titulo={`Llegadas de hoy · ${llegadasHoy.length}`} icono={<CheckCircle2 className="h-3.5 w-3.5" />}>
            <ul className="divide-y divide-rosa-100">
              {llegadasHoy.slice(0, 8).map((c) => (
                <li key={c.id} className="flex items-center gap-3 py-2.5 text-sm">
                  <span className="hex grid h-8 w-9 place-items-center bg-rosa-50 text-rosa-600"><IconoCategoria categoria={c.categoria} /></span>
                  <span className="min-w-0 flex-1"><span className="block truncate font-bold">{c.clienta}</span><span className="block truncate text-xs text-ciruela-suave">{c.servicio}</span></span>
                  <span className="text-xs font-bold text-ciruela-suave">{new Date(c.checkin!).toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" })}</span>
                </li>
              ))}
              {!llegadasHoy.length && <li className="py-3 text-sm text-ciruela-suave">Aún no hay llegadas registradas hoy.</li>}
            </ul>
          </Tarjeta>
        </div>
      </div>
    </div>
  );
}

function CitaLeida({ cita }: { cita: Cita }) {
  const suc = SUCURSALES.find((s) => s.id === cita.sucursal);
  const inicio = new Date(cita.inicio);
  const esHoy = inicio.toDateString() === new Date().toDateString();
  const yaLlego = Boolean(cita.checkin);
  const pagado = cita.pago?.estado === "pagado" || cita.anticipo > 0;
  return (
    <div className="card anim-in overflow-hidden">
      <div className="flex items-center gap-4 p-5" style={{ background: "linear-gradient(135deg,#ffe8f0,#fff6f9)" }}>
        <HexIcon tono="solido" size={52}><IconoCategoria categoria={cita.categoria} className="h-6 w-6" /></HexIcon>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold uppercase tracking-wider text-ciruela-suave">Pase {folio(cita.id)}</p>
          <p className="truncate text-xl font-bold">{cita.clienta}</p>
          <p className="truncate text-sm text-ciruela-suave">{cita.servicio}</p>
        </div>
        <EstadoPill estado={cita.estado} />
      </div>
      <div className="grid gap-3 p-5 text-sm sm:grid-cols-3">
        <Dato k="Fecha" v={`${inicio.toLocaleDateString("es-MX", { weekday: "short", day: "numeric", month: "short" })} · ${inicio.toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" })}`} />
        <Dato k="Sucursal" v={suc?.nombre ?? ""} />
        <Dato k="Por cobrar" v={mxn.format(cita.precio - (pagado ? cita.anticipo : 0))} />
      </div>
      {!esHoy && !yaLlego && <p className="mx-5 mb-3 rounded-2xl bg-miel-100 px-4 py-2 text-xs font-bold text-miel-600">Esta cita no es para hoy. Revisa la fecha antes de registrar la llegada.</p>}
      <div className="border-t border-rosa-100 p-5">
        {yaLlego ? (
          <p className="flex items-center gap-2 font-bold text-emerald-700">
            <CheckCircle2 className="h-5 w-5" /> Llegada registrada a las {new Date(cita.checkin!).toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" })} · sello sumado
          </p>
        ) : cita.estado === "cancelada" ? (
          <p className="font-bold text-rosa-700">Cita cancelada</p>
        ) : (
          <button onClick={() => acciones.checkIn(cita.id)} className="btn-rosa w-full py-3.5 text-sm sm:w-auto sm:px-8">
            <CheckCircle2 className="h-4 w-4" /> Registrar llegada y sumar sello
          </button>
        )}
      </div>
    </div>
  );
}

function SociaLeida({ clienta }: { clienta: Clienta }) {
  const store = useStore()!;
  const t = tarjetaDe(store, clienta);
  return (
    <div className="grid gap-4 md:grid-cols-[1.2fr_1fr]">
      <TarjetaFidelidad clienta={clienta} t={t} compacta />
      <div className="card flex flex-col justify-between p-5">
        <div>
          <p className="flex items-center gap-2 font-bold"><UserRound className="h-4 w-4 text-rosa-500" /> {clienta.nombre}</p>
          <p className="mt-1 text-xs text-ciruela-suave">{clienta.telefono} · {t.completadas.length} visitas · nivel {t.nivel.nombre}</p>
          {clienta.notas && <p className="mt-3 rounded-2xl bg-rosa-50 p-3 text-xs">{clienta.notas}</p>}
        </div>
        <div className="mt-4 space-y-2">
          {t.disponibles > 0 ? (
            <button onClick={() => acciones.canjearPremio(clienta.id, t.premio)} className="btn-oro w-full py-3 text-sm">
              <Gift className="h-4 w-4" /> Canjear {store.config.lealtadDescuento}% de descuento
            </button>
          ) : (
            <p className="flex items-center gap-2 rounded-2xl bg-rosa-50 px-4 py-3 text-xs font-bold text-ciruela-suave"><Star className="h-4 w-4 text-miel-400" /> Le faltan {t.faltan} sellos para su premio</p>
          )}
          <Link href={`/dashboard/clientas?id=${clienta.id}`} className="btn-blanco w-full py-2.5 text-xs">Ver ficha completa</Link>
        </div>
      </div>
    </div>
  );
}

function Dato({ k, v }: { k: string; v: string }) {
  return (
    <div className="rounded-2xl bg-rosa-50 px-4 py-3">
      <p className="text-[10px] font-bold uppercase tracking-wider text-ciruela-suave">{k}</p>
      <p className="font-bold">{v}</p>
    </div>
  );
}
