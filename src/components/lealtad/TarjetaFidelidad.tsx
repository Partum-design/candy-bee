"use client";

import { Crown, Gift, Sparkles, Star } from "lucide-react";
import type { Clienta } from "@/lib/store";
import type { tarjetaDe } from "@/lib/lealtad";
import { Logo } from "@/components/marca";

type Tarjeta = ReturnType<typeof tarjetaDe>;

/** Tarjeta de fidelidad con sellos hexagonales (estilo panal). */
export function TarjetaFidelidad({ clienta, t, compacta = false }: { clienta: Clienta; t: Tarjeta; compacta?: boolean }) {
  const NivelIcono = t.nivel.id === "reina" ? Crown : t.nivel.id === "obrera" ? Star : Sparkles;
  return (
    <div className={`tarjeta-cb brillo ${compacta ? "p-5" : "p-6 sm:p-7"}`}>
      <div className="relative flex items-start justify-between gap-3">
        <Logo variante="oro" className={compacta ? "h-12 w-auto" : "h-16 w-auto sm:h-20"} />
        <span className="pill bg-white/15 px-3 py-1 text-[11px] text-miel-100 ring-1 ring-white/20">
          <NivelIcono className="h-3.5 w-3.5" /> {t.nivel.nombre}
        </span>
      </div>
      <div className="relative mt-5 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/60">Socia</p>
          <p className="truncate text-xl font-bold">{clienta.nombre}</p>
        </div>
        <p className="shrink-0 font-mono text-xs font-bold tracking-widest text-miel-100">{t.codigo}</p>
      </div>
      <div className="relative mt-5 grid gap-1.5" style={{ gridTemplateColumns: `repeat(${Math.min(t.N, compacta ? 10 : 8)}, minmax(0, 1fr))` }}>
        {Array.from({ length: t.N }, (_, i) => {
          const ultimo = i === t.N - 1;
          const on = i < t.progreso;
          return (
            <span key={i} className={`sello text-[11px] font-bold ${on ? "is-on" : ultimo ? "is-premio" : ""}`} style={on ? { animationDelay: `${i * 60}ms` } : undefined}>
              {ultimo ? <Gift className="h-4 w-4" /> : on ? <Star className="h-3.5 w-3.5 fill-current" /> : i + 1}
            </span>
          );
        })}
      </div>
      <p className="relative mt-4 text-sm text-white/85">
        {t.disponibles > 0 ? (
          <span className="font-bold text-miel-100">Tienes {t.disponibles} premio{t.disponibles > 1 ? "s" : ""} listo{t.disponibles > 1 ? "s" : ""}: {t.premio}.</span>
        ) : (
          <>
            Te faltan <span className="font-bold text-miel-100">{t.faltan} visita{t.faltan > 1 ? "s" : ""}</span> para tu {t.premio.toLowerCase()}.
          </>
        )}
      </p>
    </div>
  );
}
