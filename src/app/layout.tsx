import type { Metadata, Viewport } from "next";
import { DM_Sans, Great_Vibes, Instrument_Serif } from "next/font/google";
import "./globals.css";
import { Preloader } from "@/components/Preloader";

// Texto corrido y panel: sans geométrica, limpia y muy legible
const sans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-texto",
});

// Titulares: serif editorial con itálica para los énfasis
const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-titular",
});

// Caligráfica: solo para acentos puntuales (la marca ya trae su propio cursivo)
const script = Great_Vibes({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-script",
});

export const metadata: Metadata = {
  title: "CandyBee Studio · ¡Ponte linda para ti!",
  description:
    "Salón de belleza y spa en la Ciudad de México: uñas, pestañas, depilación láser, faciales, masajes, peinado y maquillaje. Sucursales en Roma Sur e Hipódromo.",
  icons: { icon: "/favicon.png", apple: "/favicon.png" },
};

export const viewport: Viewport = {
  themeColor: "#3b1427",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${sans.variable} ${serif.variable} ${script.variable}`} suppressHydrationWarning>
      <head>
        {/* Oculta el preloader antes de pintar si ya se mostró en esta sesión */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(sessionStorage.getItem("cb-pre")){var d=document.documentElement.dataset;d.pre="off";d.listo="1"}}catch(e){}`,
          }}
        />
      </head>
      <body className="antialiased">
        <Preloader />
        {children}
      </body>
    </html>
  );
}
