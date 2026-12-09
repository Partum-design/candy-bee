import Link from "next/link";
import { ArrowRight, CalendarHeart, Clock, Heart, MapPin, Phone, ShieldCheck, Sparkles, Mail, Gift } from "lucide-react";
import { CATEGORIAS, NEGOCIO, SERVICIOS, SUCURSALES } from "@/lib/catalogo";
import { CatalogoExplorer } from "@/components/landing/CatalogoExplorer";
import { FacebookIcon, HexBee, HexIcon, InstagramIcon, Logo, PanalFlotante, SeparadorPanal, WhatsAppIcon } from "@/components/marca";

const conteo = (cat: string) => SERVICIOS.filter((s) => s.categoria === cat).length;

export default function Home() {
  return (
    <main className="overflow-x-hidden">
      {/* ---------------- Navegación ---------------- */}
      <header className="sticky top-0 z-40 border-b border-rosa-100/80 bg-white/80 backdrop-blur-lg">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3">
          <Link href="/" className="flex items-center">
            <Logo className="h-11 w-auto" />
          </Link>
          <nav className="hidden items-center gap-7 text-sm font-semibold text-ciruela-suave md:flex">
            <a href="#servicios" className="hover:text-rosa-600">Servicios</a>
            <a href="#catalogo" className="hover:text-rosa-600">Precios</a>
            <a href="#sucursales" className="hover:text-rosa-600">Sucursales</a>
            <a href="#nosotras" className="hover:text-rosa-600">Nosotras</a>
            <a href="#contacto" className="hover:text-rosa-600">Contacto</a>
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/login" className="hidden text-sm font-bold text-ciruela-suave hover:text-rosa-600 sm:block">
              Panel
            </Link>
            <Link href="/reservar" className="btn-rosa px-5 py-2.5 text-sm">
              <CalendarHeart className="h-4 w-4" /> Agendar
            </Link>
          </div>
        </div>
      </header>

      {/* ---------------- Hero ---------------- */}
      <section className="panal-bg relative">
        <div className="absolute inset-0 bg-gradient-to-b from-rosa-100/70 via-[#fdf0f5]/80 to-[#fdf0f5]" />
        <PanalFlotante />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 pt-14 lg:grid-cols-[1.05fr_1fr] lg:pt-20">
          <div className="anim-in">
            <span className="pill bg-white px-4 py-1.5 text-xs text-rosa-700 shadow-sm ring-1 ring-rosa-100">
              <Sparkles className="h-3.5 w-3.5" /> Salón de belleza y spa · CDMX
            </span>
            <h1 className="mt-6 text-[2.6rem] font-bold leading-[1.05] tracking-tight sm:text-6xl">
              <span className="script texto-oro block text-[4.2rem] leading-[0.9] sm:text-[6rem]">¡Ponte linda</span>
              <span className="mt-1 block text-rosa-600">para ti!</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ciruela-suave">{NEGOCIO.propuesta}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/reservar" className="btn-rosa px-7 py-3.5">
                Agendar mi cita <ArrowRight className="h-4 w-4" />
              </Link>
              <a href={NEGOCIO.whatsapp} target="_blank" rel="noopener noreferrer" className="btn-blanco px-6 py-3.5">
                <WhatsAppIcon /> Escríbenos
              </a>
            </div>
            <dl className="mt-10 grid max-w-md grid-cols-3 gap-3">
              {[
                ["93", "servicios"],
                ["2", "sucursales"],
                ["1,6 mil", "seguidoras"],
              ].map(([n, l]) => (
                <div key={l} className="card px-3 py-3 text-center">
                  <dt className="text-2xl font-bold text-rosa-600">{n}</dt>
                  <dd className="text-[11px] font-semibold uppercase tracking-wider text-ciruela-suave">{l}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Panal de categorías alrededor del logotipo */}
          <div className="anim-in d2 relative mx-auto aspect-square w-full max-w-[520px]">
            <Panal />
          </div>
        </div>
      </section>

      {/* ---------------- Servicios (hexágonos) ---------------- */}
      <section id="servicios" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="kicker">Nuestros servicios</p>
          <h2 className="mt-3 text-3xl font-bold sm:text-4xl">
            Todo lo que te hace sentir <span className="script texto-oro text-5xl sm:text-6xl">dulce</span>
          </h2>
          <SeparadorPanal className="mt-5" />
          <p className="mt-5 text-ciruela-suave">
            Manicura y pedicura, pestañas, depilación láser de diodo, faciales, masajes, peinado y maquillaje en dos espacios pensados para ti.
          </p>
        </div>
        <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {CATEGORIAS.map((c, i) => (
            <a
              key={c.id}
              href="#catalogo"
              className={`card card-hover anim-in group relative overflow-hidden p-5 ${i % 4 === 1 || i % 4 === 3 ? "lg:translate-y-6" : ""}`}
            >
              <span className={`hex absolute -right-6 -top-6 h-24 w-28 opacity-60 tono-${c.tono}`} />
              <span className={`hex relative grid h-14 w-16 place-items-center text-2xl tono-${c.tono}`}>{c.emoji}</span>
              <p className="relative mt-4 font-bold">{c.id}</p>
              <p className="relative mt-1 text-xs leading-relaxed text-ciruela-suave">{c.resumen}</p>
              <p className="relative mt-3 text-xs font-bold text-rosa-600">{conteo(c.id)} servicios →</p>
            </a>
          ))}
        </div>
      </section>

      {/* ---------------- Catálogo con precios ---------------- */}
      <section id="catalogo" className="scroll-mt-20 bg-gradient-to-b from-transparent via-rosa-100/60 to-transparent py-20">
        <div className="mx-auto max-w-6xl px-5">
          <div className="mb-10 text-center">
            <p className="kicker">Precios</p>
            <h2 className="mt-3 text-3xl font-bold sm:text-4xl">Elige tu sucursal y consiéntete</h2>
            <p className="mt-3 text-sm text-ciruela-suave">Precios en pesos mexicanos. El costo final de diseños de uñas puede variar según largo y complejidad.</p>
          </div>
          <CatalogoExplorer />
        </div>
      </section>

      {/* ---------------- Propuesta ---------------- */}
      <section id="nosotras" className="scroll-mt-20 px-5 py-20">
        <div className="panal-bg-oro relative mx-auto max-w-6xl overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-[#5e1732] via-[#8c2149] to-[#b52a5f] p-8 text-white shadow-2xl sm:p-14">
          <div className="absolute -right-20 -top-20 opacity-20">
            <HexBee size={360} />
          </div>
          <div className="relative grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-miel-200">Belleza como amor propio</p>
              <h2 className="mt-4 text-3xl font-bold leading-tight sm:text-5xl">
                No solo se trata de verse bien,{" "}
                <span className="script texto-oro text-5xl sm:text-7xl">sino de sentirse bien</span>
              </h2>
              <p className="mt-6 max-w-xl leading-relaxed text-white/80">
                CandyBee es dulce como su nombre: un espacio tranquilo y seguro, con atención totalmente personalizada, donde cada detalle está pensado para que salgas sintiéndote tú.
              </p>
              <Link href="/reservar" className="btn-oro mt-8 px-7 py-3.5">
                Reserva tu momento <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { i: <Heart className="h-5 w-5" />, t: "Atención personalizada", d: "Escuchamos lo que quieres antes de empezar." },
                { i: <ShieldCheck className="h-5 w-5" />, t: "Espacio seguro", d: "Higiene y calma en cada cabina." },
                { i: <Sparkles className="h-5 w-5" />, t: "Detalle en todo", d: "Del diseño de cejas al último brillo." },
                { i: <CalendarHeart className="h-5 w-5" />, t: "Reserva en línea", d: "Aparta tu cita con un anticipo." },
              ].map((b) => (
                <div key={b.t} className="rounded-3xl bg-white/10 p-5 ring-1 ring-white/15 backdrop-blur">
                  <HexIcon tono="miel" size={42}>{b.i}</HexIcon>
                  <p className="mt-3 font-bold">{b.t}</p>
                  <p className="mt-1 text-xs leading-relaxed text-white/70">{b.d}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- Sucursales ---------------- */}
      <section id="sucursales" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-16">
        <div className="mb-10 text-center">
          <p className="kicker">Visítanos</p>
          <h2 className="mt-3 text-3xl font-bold sm:text-4xl">Dos panales, un mismo cariño</h2>
          <SeparadorPanal className="mt-5" />
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          {SUCURSALES.map((s, i) => (
            <article key={s.id} className="card card-hover relative overflow-hidden p-7 sm:p-9">
              <span className={`hex absolute -right-10 -top-10 h-44 w-48 ${i ? "tono-lila" : "tono-rosa"} opacity-70`} />
              <span className="hex absolute right-16 top-24 h-12 w-14 opacity-80" style={{ background: "var(--oro)" }} />
              <div className="relative">
                <p className="kicker">{s.colonia}</p>
                <h3 className="mt-2 text-2xl font-bold">{s.nombre}</h3>
                <p className="mt-2 text-sm text-ciruela-suave">{s.enfoque}</p>
                <div className="mt-6 space-y-4 text-sm">
                  <p className="flex gap-3">
                    <HexIcon size={34}><MapPin className="h-4 w-4" /></HexIcon>
                    <span className="pt-1.5">
                      {s.direccion}
                      {s.referencia && <span className="block text-xs text-ciruela-suave">{s.referencia}</span>}
                    </span>
                  </p>
                  <div className="flex gap-3">
                    <HexIcon size={34}><Clock className="h-4 w-4" /></HexIcon>
                    <ul className="space-y-1 pt-1.5">
                      {s.horario.map((h) => (
                        <li key={h.dia} className="flex gap-3">
                          <span className="w-40 text-ciruela-suave">{h.dia}</span>
                          <span className={`font-bold ${h.horas === "Cerrado" ? "text-rosa-400" : ""}`}>{h.horas}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div className="mt-7 flex flex-wrap gap-3">
                  <Link href={`/reservar?sucursal=${s.id}`} className="btn-rosa px-5 py-2.5 text-sm">
                    Agendar en {s.colonia}
                  </Link>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.direccion)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-blanco px-5 py-2.5 text-sm"
                  >
                    <MapPin className="h-4 w-4" /> Cómo llegar
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ---------------- Promos ---------------- */}
      <section className="mx-auto max-w-7xl px-5 py-12">
        <div className="grid gap-5 md:grid-cols-3">
          {[
            { t: "Combo consentida", d: "Manicura + pedicura + calcio + gelish. Pregunta por el precio vigente por WhatsApp.", e: "💅", tono: "rosa" },
            { t: "Keratina con descuento", d: "Promoción de temporada en keratina. Consulta disponibilidad.", e: "💇‍♀️", tono: "miel" },
            { t: "Day Spa de cumpleaños", d: "1 h 30 min de experiencia para celebrarte. $900 en CandyBee Spa.", e: "🎀", tono: "lila" },
          ].map((p) => (
            <div key={p.t} className={`card-hover relative overflow-hidden rounded-[1.75rem] p-6 tono-${p.tono}`}>
              <span className="hex absolute -bottom-6 -right-4 h-24 w-28 bg-white/50" />
              <Gift className="h-5 w-5 text-rosa-600" />
              <p className="mt-3 text-lg font-bold">
                {p.e} {p.t}
              </p>
              <p className="mt-1 text-sm text-ciruela-suave">{p.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------------- Contacto ---------------- */}
      <section id="contacto" className="scroll-mt-20 px-5 pb-16 pt-10">
        <div className="card relative mx-auto max-w-5xl overflow-hidden p-8 text-center sm:p-12">
          <div className="panal-bg absolute inset-0 opacity-70" />
          <div className="relative">
            <div className="mx-auto w-fit"><HexBee size={64} /></div>
            <h2 className="mt-4 text-3xl font-bold">
              Te esperamos con <span className="script texto-oro text-5xl">mucho cariño</span>
            </h2>
            <p className="mt-3 text-ciruela-suave">Agenda en línea o escríbenos; respondemos por WhatsApp.</p>
            <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <a href={NEGOCIO.whatsapp} target="_blank" rel="noopener noreferrer" className="btn-blanco justify-start px-5 py-3 text-sm">
                <WhatsAppIcon /> {NEGOCIO.telefono}
              </a>
              <a href={NEGOCIO.instagramUrl} target="_blank" rel="noopener noreferrer" className="btn-blanco justify-start px-5 py-3 text-sm">
                <InstagramIcon /> {NEGOCIO.instagram}
              </a>
              <a href={`mailto:${NEGOCIO.correo}`} className="btn-blanco justify-start px-5 py-3 text-sm">
                <Mail className="h-4 w-4" /> Correo
              </a>
              <a href={NEGOCIO.linktree} target="_blank" rel="noopener noreferrer" className="btn-blanco justify-start px-5 py-3 text-sm">
                <FacebookIcon /> Más enlaces
              </a>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-rosa-100 bg-white/70 px-5 py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 text-sm text-ciruela-suave md:flex-row">
          <Logo className="h-12 w-auto" />
          <p className="text-center">
            © {new Date().getFullYear()} CandyBee Studio · Salón de belleza y spa · Ciudad de México
          </p>
          <p className="flex items-center gap-2">
            <Phone className="h-4 w-4" /> {NEGOCIO.telefono}
          </p>
        </div>
      </footer>
    </main>
  );
}

/** Composición de panal: logotipo al centro, categorías en las celdas. */
function Panal() {
  // Coordenadas en % de un panal de 7 celdas (centro + anillo)
  const celdas = [
    { x: 50, y: 50, centro: true },
    { x: 50, y: 15, e: "💅", t: "Uñas", tono: "rosa" },
    { x: 81, y: 32.5, e: "👁️", t: "Pestañas", tono: "lila" },
    { x: 81, y: 67.5, e: "🌸", t: "Faciales", tono: "durazno" },
    { x: 50, y: 85, e: "🪷", t: "Masajes", tono: "menta" },
    { x: 19, y: 67.5, e: "💄", t: "Maquillaje", tono: "rosa" },
    { x: 19, y: 32.5, e: "✨", t: "Láser", tono: "miel" },
  ];
  return (
    <div className="relative h-full w-full">
      {celdas.map((c, i) => (
        <div
          key={i}
          className="hex absolute -translate-x-1/2 -translate-y-1/2 p-[3px]"
          style={{
            left: `${c.x}%`,
            top: `${c.y}%`,
            width: c.centro ? "42%" : "32%",
            aspectRatio: "1.155",
            background: c.centro ? "var(--oro)" : "linear-gradient(135deg,#fff,#ffd0e1)",
          }}
        >
          <div
            className={`hex grid h-full w-full place-items-center text-center ${c.centro ? "brillo" : `tono-${c.tono}`}`}
            style={c.centro ? { background: "radial-gradient(circle at 30% 25%, #8c2149, #4b2236 70%)" } : undefined}
          >
            {c.centro ? (
              <Logo className="w-[86%]" />
            ) : (
              <div>
                <span className="block text-3xl sm:text-4xl">{c.e}</span>
                <span className="mt-1 block text-xs font-bold text-rosa-800 sm:text-sm">{c.t}</span>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
