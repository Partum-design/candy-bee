import type { CSSProperties, ReactNode } from "react";

/** Logotipo dorado original (hexágono + abeja + "Studio CandyBee"), sin fondo. */
export function Logo({ className = "h-14 w-auto", alt = "Studio CandyBee" }: { className?: string; alt?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/logo-gold.png" alt={alt} className={className} style={{ filter: "drop-shadow(0 1px 1px rgba(120, 80, 20, 0.35))" }} />;
}

/** Abeja dentro de doble hexágono, dibujada en SVG para usarla a cualquier tamaño. */
export function HexBee({ size = 40, color = "url(#oroBee)", className = "" }: { size?: number; color?: string; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={className} aria-hidden>
      <defs>
        <linearGradient id="oroBee" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f6dd96" />
          <stop offset="0.4" stopColor="#d9a943" />
          <stop offset="0.65" stopColor="#f3d48a" />
          <stop offset="1" stopColor="#b8862f" />
        </linearGradient>
      </defs>
      <g fill="none" stroke={color} strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round">
        <polygon points="27,8 73,8 96,50 73,92 27,92 4,50" />
        <polygon points="31,15 69,15 88,50 69,85 31,85 12,50" strokeWidth="2.2" />
        {/* antenas */}
        <path d="M45 33 Q41 25 37 26" />
        <path d="M55 33 Q59 25 63 26" />
        {/* cabeza */}
        <circle cx="50" cy="37" r="5" />
        {/* alas */}
        <rect x="27" y="42" width="21" height="11" rx="5.5" />
        <rect x="52" y="42" width="21" height="11" rx="5.5" />
        {/* cuerpo */}
        <path d="M41 50 Q41 44 50 43 Q59 44 59 50 L59 60 Q59 70 50 74 Q41 70 41 60 Z" />
        <path d="M42 56 H58 M42 62 H58 M44 68 H56" strokeWidth="2.4" />
        <path d="M50 74 V79" />
      </g>
    </svg>
  );
}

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
