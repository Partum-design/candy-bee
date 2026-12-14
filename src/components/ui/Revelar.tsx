"use client";

import { Fragment, useEffect, useId, useRef, useState, type ReactNode } from "react";

function useVisible<T extends Element>(margen = "0px 0px -8% 0px") {
  const ref = useRef<T>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: margen, threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [margen]);
  return [ref, visible] as const;
}

/** Aparece con un desliz suave cuando entra en pantalla. `tipo="img"` abre una cortina. */
export function Revelar({
  children,
  className = "",
  retraso = 0,
  tipo = "bloque",
}: {
  children: ReactNode;
  className?: string;
  retraso?: number;
  tipo?: "bloque" | "img";
}) {
  const [ref, visible] = useVisible<HTMLDivElement>();
  if (tipo === "img") {
    // La cortina va en un hijo: el observador mira al contenedor, que no está recortado.
    return (
      <div ref={ref} className={`${visible ? "is-visible" : ""} ${className}`}>
        <div className="revelar-img-in" style={{ transitionDelay: `${retraso}ms` }}>
          {children}
        </div>
      </div>
    );
  }
  return (
    <div ref={ref} className={`revelar ${visible ? "is-visible" : ""} ${className}`} style={{ transitionDelay: `${retraso}ms` }}>
      {children}
    </div>
  );
}

type Parte = string | { em: string };

/**
 * Titular que sube palabra por palabra. Las partes `{ em }` van en itálica de
 * acento. Mantiene el texto completo para lectores de pantalla.
 */
export function TituloAnimado({
  partes,
  as: Tag = "h2",
  className = "",
}: {
  partes: Parte[];
  as?: "h1" | "h2" | "h3" | "p";
  className?: string;
}) {
  const [ref, visible] = useVisible<HTMLHeadingElement>("0px 0px -12% 0px");
  const plano = partes.map((p) => (typeof p === "string" ? p : p.em)).join(" ");
  let i = 0;
  return (
    <Tag ref={ref} className={`titular tr ${visible ? "is-visible" : ""} ${className}`} aria-label={plano}>
      {partes.map((p, k) => {
        const texto = typeof p === "string" ? p : p.em;
        const palabras = texto.split(" ").filter(Boolean).map((w, j) => (
          <Fragment key={j}>
            <span className="tr-palabra" aria-hidden>
              <span style={{ ["--i" as string]: i++ }}>{w}</span>
            </span>{" "}
          </Fragment>
        ));
        return typeof p === "string" ? <Fragment key={k}>{palabras}</Fragment> : <em key={k}>{palabras}</em>;
      })}
    </Tag>
  );
}

/**
 * Trazo de vuelo: una línea punteada que se dibuja al entrar en pantalla y una
 * pequeña celda de panal dorada que la recorre. Es el único guiño a la abeja
 * fuera del logotipo: no se dibujan abejas.
 */
export function TrazoVuelo({
  d,
  viewBox = "0 0 400 200",
  className = "",
  color = "#d9a943",
  duracion = 2.6,
}: {
  d: string;
  viewBox?: string;
  className?: string;
  color?: string;
  duracion?: number;
}) {
  const [ref, visible] = useVisible<SVGSVGElement>("0px");
  const id = `vuelo${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <svg ref={ref} viewBox={viewBox} className={`vuelo ${visible ? "is-visible" : ""} ${className}`} fill="none" aria-hidden>
      <defs>
        <mask id={id} maskUnits="userSpaceOnUse">
          <path d={d} pathLength={1} className="vuelo-mascara" stroke="#fff" strokeWidth="8" strokeLinecap="round" style={{ animationDuration: `${duracion}s` }} />
        </mask>
      </defs>
      <path d={d} stroke={color} strokeWidth="1.6" strokeDasharray="1 7" strokeLinecap="round" mask={`url(#${id})`} />
      {visible && (
        <polygon points="-5,0 -2.5,-4.4 2.5,-4.4 5,0 2.5,4.4 -2.5,4.4" fill={color}>
          <animateMotion dur={`${duracion}s`} fill="freeze" path={d} rotate="auto" calcMode="spline" keyTimes="0;1" keyPoints="0;1" keySplines="0.6 0 0.25 1" />
        </polygon>
      )}
    </svg>
  );
}

/** Número que cuenta hacia arriba al aparecer. */
export function Contador({ hasta, decimales = 0, sufijo = "" }: { hasta: number; decimales?: number; sufijo?: string }) {
  const [ref, visible] = useVisible<HTMLSpanElement>("0px");
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!visible) return;
    const t0 = performance.now();
    const dur = 1400;
    let raf = 0;
    const f = (t: number) => {
      const k = Math.min(1, (t - t0) / dur);
      setV(hasta * (1 - Math.pow(1 - k, 3)));
      if (k < 1) raf = requestAnimationFrame(f);
    };
    raf = requestAnimationFrame(f);
    return () => cancelAnimationFrame(raf);
  }, [visible, hasta]);
  return (
    <span ref={ref}>
      {v.toFixed(decimales)}
      {sufijo}
    </span>
  );
}
