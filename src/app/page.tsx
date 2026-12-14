import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Clock, MapPin } from "lucide-react";
import { CATEGORIAS, NEGOCIO, SERVICIOS, SUCURSALES, type Categoria } from "@/lib/catalogo";
import { CatalogoExplorer } from "@/components/landing/CatalogoExplorer";
import { SeccionLealtad } from "@/components/landing/SeccionLealtad";
import { Cabecera } from "@/components/landing/Cabecera";
import { Contador, Revelar, TituloAnimado, TrazoVuelo } from "@/components/ui/Revelar";
import { AmexMark, MastercardMark, MercadoPagoMark, StripeMark, VisaMark } from "@/components/pagos/Marcas";
import { FOTO_CATEGORIA, IconoCategoria, InstagramIcon, Logo, Marca, Simbolo, WhatsAppIcon } from "@/components/marca";

const conteo = (cat: string) => SERVICIOS.filter((s) => s.categoria === cat).length;

export default function Home() {
  return (
    <>
      <Cabecera />
      <main className="overflow-x-clip bg-[#fcf3f4]">
        {/* ================= Hero ================= */}
        <section className="relative isolate overflow-hidden pt-28 sm:pt-32">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(70%_60%_at_85%_30%,#ffd9e6_0%,transparent_60%),radial-gradient(50%_50%_at_10%_90%,#fbe7c8_0%,transparent_65%)]" />
          <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 pb-20 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:pb-28">
            <div className="text-center lg:text-left">
              <p className="hero-in etiqueta-seccion justify-center lg:justify-start" style={{ ["--d" as string]: "0ms" }}>
                Salón de belleza y spa · CDMX
              </p>
              <h1 className="hero-in mt-8" style={{ ["--d" as string]: "120ms" }}>
                <span className="sr-only">Studio CandyBee</span>
                <Logo className="mx-auto h-auto w-full max-w-[520px] lg:mx-0" alt="" />
              </h1>
              <p
                className="hero-in titular mt-10 text-[clamp(2.4rem,5vw,4rem)] text-noche"
                style={{ ["--d" as string]: "260ms" }}
              >
                ¡Ponte linda <em>para ti!</em>
              </p>
              <p className="hero-in entrada mx-auto mt-5 lg:mx-0" style={{ ["--d" as string]: "360ms" }}>
                Uñas, pestañas, láser de diodo, faciales, masajes, peinado y maquillaje. Dos espacios tranquilos en Roma Sur e
                Hipódromo, con atención hecha a tu medida.
              </p>
              <div
                className="hero-in mt-9 flex flex-wrap items-center justify-center gap-x-7 gap-y-4 lg:justify-start"
                style={{ ["--d" as string]: "460ms" }}
              >
                <Link href="/reservar" className="btn-noche px-7 py-4">
                  Agendar mi cita <ArrowRight className="h-4 w-4" />
                </Link>
                <a href={NEGOCIO.whatsapp} target="_blank" rel="noopener noreferrer" className="enlace text-noche">
                  <WhatsAppIcon className="h-4 w-4 text-rosa-600" /> Escríbenos por WhatsApp
                </a>
              </div>
              <dl
                className="hero-in mx-auto mt-14 grid max-w-md grid-cols-3 divide-x divide-ciruela/10 border-t border-ciruela/10 pt-6 lg:mx-0"
                style={{ ["--d" as string]: "560ms" }}
              >
                {[
                  { n: <Contador hasta={SERVICIOS.length} />, l: "servicios" },
                  { n: <Contador hasta={2} />, l: "sucursales" },
                  { n: <Contador hasta={1.6} decimales={1} sufijo=" mil" />, l: "seguidoras" },
                ].map((d) => (
                  <div key={d.l} className="px-3 text-center first:pl-0 lg:text-left [&:not(:first-child)]:lg:pl-6">
                    <dt className="sr-only">{d.l}</dt>
                    <dd className="cifra text-4xl text-noche">{d.n}</dd>
                    <dd className="mt-1.5 text-xs font-medium text-ciruela-suave">{d.l}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="hero-in relative mx-auto aspect-square w-full max-w-[560px]" style={{ ["--d" as string]: "200ms" }}>
              <TrazoVuelo
                className="absolute -right-6 -top-10 hidden w-[62%] sm:block"
                viewBox="0 0 300 200"
                d="M10 190 C 60 120, 40 60, 110 70 S 190 150, 220 90 S 250 20, 290 14"
                duracion={3.2}
              />
              <Panal />
            </div>
          </div>
        </section>

        {/* ================= Cinta de servicios ================= */}
        <div className="overflow-hidden border-y border-ciruela/10 bg-white py-5" aria-hidden>
          <div className="cinta-servicios">
            {[0, 1].map((k) => (
              <div key={k} className="flex items-center gap-10 pr-10">
                {["Uñas", "Pestañas y cejas", "Láser de diodo", "Faciales", "Masajes", "Peinado", "Maquillaje", "Day Spa", "Despigmentación"].map((t) => (
                  <span key={t} className="flex items-center gap-10">
                    <span className="titular whitespace-nowrap text-3xl italic text-noche sm:text-4xl">{t}</span>
                    <span className="hex-punto" />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* ================= Servicios ================= */}
        <section id="servicios" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-24 sm:px-8 lg:py-32">
          <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <Revelar>
                <p className="etiqueta-seccion">
                  <b>01</b> Servicios
                </p>
              </Revelar>
              <TituloAnimado className="mt-5 text-[clamp(2.6rem,6vw,5rem)] text-noche" partes={["Todo lo que te hace", "sentir", { em: "dulce" }]} />
            </div>
            <Revelar retraso={150}>
              <p className="entrada lg:max-w-sm">
                Del diseño de cejas al último brillo: elige un tratamiento o arma tu propio momento de spa.
              </p>
            </Revelar>
          </div>

          <div className="mt-16 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-5 lg:grid-cols-4">
            {DESTACADAS.map((d, i) => {
              const c = CATEGORIAS.find((x) => x.id === d.id)!;
              return (
                <Revelar key={c.id} retraso={(i % 4) * 90} className={i % 2 ? "lg:mt-14" : ""}>
                  <a href="#catalogo" className="servicio-card group block">
                    <div className="relative aspect-[4/5] overflow-hidden rounded-[1.5rem]">
                      <Image src={d.foto} alt={d.alt} fill sizes="(min-width:1024px) 25vw, (min-width:640px) 50vw, 100vw" className="object-cover" />
                      <span className="servicio-flecha absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-white text-noche">
                        <ArrowUpRight className="h-5 w-5" />
                      </span>
                    </div>
                    <div className="mt-4 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-3">
                      <h3 className="titular text-[1.5rem] text-noche sm:text-[1.9rem]">{d.titulo}</h3>
                      <span className="text-xs font-medium text-ciruela-suave">{conteo(c.id)} servicios</span>
                    </div>
                    <p className="mt-1.5 hidden text-sm leading-relaxed text-ciruela-suave sm:block">{c.resumen}</p>
                  </a>
                </Revelar>
              );
            })}
          </div>

          <Revelar className="mt-16 border-t border-ciruela/10 pt-8">
            <p className="text-sm text-ciruela-suave">
              También:{" "}
              {CATEGORIAS.filter((c) => !DESTACADAS.some((d) => d.id === c.id)).map((c, i, arr) => (
                <span key={c.id}>
                  <a href="#catalogo" className="font-semibold text-noche underline decoration-rosa-300 underline-offset-4 transition-colors hover:text-rosa-600">
                    {c.id}
                  </a>
                  {i < arr.length - 1 ? ", " : "."}
                </span>
              ))}
            </p>
          </Revelar>
        </section>

        {/* ================= Catálogo con precios ================= */}
        <section id="catalogo" className="scroll-mt-20 bg-white py-24 lg:py-32">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="mb-12 grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
              <div>
                <Revelar>
                  <p className="etiqueta-seccion">
                    <b>02</b> Precios
                  </p>
                </Revelar>
                <TituloAnimado className="mt-5 text-[clamp(2.4rem,5vw,4.2rem)] text-noche" partes={["Elige tu sucursal y", { em: "consiéntete" }]} />
              </div>
              <Revelar retraso={150}>
                <p className="max-w-xs text-sm leading-relaxed text-ciruela-suave">
                  Precios en pesos mexicanos. Los diseños de uñas pueden variar según largo y complejidad.
                </p>
              </Revelar>
            </div>
            <CatalogoExplorer />
          </div>
        </section>

        {/* ================= Nosotras ================= */}
        <section id="nosotras" className="sobre-oscuro panal-bg-oro relative scroll-mt-20 overflow-hidden bg-noche py-24 text-white lg:py-36">
          <div className="pointer-events-none absolute -right-24 top-1/2 hidden -translate-y-1/2 opacity-[0.07] lg:block">
            <Marca variante="oro" className="h-[640px] w-auto" />
          </div>
          <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
            <Revelar>
              <p className="etiqueta-seccion">
                <b>03</b> Nosotras
              </p>
            </Revelar>
            <TituloAnimado
              className="mt-6 max-w-5xl text-[clamp(2.6rem,6.4vw,5.6rem)]"
              partes={["No solo se trata de verse bien,", { em: "sino de sentirse bien." }]}
            />
            <div className="mt-16 grid gap-14 lg:grid-cols-[1fr_1.3fr]">
              <Revelar>
                <p className="max-w-md text-lg leading-relaxed text-white/75">
                  CandyBee es dulce como su nombre: un espacio tranquilo y seguro, con atención totalmente personalizada, donde cada
                  detalle está pensado para que salgas sintiéndote tú.
                </p>
                <Link href="/reservar" className="mt-9 inline-flex items-center gap-3 rounded-full bg-[#f3d48a] px-7 py-4 font-semibold text-noche transition-colors hover:bg-white">
                  Reserva tu momento <ArrowRight className="h-4 w-4" />
                </Link>
              </Revelar>
              <ol className="grid gap-x-10 sm:grid-cols-2">
                {[
                  { t: "Atención personalizada", d: "Escuchamos lo que quieres antes de empezar." },
                  { t: "Espacio seguro", d: "Higiene impecable y calma en cada cabina." },
                  { t: "Detalle en todo", d: "Del diseño de cejas al último brillo." },
                  { t: "Reserva en línea", d: "Aparta tu cita con un anticipo, sin llamadas." },
                ].map((b, i) => (
                  <Revelar key={b.t} retraso={i * 90}>
                    <li className="border-t border-white/15 py-6">
                      <span className="cifra text-lg italic text-[#f3d48a]">{String(i + 1).padStart(2, "0")}</span>
                      <p className="mt-3 text-lg font-semibold">{b.t}</p>
                      <p className="mt-1 text-sm leading-relaxed text-white/65">{b.d}</p>
                    </li>
                  </Revelar>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* ================= Sucursales ================= */}
        <section id="sucursales" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-24 sm:px-8 lg:py-32">
          <Revelar>
            <p className="etiqueta-seccion">
              <b>04</b> Visítanos
            </p>
          </Revelar>
          <TituloAnimado className="mt-5 text-[clamp(2.4rem,5.4vw,4.6rem)] text-noche" partes={["Dos panales,", { em: "un mismo cariño" }]} />

          <div className="mt-14 grid gap-6 lg:grid-cols-2">
            {SUCURSALES.map((s, i) => (
              <Revelar key={s.id} retraso={i * 120}>
                <article className="group relative h-full overflow-hidden rounded-[2rem] bg-white p-8 ring-1 ring-ciruela/[0.07] transition-shadow duration-500 hover:shadow-[0_30px_60px_-30px_rgba(94,23,50,0.35)] sm:p-10">
                  <div className="flex items-start justify-between gap-6">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-rosa-600">{s.colonia}</p>
                      <h3 className="titular mt-3 text-4xl text-noche sm:text-5xl">{s.nombre}</h3>
                    </div>
                    <span className="cifra text-5xl italic text-miel-300">{String(i + 1).padStart(2, "0")}</span>
                  </div>
                  <p className="mt-4 max-w-md text-ciruela-suave">{s.enfoque}</p>

                  <div className="mt-8 grid gap-6 border-t border-ciruela/10 pt-7 text-sm sm:grid-cols-2">
                    <div>
                      <p className="flex items-center gap-2 font-semibold text-noche">
                        <MapPin className="h-4 w-4 text-rosa-500" /> Dirección
                      </p>
                      <p className="mt-2 leading-relaxed text-ciruela-suave">
                        {s.direccion}
                        {s.referencia && <span className="mt-1 block text-xs">{s.referencia}</span>}
                      </p>
                    </div>
                    <div>
                      <p className="flex items-center gap-2 font-semibold text-noche">
                        <Clock className="h-4 w-4 text-rosa-500" /> Horario
                      </p>
                      <dl className="mt-2 space-y-1">
                        {s.horario.map((h) => (
                          <div key={h.dia} className="flex justify-between gap-4">
                            <dt className="text-ciruela-suave">{h.dia}</dt>
                            <dd className={`font-semibold tabular-nums ${h.horas === "Cerrado" ? "text-rosa-400" : "text-noche"}`}>{h.horas}</dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  </div>

                  <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
                    <Link href={`/reservar?sucursal=${s.id}`} className="btn-noche px-6 py-3 text-sm">
                      Agendar en {s.colonia} <ArrowRight className="h-4 w-4" />
                    </Link>
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.direccion)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="enlace text-sm text-noche"
                    >
                      Cómo llegar <ArrowUpRight className="h-4 w-4" />
                    </a>
                  </div>
                </article>
              </Revelar>
            ))}
          </div>
        </section>

        {/* ================= Tarjeta de fidelidad ================= */}
        <SeccionLealtad />

        {/* ================= Promociones ================= */}
        <section className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <Revelar>
                <p className="etiqueta-seccion">
                  <b>06</b> De temporada
                </p>
              </Revelar>
              <TituloAnimado className="mt-5 text-[clamp(2.2rem,4.6vw,3.8rem)] text-noche" partes={["Pretextos para", { em: "consentirte" }]} />
            </div>
            <a href={NEGOCIO.whatsapp} target="_blank" rel="noopener noreferrer" className="enlace text-sm text-noche">
              Pregunta por precios vigentes <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {[
              { t: "Combo consentida", d: "Manicura, pedicura, calcio y gelish en una sola visita.", foto: "/img/unas.jpg" },
              { t: "Keratina", d: "Precio especial de temporada. Consulta disponibilidad.", foto: "/img/cabello-2.jpg" },
              { t: "Day Spa de cumpleaños", d: "Hora y media para celebrarte. $900 en CandyBee Spa.", foto: "/img/spa.jpg" },
            ].map((p, i) => (
              <Revelar key={p.t} tipo="img" retraso={i * 120}>
                <article className="servicio-card group relative h-[26rem] overflow-hidden rounded-[1.5rem] text-white">
                  <Image src={p.foto} alt="" fill sizes="(min-width:768px) 33vw, 100vw" className="object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#3b1427]/90 via-[#3b1427]/25 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-7">
                    <h3 className="titular text-4xl">{p.t}</h3>
                    <p className="mt-2 max-w-xs text-sm leading-relaxed text-white/80">{p.d}</p>
                  </div>
                </article>
              </Revelar>
            ))}
          </div>
        </section>

        {/* ================= Contacto ================= */}
        <section id="contacto" className="scroll-mt-20 px-5 pb-24 sm:px-8">
          <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2.5rem] bg-rosa-100 px-6 py-20 text-center sm:px-12 lg:py-28">
            <TrazoVuelo
              className="absolute left-0 top-6 w-[45%] opacity-80"
              viewBox="0 0 400 160"
              d="M0 120 C 80 150, 120 40, 200 60 S 320 140, 390 30"
            />
            <Revelar>
              <Simbolo size={68} variante="oro-oscuro" className="mx-auto" animada />
            </Revelar>
            <TituloAnimado
              className="mx-auto mt-8 max-w-4xl text-[clamp(2.6rem,6vw,5.2rem)] text-noche"
              partes={["Te esperamos con", { em: "mucho cariño" }]}
            />
            <Revelar retraso={150}>
              <p className="entrada mx-auto mt-6">Agenda en línea en un minuto o escríbenos: respondemos por WhatsApp.</p>
              <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
                <Link href="/reservar" className="btn-noche px-8 py-4">
                  Agendar mi cita <ArrowRight className="h-4 w-4" />
                </Link>
                <a href={NEGOCIO.whatsapp} target="_blank" rel="noopener noreferrer" className="btn-claro bg-white/60 px-7 py-4">
                  <WhatsAppIcon className="h-4 w-4 text-rosa-600" /> {NEGOCIO.telefono}
                </a>
              </div>
            </Revelar>
          </div>
        </section>
      </main>

      {/* ================= Pie ================= */}
      <footer className="bg-noche text-white/75">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
          <div>
            <Logo variante="oro" className="h-24 w-auto" />
            <p className="mt-6 max-w-xs text-sm leading-relaxed">Salón de belleza y spa en la Ciudad de México. ¡Ponte linda para ti!</p>
          </div>
          {SUCURSALES.map((s) => (
            <div key={s.id} className="text-sm">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#f8e2a6]">{s.nombre}</p>
              <p className="mt-3 leading-relaxed">{s.direccion}</p>
              <ul className="mt-3 space-y-0.5 text-white/55">
                {s.horario.map((h) => (
                  <li key={h.dia}>
                    {h.dia}: {h.horas}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="text-sm">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#f8e2a6]">Contacto</p>
            <ul className="mt-3 space-y-2.5">
              <li>
                <a href={NEGOCIO.whatsapp} target="_blank" rel="noopener noreferrer" className="enlace hover:text-white">
                  <WhatsAppIcon /> {NEGOCIO.telefono}
                </a>
              </li>
              <li>
                <a href={NEGOCIO.instagramUrl} target="_blank" rel="noopener noreferrer" className="enlace hover:text-white">
                  <InstagramIcon /> {NEGOCIO.instagram}
                </a>
              </li>
              <li>
                <a href={`mailto:${NEGOCIO.correo}`} className="enlace hover:text-white">
                  {NEGOCIO.correo}
                </a>
              </li>
              <li>
                <Link href="/tarjeta" className="enlace hover:text-white">
                  Mi tarjeta CandyBee
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 py-6 text-xs text-white/50 sm:flex-row sm:px-8">
            <p>© {new Date().getFullYear()} Studio CandyBee · Ciudad de México</p>
            <div className="flex items-center gap-4 opacity-80">
              <span>Anticipos seguros con</span>
              <VisaMark className="h-3 w-auto" />
              <MastercardMark compact className="h-4 w-auto" />
              <AmexMark className="h-4 w-4" />
              <StripeMark compact className="h-4 w-4" />
              <MercadoPagoMark compact className="h-4 w-auto" />
            </div>
            <Link href="/login" className="hover:text-white">
              Acceso al panel
            </Link>
          </div>
        </div>
      </footer>
    </>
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

/** Composición de panal: símbolo oficial al centro y fotos de servicios en las celdas. */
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
          className="panal-celda hex group absolute -translate-x-1/2 -translate-y-1/2 p-[2px] transition-transform duration-500 hover:z-10 hover:scale-[1.04]"
          style={{
            left: `${c.x}%`,
            top: `${c.y}%`,
            width: c.centro ? "40%" : "32%",
            aspectRatio: "1.155",
            background: "var(--oro)",
            ["--d" as string]: `${300 + i * 90}ms`,
          }}
        >
          {c.centro ? (
            <div className="hex grid h-full w-full place-items-center bg-noche">
              <Marca variante="oro" className="w-[58%]" />
            </div>
          ) : (
            <div className="hex-foto h-full w-full">
              <Image src={c.foto!} alt={c.t!} fill sizes="200px" className="object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#3b1427]/80 via-[#3b1427]/10 to-transparent" />
              <span className="absolute inset-x-0 bottom-[17%] flex flex-col items-center gap-1 text-white">
                <IconoCategoria categoria={c.cat!} className="h-4 w-4 opacity-90" />
                <span className="titular text-base sm:text-xl">{c.t}</span>
              </span>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
