import type { Metadata, Viewport } from "next";
import { Great_Vibes, Quicksand } from "next/font/google";
import "./globals.css";
import { Preloader } from "@/components/Preloader";

// Sans redondeada: cercana y femenina, legible en tablas del panel
const quicksand = Quicksand({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-quicksand",
});

// Caligráfica: eco del "CandyBee" cursivo del logotipo, solo para acentos
const script = Great_Vibes({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-script",
});

export const metadata: Metadata = {
  title: "CandyBee Studio · ¡Ponte linda para ti!",
  description:
    "Salón de belleza y spa en la Ciudad de México: uñas, pestañas, depilación láser, faciales, masajes, peinado y maquillaje. Sucursales en Roma Sur e Hipódromo.",
  icons: { icon: "/icon.svg", apple: "/marca-oro-oscuro.png" },
};

export const viewport: Viewport = {
  themeColor: "#ec5a91",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${quicksand.variable} ${script.variable}`} suppressHydrationWarning>
      <head>
        {/* Oculta el preloader antes de pintar si ya se mostró en esta sesión */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(sessionStorage.getItem("cb-pre"))document.documentElement.dataset.pre="off"}catch(e){}`,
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
