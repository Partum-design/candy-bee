"use client";

import { useEffect, useState } from "react";
import { AbejaAmigable } from "@/components/marca";

/**
 * Preloader de marca: el panal se dibuja, la abeja aparece aleteando y una
 * barra de miel se llena. Se muestra una vez por sesión de navegador; el
 * script en <head> (ver layout) lo oculta antes de pintar si ya se vio, así
 * no parpadea al navegar.
 */
export function Preloader() {
  const [fase, setFase] = useState<"visible" | "saliendo" | "fuera">("visible");

  useEffect(() => {
    if (document.documentElement.dataset.pre === "off") {
      setFase("fuera");
      return;
    }
    const inicio = performance.now();
    const MIN = 1900;
    const terminar = () => {
      const resta = Math.max(0, MIN - (performance.now() - inicio));
      setTimeout(() => {
        setFase("saliendo");
        try {
          sessionStorage.setItem("cb-pre", "1");
        } catch {
          /* sin almacenamiento */
        }
        setTimeout(() => setFase("fuera"), 650);
      }, resta);
    };
    if (document.readyState === "complete") terminar();
    else window.addEventListener("load", terminar, { once: true });
    const tope = setTimeout(terminar, 4000);
    return () => {
      clearTimeout(tope);
      window.removeEventListener("load", terminar);
    };
  }, []);

  if (fase === "fuera") return null;

  return (
    <div className={`preloader ${fase === "saliendo" ? "is-saliendo" : ""}`} role="status" aria-live="polite" aria-label="Cargando CandyBee">
      <div className="preloader-panal" aria-hidden />
      <div className="relative flex flex-col items-center">
        <div className="pre-halo">
          <AbejaAmigable size={168} animada />
        </div>
        <p className="pre-texto mt-4 text-center">
          <span className="block text-[11px] font-bold uppercase tracking-[0.45em] text-ciruela">Studio</span>
          <span className="script pre-script mt-1 block text-6xl">CandyBee</span>
        </p>
        <div className="pre-barra mt-6" aria-hidden>
          <span />
        </div>
        <p className="mt-3 text-[11px] font-bold uppercase tracking-[0.3em] text-ciruela-suave">Preparando tu momento dulce</p>
      </div>
    </div>
  );
}
