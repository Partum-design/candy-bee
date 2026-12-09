"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";

/**
 * QR en SVG con el símbolo de la abeja al centro. Usa corrección de errores
 * alta (H, ~30 %) para que el símbolo no impida leerlo.
 */
export function CodigoQR({ valor, size = 220, className = "" }: { valor: string; size?: number; className?: string }) {
  const [svg, setSvg] = useState("");

  useEffect(() => {
    let vivo = true;
    QRCode.toString(valor, {
      type: "svg",
      errorCorrectionLevel: "H",
      margin: 1,
      color: { dark: "#4b2236", light: "#ffffff" },
    }).then((s) => vivo && setSvg(s));
    return () => {
      vivo = false;
    };
  }, [valor]);

  return (
    <div className={`relative rounded-3xl bg-white p-3 ${className}`} style={{ width: size, height: size }} aria-label="Código QR">
      {svg ? (
        <div className="h-full w-full [&>svg]:h-full [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: svg }} />
      ) : (
        <div className="h-full w-full animate-pulse rounded-2xl bg-rosa-50" />
      )}
      <span className="absolute left-1/2 top-1/2 grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-2xl bg-white p-1.5" style={{ width: size * 0.24, height: size * 0.24 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/marca-oro-oscuro.png" alt="" className="h-full w-full object-contain" />
      </span>
    </div>
  );
}
