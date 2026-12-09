import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarHeart, Clock, Crown, Heart, MapPin, Phone, QrCode, ShieldCheck, Sparkles, Mail, Gift, Scissors, Star } from "lucide-react";
import { CATEGORIAS, NEGOCIO, SERVICIOS, SUCURSALES, type Categoria } from "@/lib/catalogo";
import { CatalogoExplorer } from "@/components/landing/CatalogoExplorer";
import { SeccionLealtad } from "@/components/landing/SeccionLealtad";
import { Revelar } from "@/components/ui/Revelar";
import { AmexMark, GoogleMark, MastercardMark, MercadoPagoMark, StripeMark, VisaMark } from "@/components/pagos/Marcas";
import {
  AbejaAmigable,
  FOTO_CATEGORIA,
  FacebookIcon,
  HexIcon,
  IconoCategoria,
  InstagramIcon,
  Logo,
  Marca,
  PanalFlotante,
  SeparadorPanal,
  WhatsAppIcon,
} from "@/components/marca";

const conteo = (cat: string) => SERVICIOS.filter((s) => s.categoria === cat).length;

export default function Home() {
  return (
    <main className="overflow-x-hidden">
      {/* ---------------- Navegación ---------------- */}
      <header className="sticky top-0 z-40 border-b border-rosa-100/80 bg-white/80 backdrop-blur-lg">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-2">
          <Link href="/" className="flex items-center" aria-label="Inicio">
            <Logo className="h-14 w-auto sm:h-16" />
          </Link>
          <nav className="hidden items-center gap-7 text-sm font-semibold text-ciruela-suave lg:flex">
            <a href="#servicios" className="hover:text-rosa-600">Servicios</a>
            <a href="#catalogo" className="hover:text-rosa-600">Precios</a>
            <a href="#tarjeta" className="hover:text-rosa-600">Tarjeta</a>
            <a href="#sucursales" className="hover:text-rosa-600">Sucursales</a>
            <a href="#contacto" className="hover:text-rosa-600">Contacto</a>
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/tarjeta" className="hidden items-center gap-1.5 rounded-full px-3 py-2 text-sm font-bold text-ciruela-suave hover:bg-rosa-50 hover:text-rosa-600 sm:flex">
              <QrCode className="h-4 w-4" /> Mi tarjeta
            </Link>
            <Link href="/login" className="hidden text-sm font-bold text-ciruela-suave hover:text-rosa-600 md:block">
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
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 pb-20 pt-10 lg:grid-cols-[1fr_1.05fr] lg:pt-14">
          <div className="anim-in text-center lg:text-left">
            <span className="pill bg-white px-4 py-1.5 text-xs text-rosa-700 shadow-sm ring-1 ring-rosa-100">
              <Sparkles className="h-3.5 w-3.5" /> Salón de belleza y spa · CDMX
            </span>
            <h1 className="mt-6">
              <span className="sr-only">Studio CandyBee</span>
              <Logo className="mx-auto h-auto w-full max-w-[560px] drop-shadow-[0_18px_30px_rgba(181,42,95,0.18)] lg:mx-0" alt="" />
            </h1>
            <p className="mt-5 text-3xl font-bold leading-snug sm:text-4xl">
              <span className="script texto-oro text-5xl sm:text-6xl">¡Ponte linda</span> <span className="text-rosa-600">para ti!</span>
            </p>
            <p className="mx-auto mt-4 max-w-xl text-lg leading-relaxed text-ciruela-suave lg:mx-0">{NEGOCIO.propuesta}</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start">
              <Link href="/reservar" className="btn-rosa px-7 py-3.5">
                Agendar mi cita <ArrowRight className="h-4 w-4" />
              </Link>
              <a href={NEGOCIO.whatsapp} target="_blank" rel="noopener noreferrer" className="btn-blanco px-6 py-3.5">
                <WhatsAppIcon /> Escríbenos
              </a>
            </div>
            <dl className="mx-auto mt-10 grid max-w-md grid-cols-3 gap-3 lg:mx-0">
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

          {/* Panal de fotos alrededor del símbolo */}
          <div className="anim-in d2 relative mx-auto aspect-square w-full max-w-[580px]">
            <Panal />
            <div className="abeja-vuelo right-[6%] top-[4%] hidden sm:block">
              <AbejaAmigable size={64} animada conHexagono={false} />
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- Cinta de confianza ---------------- */}
      <div className="overflow-hidden border-y border-rosa-100 bg-white/70 py-4">
        <div className="cinta gap-12 text-sm font-bold text-ciruela-suave">
          {[0, 1].map((k) => (
            <div key={k} className="flex items-center gap-12 pr-12" aria-hidden={k === 1}>
              <span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-rosa-500" /> Anticipo seguro en línea</span>
              <span className="flex items-center gap-3"><VisaMark className="h-3.5 w-auto" /><MastercardMark compact className="h-5 w-auto" /><AmexMark className="h-5 w-5" /></span>
              <span className="flex items-center gap-2"><StripeMark compact className="h-5 w-5" /> Stripe</span>
              <span className="flex items-center gap-2"><MercadoPagoMark compact className="h-5 w-auto" /> Mercado Pago</span>
              <span className="flex items-center gap-2"><GoogleMark className="h-4 w-4" /> Agrega tu cita a Google Calendar</span>
              <span className="flex items-center gap-2"><QrCode className="h-4 w-4 text-rosa-500" /> Pase con QR</span>
              <span className="flex items-center gap-2"><Star className="h-4 w-4 text-miel-400" /> Tarjeta de fidelidad</span>
            </div>
          ))}
        </div>
      </div>

      {/* ---------------- Servicios (fotos) ---------------- */}
      <section id="servicios" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-20">
        <Revelar className="mx-auto max-w-2xl text-center">
          <p className="kicker">Nuestros servicios</p>
          <h2 className="mt-3 text-3xl font-bold sm:text-4xl">
            Todo lo que te hace sentir <span className="script texto-oro text-5xl sm:text-6xl">dulce</span>
          </h2>
          <SeparadorPanal className="mt-5" />
          <p className="mt-5 text-ciruela-suave">
            Manicura y pedicura, pestañas, depilación láser de diodo, faciales, masajes, peinado y maquillaje en dos espacios pensados para ti.
          </p>
        </Revelar>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {DESTACADAS.map((d, i) => {
            const c = CATEGORIAS.find((x) => x.id === d.id)!;
            return (
              <Revelar key={c.id} retraso={(i % 4) * 90}>
                <a href="#catalogo" className="card card-hover foto-zoom group block overflow-hidden">
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <Image src={d.foto} alt={d.alt} fill sizes="(min-width:1024px) 25vw, (min-width:640px) 50vw, 100vw" className="object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#5e1732]/60 via-transparent to-transparent" />
                    <span className="absolute bottom-3 left-3 pill bg-white/90 text-rosa-700">{conteo(c.id)} servicios</span>
                  </div>
                  <div className="relative px-5 pb-5 pt-7">
                    <span className="absolute -top-6 right-5">
                      <HexIcon tono="solido" size={50}><IconoCategoria categoria={c.id} className="h-5 w-5" /></HexIcon>
                    </span>
                    <p className="text-lg font-bold">{d.titulo}</p>
                    <p className="mt-1 text-xs leading-relaxed text-ciruela-suave">{c.resumen}</p>
                    <p className="mt-3 flex items-center gap-1 text-xs font-bold text-rosa-600">Ver precios <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" /></p>
                  </div>
                </a>
              </Revelar>
            );
          })}
        </div>
        <Revelar className="mt-8 flex flex-wrap justify-center gap-2">
          {CATEGORIAS.filter((c) => !DESTACADAS.some((d) => d.id === c.id)).map((c) => (
            <a key={c.id} href="#catalogo" className="chip">
              <IconoCategoria categoria={c.id} className="h-3.5 w-3.5 text-rosa-500" /> {c.id} <span className="opacity-60">{conteo(c.id)}</span>
            </a>
          ))}
        </Revelar>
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
          <div className="absolute -right-16 -top-16 opacity-15">
            <Marca variante="oro" className="h-[360px] w-auto" />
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

      {/* ---------------- Tarjeta de fidelidad ---------------- */}
      <SeccionLealtad />

      {/* ---------------- Promos ---------------- */}
      <section className="mx-auto max-w-7xl px-5 py-12">
        <div className="grid gap-5 md:grid-cols-3">
          {[
            { t: "Combo consentida", d: "Manicura + pedicura + calcio + gelish. Pregunta por el precio vigente por WhatsApp.", foto: "/img/unas.jpg", icono: <Sparkles className="h-4 w-4" /> },
            { t: "Keratina con descuento", d: "Promoción de temporada en keratina. Consulta disponibilidad.", foto: "/img/cabello-2.jpg", icono: <Scissors className="h-4 w-4" /> },
            { t: "Day Spa de cumpleaños", d: "1 h 30 min de experiencia para celebrarte. $900 en CandyBee Spa.", foto: "/img/spa.jpg", icono: <Crown className="h-4 w-4" /> },
          ].map((p, i) => (
            <Revelar key={p.t} retraso={i * 100}>
              <article className="foto-zoom group relative h-72 overflow-hidden rounded-[1.75rem] text-white shadow-lg">
                <Image src={p.foto} alt="" fill sizes="(min-width:768px) 33vw, 100vw" className="object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#4b2236]/90 via-[#8c2149]/35 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6">
                  <span className="pill bg-white/20 text-white ring-1 ring-white/30 backdrop-blur"><Gift className="h-3.5 w-3.5" /> Promoción</span>
                  <p className="mt-3 flex items-center gap-2 text-xl font-bold">{p.icono} {p.t}</p>
                  <p className="mt-1 text-sm text-white/80">{p.d}</p>
                </div>
              </article>
            </Revelar>
          ))}
        </div>
      </section>

      {/* ---------------- Contacto ---------------- */}
      <section id="contacto" className="scroll-mt-20 px-5 pb-16 pt-10">
        <div className="card relative mx-auto max-w-5xl overflow-hidden p-8 text-center sm:p-12">
          <div className="panal-bg absolute inset-0 opacity-70" />
          <div className="relative">
            <div className="mx-auto w-fit"><AbejaAmigable size={76} animada /></div>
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
          <Logo className="h-20 w-auto" />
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

const DESTACADAS: { id: Categoria; titulo: string; foto: string; alt: string }[] = [
  { id: "Manos", titulo: "Uñas", foto: "/img/unas.jpg", alt: "Manicura en tonos suaves" },
  { id: "Pestañas", titulo: "Pestañas y cejas", foto: "/img/pestanas.jpg", alt: "Diseño de cejas y pestañas" },
  { id: "Faciales", titulo: "Faciales", foto: "/img/facial.jpg", alt: "Tratamiento facial con mascarilla" },
  { id: "Masajes", titulo: "Masajes", foto: "/img/masaje.jpg", alt: "Masaje relajante con aceite" },
  { id: "Hair Artist", titulo: "Cabello", foto: "/img/cabello.jpg", alt: "Estilista secando el cabello" },
  { id: "Maquillaje", titulo: "Maquillaje", foto: "/img/maquillaje.jpg", alt: "Maquillaje profesional" },
  { id: "Depilación láser", titulo: "Láser de diodo", foto: "/img/facial-2.jpg", alt: "Cuidado de la piel" },
  { id: "Moldeo corporal", titulo: "Spa corporal", foto: "/img/piedras.jpg", alt: "Masaje con piedras calientes" },
];

/** Composición de panal: símbolo al centro y fotos de servicios en las celdas. */
function Panal() {
  const celdas: { x: number; y: number; centro?: boolean; foto?: string; t?: string; cat?: Categoria }[] = [
    { x: 50, y: 50, centro: true },
    { x: 50, y: 15, foto: FOTO_CATEGORIA.Manos, t: "Uñas", cat: "Manos" },
    { x: 81, y: 32.5, foto: FOTO_CATEGORIA.Pestañas, t: "Pestañas", cat: "Pestañas" },
    { x: 81, y: 67.5, foto: FOTO_CATEGORIA.Faciales, t: "Faciales", cat: "Faciales" },
    { x: 50, y: 85, foto: FOTO_CATEGORIA.Masajes, t: "Masajes", cat: "Masajes" },
    { x: 19, y: 67.5, foto: FOTO_CATEGORIA.Maquillaje, t: "Maquillaje", cat: "Maquillaje" },
    { x: 19, y: 32.5, foto: FOTO_CATEGORIA["Hair Artist"], t: "Cabello", cat: "Hair Artist" },
  ];
  return (
    <div className="relative h-full w-full">
      {celdas.map((c, i) => (
        <div
          key={i}
          className="hex group absolute -translate-x-1/2 -translate-y-1/2 p-[3px] transition-transform duration-500 hover:z-10 hover:scale-105"
          style={{
            left: `${c.x}%`,
            top: `${c.y}%`,
            width: c.centro ? "40%" : "32%",
            aspectRatio: "1.155",
            background: "var(--oro)",
            animation: `aparecer 0.8s ease ${0.2 + i * 0.1}s both`,
          }}
        >
          {c.centro ? (
            <div className="hex brillo grid h-full w-full place-items-center" style={{ background: "radial-gradient(circle at 30% 25%, #a8255a, #5e1732 70%)" }}>
              <Marca variante="oro" className="w-[62%]" />
            </div>
          ) : (
            <div className="hex-foto h-full w-full">
              <Image src={c.foto!} alt={c.t!} fill sizes="200px" className="object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#5e1732]/75 via-[#5e1732]/10 to-transparent" />
              <span className="absolute inset-x-0 bottom-[16%] flex flex-col items-center gap-1 text-white">
                <IconoCategoria categoria={c.cat!} className="h-4 w-4 sm:h-5 sm:w-5" />
                <span className="text-xs font-bold sm:text-sm">{c.t}</span>
              </span>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
