"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Bell,
  Boxes,
  CalendarDays,
  ExternalLink,
  Heart,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Plug,
  ScanLine,
  Settings,
  Sparkles,
  Store,
  UserRoundCog,
  Wallet,
} from "lucide-react";
import { acciones, useStore } from "@/lib/store";
import { AbejaAmigable, Logo } from "@/components/marca";

const NAV = [
  { href: "/dashboard", label: "Panel", icon: LayoutDashboard },
  { href: "/dashboard/agenda", label: "Agenda", icon: CalendarDays },
  { href: "/dashboard/escaner", label: "Escanear QR", corto: "QR", icon: ScanLine },
  { href: "/dashboard/clientas", label: "Clientas", icon: Heart },
  { href: "/dashboard/servicios", label: "Servicios", icon: Sparkles },
  { href: "/dashboard/equipo", label: "Equipo", icon: UserRoundCog },
  { href: "/dashboard/inventario", label: "Inventario", icon: Boxes },
  { href: "/dashboard/caja", label: "Caja y finanzas", corto: "Caja", icon: Wallet },
  { href: "/dashboard/marketing", label: "Marketing", icon: Megaphone },
  { href: "/dashboard/sucursales", label: "Sucursales", icon: Store },
  { href: "/dashboard/integraciones", label: "Integraciones", icon: Plug },
  { href: "/dashboard/configuracion", label: "Configuración", corto: "Ajustes", icon: Settings },
];

export function Shell({ children }: { children: React.ReactNode }) {
  const store = useStore();
  const ruta = usePathname();
  const router = useRouter();
  const [hora, setHora] = useState("");

  useEffect(() => {
    const t = () => setHora(new Date().toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" }));
    t();
    const i = setInterval(t, 30000);
    return () => clearInterval(i);
  }, []);

  useEffect(() => {
    if (store && !store.sesion) router.replace("/login");
  }, [store, router]);

  if (!store || !store.sesion) {
    return (
      <div className="grid min-h-screen place-items-center">
        <AbejaAmigable size={72} animada />
      </div>
    );
  }

  const activo = (href: string) => (href === "/dashboard" ? ruta === href : ruta.startsWith(href));
  const pendientes = store.citas.filter((c) => c.estado === "pendiente" && new Date(c.inicio) > new Date()).length;
  const bajoStock = store.productos.filter((p) => p.existencias <= p.minimo).length;
  const fecha = new Date().toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long" });

  return (
    <div className="shell">
      <aside className="sidebar">
        <Link href="/" className="mb-6 flex justify-center">
          <Logo className="h-20 w-auto" />
        </Link>
        <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.22em] text-ciruela-suave/70">Mi negocio</p>
        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto">
          {NAV.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} className={`nav-item ${activo(href) ? "is-active" : ""}`}>
              <span className="nav-hex">
                <Icon className="h-4 w-4" />
              </span>
              {label}
              {href === "/dashboard/inventario" && bajoStock > 0 && (
                <span className="ml-auto rounded-full bg-rosa-500 px-2 py-0.5 text-[10px] font-bold text-white">{bajoStock}</span>
              )}
            </Link>
          ))}
        </nav>
        <div className="mt-4 rounded-3xl bg-gradient-to-br from-rosa-100 to-rosa-200/70 p-4">
          <div className="flex items-center gap-3">
            <span className="hex grid h-10 w-11 place-items-center text-sm font-bold text-white" style={{ background: "var(--rosa-grad)" }}>
              {store.sesion.nombre.charAt(0)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold">{store.sesion.nombre}</p>
              <p className="truncate text-[11px] text-ciruela-suave">{store.sesion.rol === "admin" ? "Dueña · acceso total" : "Recepción"}</p>
            </div>
          </div>
          <button
            onClick={() => {
              acciones.salir();
              router.push("/");
            }}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-white/80 py-2 text-xs font-bold text-rosa-700 hover:bg-white"
          >
            <LogOut className="h-3.5 w-3.5" /> Cerrar sesión
          </button>
        </div>
      </aside>

      <div className="min-w-0 pb-24 lg:pb-10">
        {/* Barra superior estilo referencia: saludo, fecha, hora y filtro global */}
        <header className="sticky top-0 z-30 border-b border-rosa-100/80 bg-[#fdf0f5]/85 backdrop-blur-lg">
          <div className="flex flex-wrap items-center gap-3 px-5 py-3 sm:px-8">
            <Link href="/" className="lg:hidden">
              <Logo className="h-11 w-auto" />
            </Link>
            <div className="hidden min-w-0 sm:block">
              <p className="text-lg font-bold leading-tight">
                Hola, {store.sesion.nombre}
              </p>
              <p className="text-xs capitalize text-ciruela-suave">
                {fecha} · <span className="font-bold text-rosa-500">{hora}</span>
              </p>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <select
                value={store.filtroSucursal}
                onChange={(e) => acciones.filtrar(e.target.value as typeof store.filtroSucursal)}
                className="campo w-auto py-2 pr-8 text-xs font-bold"
                aria-label="Sucursal"
              >
                <option value="todas">Ambas sucursales</option>
                <option value="studio">Studio · Roma Sur</option>
                <option value="spa">Spa · Hipódromo</option>
              </select>
              <Link href="/dashboard/agenda?estado=pendiente" className="relative grid h-10 w-10 place-items-center rounded-full bg-white text-rosa-600 shadow-sm ring-1 ring-rosa-100" aria-label="Pendientes">
                <Bell className="h-4 w-4" />
                {pendientes > 0 && (
                  <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-rosa-500 px-1 text-[10px] font-bold text-white">{pendientes}</span>
                )}
              </Link>
              <Link href="/" target="_blank" className="hidden h-10 items-center gap-1.5 whitespace-nowrap rounded-full bg-white px-4 text-xs font-bold text-rosa-700 shadow-sm ring-1 ring-rosa-100 sm:flex">
                <ExternalLink className="h-3.5 w-3.5" /> Ver sitio
              </Link>
              <button
                onClick={() => {
                  acciones.salir();
                  router.push("/");
                }}
                className="grid h-10 w-10 place-items-center rounded-full bg-white text-rosa-600 shadow-sm ring-1 ring-rosa-100 lg:hidden"
                aria-label="Salir"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </header>
        <main className="px-5 pt-6 sm:px-8">{children}</main>
      </div>

      <nav className="mobile-nav" aria-label="Navegación móvil">
        {NAV.map(({ href, label, corto, icon: Icon }) => (
          <Link key={href} href={href} className={activo(href) ? "is-active" : ""}>
            <Icon className="h-4 w-4" />
            {corto ?? label}
          </Link>
        ))}
      </nav>
    </div>
  );
}

