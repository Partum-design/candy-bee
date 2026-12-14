"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Preloader de marca: el símbolo oficial del logotipo se llena de miel de abajo
 * hacia arriba mientras un contador avanza; al terminar, dos cortinas (ciruela
 * y rosa) suben y descubren la página. Se muestra una vez por sesión; el script
 * en <head> lo oculta antes de pintar si ya se vio, así no parpadea al navegar.
 */
export function Preloader() {
  const [fase, setFase] = useState<"cargando" | "saliendo" | "fuera">("cargando");
  const [pct, setPct] = useState(0);
  const listoRef = useRef(false);

  useEffect(() => {
    const html = document.documentElement;
    const marcarListo = () => {
      html.dataset.listo = "1";
      window.dispatchEvent(new Event("cb:listo"));
    };
    if (html.dataset.pre === "off") {
      marcarListo();
      setFase("fuera");
      return;
    }
    html.style.overflow = "hidden";

    const onLoad = () => (listoRef.current = true);
    if (document.readyState === "complete") onLoad();
    else window.addEventListener("load", onLoad, { once: true });
    const tope = setTimeout(onLoad, 4500);

    // Avanza rápido hasta ~85 % y espera a que la página cargue para cerrar.
    let valor = 0;
    let raf = 0;
    let previo = performance.now();
    const paso = (t: number) => {
      const dt = Math.min(64, t - previo);
      previo = t;
      const techo = listoRef.current ? 100 : 85;
      const vel = listoRef.current ? 0.11 : 0.045;
      valor = Math.min(techo, valor + (techo - valor) * vel * (dt / 16) + 0.08 * (dt / 16));
      setPct(Math.round(valor));
      if (valor >= 99.6) {
        setPct(100);
        setTimeout(() => {
          setFase("saliendo");
          html.style.overflow = "";
          try {
            sessionStorage.setItem("cb-pre", "1");
          } catch {
            /* sin almacenamiento */
          }
          setTimeout(marcarListo, 350);
          setTimeout(() => setFase("fuera"), 1250);
        }, 280);
        return;
      }
      raf = requestAnimationFrame(paso);
    };
    raf = requestAnimationFrame(paso);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(tope);
      window.removeEventListener("load", onLoad);
      html.style.overflow = "";
    };
  }, []);

  if (fase === "fuera") return null;

  return (
    <div className={fase === "saliendo" ? "pre-saliendo" : ""} role="status" aria-live="polite" aria-label="Cargando Studio CandyBee">
      <div className="pre-capa pre-capa--rosa" aria-hidden />
      <div className="pre-capa pre-capa--noche">
        <div className="pre-marca" style={{ ["--p" as string]: `${pct}%` }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="pre-base" src="/marca-oro.png" alt="" width={480} height={425} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="pre-lleno" src="/marca-oro.png" alt="" width={480} height={425} />
        </div>
        <div className="pre-pie">
          <p className="pre-lema">¡Ponte linda para ti!</p>
          <p className="pre-cifra" aria-hidden>
            {String(pct).padStart(2, "0")}
          </p>
        </div>
      </div>
    </div>
  );
}
