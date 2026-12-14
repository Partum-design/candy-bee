import type { CSSProperties, ReactNode } from "react";
import {
  Brush,
  Droplets,
  Eye,
  Flower2,
  Footprints,
  Gift,
  Hand,
  HandHeart,
  Leaf,
  Scissors,
  Sparkles,
  Sun,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { Categoria } from "@/lib/catalogo";

type VarianteLogo = "color" | "oro" | "blanco";

/**
 * Logotipo oficial (hexágono + abeja + "Studio CandyBee") vectorizado en alta
 * resolución desde el original. Tres versiones:
 *  - color: abeja dorada y "CandyBee" en rosa, para fondos claros.
 *  - oro:   todo en dorado, para fondos ciruela/rosa oscuros.
 *  - blanco: una tinta, para fotos y fondos saturados.
 */
export function Logo({
  className = "h-14 w-auto",
  variante = "color",
  alt = "Studio CandyBee",
}: {
  className?: string;
  variante?: VarianteLogo;
  alt?: string;
}) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/logo-${variante}.png`} alt={alt} width={1400} height={683} className={className} draggable={false} />;
}

/** Solo el símbolo (hexágono + abeja) del logotipo original. */
export function Marca({ className = "h-12 w-auto", variante = "oro" }: { className?: string; variante?: "oro" | "oro-oscuro" | "blanco" }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/marca-${variante}.png`} alt="" aria-hidden width={480} height={425} className={className} draggable={false} />;
}

/**
 * Símbolo oficial (hexágono + abeja) tal como viene en el logotipo, a un
 * tamaño dado. No se redibuja ni se adorna: `animada` solo le da una leve
 * flotación. Sustituye a cualquier ilustración de abeja hecha a mano.
 */
export function Simbolo({
  size = 64,
  animada = false,
  variante = "oro",
  className = "",
}: {
  size?: number;
  animada?: boolean;
  variante?: "oro" | "oro-oscuro" | "blanco";
  className?: string;
}) {
  return (
    <span className={`inline-block ${animada ? "simbolo-flota" : ""} ${className}`} style={{ width: size }}>
      <Marca variante={variante} className="h-auto w-full" />
    </span>
  );
}

/** Icono de línea para cada categoría del catálogo (sustituye a los emojis). */
export const ICONO_CATEGORIA: Record<Categoria, LucideIcon> = {
  Manos: Hand,
  Pies: Footprints,
  Pestañas: Eye,
  Faciales: Flower2,
  Masajes: HandHeart,
  "Depilación láser": Zap,
  "Hair Artist": Scissors,
  Maquillaje: Brush,
  "Depilación con cera": Droplets,
  Despigmentación: Sun,
  "Moldeo corporal": Leaf,
  Experiencias: Gift,
};

export function IconoCategoria({ categoria, className = "h-4 w-4" }: { categoria: Categoria; className?: string }) {
  const Icono = ICONO_CATEGORIA[categoria] ?? Sparkles;
  return <Icono className={className} aria-hidden />;
}

/** Foto representativa por categoría (imágenes en /public/img, licencia Unsplash). */
export const FOTO_CATEGORIA: Partial<Record<Categoria, string>> = {
  Manos: "/img/unas.jpg",
  Pies: "/img/unas-2.jpg",
  Pestañas: "/img/pestanas.jpg",
  Faciales: "/img/facial.jpg",
  Masajes: "/img/masaje.jpg",
  "Depilación láser": "/img/facial-2.jpg",
  "Hair Artist": "/img/cabello.jpg",
  Maquillaje: "/img/maquillaje.jpg",
  "Depilación con cera": "/img/spa.jpg",
  Despigmentación: "/img/facial-2.jpg",
  "Moldeo corporal": "/img/piedras.jpg",
  Experiencias: "/img/spa.jpg",
};

/** Icono dentro de un hexágono con marco dorado. */
export function HexIcon({
  children,
  size = 46,
  tono = "rosa",
  className = "",
}: {
  children: ReactNode;
  size?: number;
  tono?: "rosa" | "lila" | "durazno" | "menta" | "miel" | "cielo" | "blanco" | "solido";
  className?: string;
}) {
  const fondos: Record<string, string> = {
    rosa: "#ffe8f0",
    lila: "#efe1ff",
    durazno: "#ffe5d3",
    menta: "#d9f4e8",
    miel: "#fff1c9",
    cielo: "#dfeaff",
    blanco: "#ffffff",
    solido: "linear-gradient(135deg,#ff9cc0,#ec5a91 55%,#d93d78)",
  };
  return (
    <span
      className={`hex-badge shrink-0 ${className}`}
      style={{ width: size, height: size * 0.9 }}
    >
      <span style={{ background: fondos[tono], color: tono === "solido" ? "white" : "#b52a5f" }}>{children}</span>
    </span>
  );
}

/** Racimo de celdas de panal decorativas (posición absoluta). */
export function PanalFlotante({ className = "" }: { className?: string }) {
  const celdas: { s: number; t: string; l: string; c: string; d: string; o?: number }[] = [
    { s: 120, t: "8%", l: "4%", c: "linear-gradient(135deg,#ffd0e1,#ffadc8)", d: "0s", o: 0.7 },
    { s: 64, t: "62%", l: "8%", c: "linear-gradient(135deg,#f6dd96,#d9a943)", d: "1.5s", o: 0.55 },
    { s: 90, t: "18%", l: "86%", c: "linear-gradient(135deg,#ffe8f0,#f783ab)", d: "0.8s", o: 0.6 },
    { s: 46, t: "72%", l: "90%", c: "linear-gradient(135deg,#efe1ff,#ffadc8)", d: "2.2s", o: 0.8 },
    { s: 34, t: "40%", l: "93%", c: "linear-gradient(135deg,#f6dd96,#ecc76b)", d: "3s", o: 0.7 },
  ];
  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden>
      {celdas.map((c, i) => (
        <span
          key={i}
          className="hex-float"
          style={{ width: c.s, height: c.s * 0.9, top: c.t, left: c.l, background: c.c, animationDelay: c.d, opacity: c.o } as CSSProperties}
        />
      ))}
    </div>
  );
}

/** Separador de tres hexágonos dorados. */
export function SeparadorPanal({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-2 ${className}`} aria-hidden>
      <span className="h-px w-16 bg-gradient-to-r from-transparent to-miel-300" />
      {[10, 14, 10].map((s, i) => (
        <span key={i} className="hex" style={{ width: s, height: s * 0.9, background: "var(--oro)" }} />
      ))}
      <span className="h-px w-16 bg-gradient-to-l from-transparent to-miel-300" />
    </div>
  );
}

export function WhatsAppIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M17.5 14.4c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.1-.2.3-.8.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.2-.5-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6l.4-.5c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.1 4.9 4.3.7.3 1.2.5 1.6.6.7.2 1.3.2 1.8.1.6-.1 1.7-.7 1.9-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.6-.3M12 21.8c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4C2.7 15.6 2.2 13.8 2.2 12 2.2 6.6 6.6 2.2 12 2.2c2.6 0 5.1 1 6.9 2.9 1.9 1.8 2.9 4.3 2.9 6.9 0 5.4-4.4 9.8-9.8 9.8M20.5 3.5C18.2 1.2 15.2 0 12 0 5.4 0 0 5.4 0 12c0 2.1.6 4.2 1.6 6L0 24l6.2-1.6c1.8 1 3.8 1.5 5.8 1.5 6.6 0 12-5.4 12-12 0-3.2-1.2-6.2-3.5-8.4" />
    </svg>
  );
}

export function InstagramIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
    </svg>
  );
}

export function FacebookIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M14 8h3V4h-3c-2.8 0-4 1.8-4 4.3V10H7v4h3v8h4v-8h3l1-4h-4V8.6c0-.4.3-.6.6-.6z" />
    </svg>
  );
}
