"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Eye, EyeOff, Lock, Mail, Sparkles } from "lucide-react";
import { acciones } from "@/lib/store";
import { HexIcon, Logo, PanalFlotante } from "@/components/marca";

export default function LoginPage() {
  const router = useRouter();
  const [correo, setCorreo] = useState("");
  const [clave, setClave] = useState("");
  const [ver, setVer] = useState(false);

  function entrar(rol: "admin" | "recepcion" = "admin", nombre = "Administración") {
    acciones.entrar({ nombre, correo: correo || "admin@candybee.mx", rol });
    router.push("/dashboard");
  }

  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      {/* Lado de marca */}
      <section className="panal-bg-oro relative hidden overflow-hidden bg-gradient-to-br from-[#4b2236] via-[#8c2149] to-[#d93d78] p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <PanalFlotante className="opacity-60" />
        <Link href="/" className="relative flex items-center gap-2 text-sm font-bold text-white/80 hover:text-white">
          <ArrowLeft className="h-4 w-4" /> Volver al sitio
        </Link>
        <div className="relative">
          <Logo variante="oro" className="w-full max-w-[440px]" />
          <p className="mt-10 max-w-md text-3xl font-bold leading-snug">
            El panal de tu negocio, <span className="script texto-oro text-5xl">en un solo lugar</span>
          </p>
          <p className="mt-4 max-w-md text-white/75">
            Agenda de ambas sucursales, clientas, servicios, equipo, inventario, caja y marketing.
          </p>
        </div>
        <p className="relative text-xs text-white/60">CandyBee Studio · Panel de administración</p>
      </section>

      {/* Formulario */}
      <section className="panal-bg relative flex items-center justify-center px-5 py-12">
        <div className="card anim-in w-full max-w-md p-8 sm:p-10">
          <div className="mb-8 flex flex-col items-center text-center">
            <Logo className="h-24 w-auto lg:hidden" />
            <HexIcon tono="solido" size={58} className="mt-4 lg:mt-0">
              <Lock className="h-6 w-6" />
            </HexIcon>
            <h1 className="mt-5 text-2xl font-bold">Bienvenida de nuevo</h1>
            <p className="mt-1 text-sm text-ciruela-suave">Entra al panel de CandyBee</p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              entrar();
            }}
            className="space-y-4"
          >
            <label className="block">
              <span className="etiqueta">Correo</span>
              <span className="relative block">
                <Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-rosa-400" />
                <input type="email" value={correo} onChange={(e) => setCorreo(e.target.value)} className="campo pl-10" placeholder="tu@candybee.mx" />
              </span>
            </label>
            <label className="block">
              <span className="etiqueta">Contraseña</span>
              <span className="relative block">
                <Lock className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-rosa-400" />
                <input type={ver ? "text" : "password"} value={clave} onChange={(e) => setClave(e.target.value)} className="campo px-10" placeholder="••••••••" />
                <button type="button" onClick={() => setVer(!ver)} className="absolute right-4 top-1/2 -translate-y-1/2 text-rosa-400" aria-label="Mostrar contraseña">
                  {ver ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </span>
            </label>
            <button className="btn-rosa w-full py-3">
              Entrar <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="my-6 flex items-center gap-3 text-xs font-bold text-ciruela-suave">
            <span className="h-px flex-1 bg-rosa-100" /> o prueba la demo <span className="h-px flex-1 bg-rosa-100" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button onClick={() => entrar("admin", "Administración")} className="btn-blanco py-2.5 text-sm">
              <Sparkles className="h-4 w-4" /> Dueña
            </button>
            <button onClick={() => entrar("recepcion", "Recepción")} className="btn-blanco py-2.5 text-sm">
              Recepción
            </button>
          </div>
          <p className="mt-6 text-center text-[11px] leading-relaxed text-ciruela-suave">
            Modo diseño: el acceso aún no valida contra la base de datos. Los datos de clientas, equipo e inventario son de ejemplo.
          </p>
        </div>
      </section>
    </main>
  );
}
