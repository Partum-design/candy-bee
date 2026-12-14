"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, CalendarHeart } from "lucide-react";
import { NEGOCIO, SUCURSALES } from "@/lib/catalogo";
import { InstagramIcon, Logo, Marca, WhatsAppIcon } from "@/components/marca";

const ENLACES = [
  { href: "#servicios", t: "Servicios" },
  { href: "#catalogo", t: "Precios" },
  { href: "#nosotras", t: "Nosotras" },
  { href: "#sucursales", t: "Sucursales" },
  { href: "#tarjeta", t: "Tarjeta" },
  { href: "#contacto", t: "Contacto" },
];

/**
 * Cabecera fija: transparente sobre el hero, sólida al hacer scroll y se
 * esconde al bajar (reaparece al subir). El botón «Menú» abre un panel
 * lateral (off-canvas) con navegación, sucursales y contacto.
 */
export function Cabecera() {
  const [solida, setSolida] = useState(false);
  const [oculta, setOculta] = useState(false);
  const [abierto, setAbierto] = useState(false);
  const cerrarRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let ultimo = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setSolida(y > 24);
      setOculta(y > 480 && y > ultimo + 4);
      if (y < ultimo - 4) setOculta(false);
      ultimo = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    if (!abierto) return;
    html.style.overflow = "hidden";
    const t = setTimeout(() => cerrarRef.current?.focus(), 350);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setAbierto(false);
    window.addEventListener("keydown", onKey);
    return () => {
      html.style.overflow = "";
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      menuRef.current?.focus({ preventScroll: true });
    };
  }, [abierto]);

  return (
    <>
      <header className={`cabecera ${solida ? "is-solida" : ""} ${oculta && !abierto ? "is-oculta" : ""}`}>
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-5 py-2.5 sm:px-8">
          <Link href="/" aria-label="Studio CandyBee, inicio">
            <Logo className="logo-cab" />
          </Link>
          <nav className="hidden items-center gap-8 lg:flex" aria-label="Principal">
            {ENLACES.slice(0, 5).map((e) => (
              <a key={e.href} href={e.href} className="nav-enlace">
                {e.t}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2.5">
            <Link href="/reservar" className="btn-noche hidden px-5 py-2.5 text-sm sm:inline-flex">
              Agendar <CalendarHeart className="h-4 w-4" />
            </Link>
            <button
              ref={menuRef}
              type="button"
              className="btn-menu"
              aria-expanded={abierto}
              aria-controls="menu-lateral"
              onClick={() => setAbierto((v) => !v)}
            >
              Menú
              <span className="lineas" aria-hidden>
                <i />
                <i />
              </span>
            </button>
          </div>
        </div>
      </header>

      <div id="menu-lateral" className={`oc ${abierto ? "is-abierto" : ""}`} aria-hidden={!abierto}>
        <div className="oc-velo" onClick={() => setAbierto(false)} />
        <aside className="oc-panel panal-bg-oro" role="dialog" aria-modal="true" aria-label="Menú">
          <div className="flex items-center justify-between px-7 pt-6 sm:px-10">
            <Marca variante="oro" className="h-10 w-auto" />
            <button
              ref={cerrarRef}
              type="button"
              onClick={() => setAbierto(false)}
              className="rounded-full border border-white/20 px-4 py-2 text-sm font-semibold text-white/85 transition-colors hover:bg-white hover:text-noche"
              tabIndex={abierto ? 0 : -1}
            >
              Cerrar
            </button>
          </div>

          <nav className="flex-1 px-7 py-10 sm:px-10" aria-label="Menú lateral">
            <ul>
              {ENLACES.map((e, i) => (
                <li key={e.href}>
                  <a
                    href={e.href}
                    className="oc-enlace"
                    style={{ ["--i" as string]: i }}
                    onClick={() => setAbierto(false)}
                    tabIndex={abierto ? 0 : -1}
                  >
                    <small>{String(i + 1).padStart(2, "0")}</small>
                    {e.t}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="oc-pie border-t border-white/10 px-7 py-8 sm:px-10">
            <Link
              href="/reservar"
              onClick={() => setAbierto(false)}
              tabIndex={abierto ? 0 : -1}
              className="flex items-center justify-between rounded-full bg-[#f3d48a] px-6 py-4 font-semibold text-noche transition-colors hover:bg-white"
            >
              Agendar mi cita <ArrowUpRight className="h-5 w-5" />
            </Link>
            <div className="mt-8 grid gap-6 text-sm sm:grid-cols-2">
              {SUCURSALES.map((s) => (
                <div key={s.id}>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#f8e2a6]/70">{s.colonia}</p>
                  <p className="mt-1.5 leading-relaxed text-white/80">{s.direccion}</p>
                </div>
              ))}
            </div>
            <div className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/80">
              <a href={NEGOCIO.whatsapp} target="_blank" rel="noopener noreferrer" className="enlace" tabIndex={abierto ? 0 : -1}>
                <WhatsAppIcon /> {NEGOCIO.telefono}
              </a>
              <a href={NEGOCIO.instagramUrl} target="_blank" rel="noopener noreferrer" className="enlace" tabIndex={abierto ? 0 : -1}>
                <InstagramIcon /> {NEGOCIO.instagram}
              </a>
              <Link href="/tarjeta" className="enlace" onClick={() => setAbierto(false)} tabIndex={abierto ? 0 : -1}>
                Mi tarjeta
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
