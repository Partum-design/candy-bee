# CandyBee Studio · Sitio + Panel de administración

Sitio público del negocio y panal de administración para **CandyBee Studio**
(salón de belleza y spa en CDMX, sucursales Roma Sur e Hipódromo), construido con
**Next.js 15 (App Router)** + **Tailwind CSS 4** y desplegado en **Vercel**.

Identidad visual **"Panal Rosa"**: rosa como color dominante, dorado miel del
logotipo como acento y el hexágono del panal como forma recurrente (insignias,
iconos, avatares, pasos de reserva, horarios y texturas de fondo).

## Fase actual: diseño (sin base de datos)

Todo el producto es navegable y editable. Los datos viven en `localStorage`
(`src/lib/store.ts`). El **catálogo de 93 servicios, sucursales, horarios y
contacto son reales** (investigación de AgendaPro y Facebook, 9 dic 2026, en
`src/lib/catalogo.ts`). Clientas, equipo, inventario, gastos y citas son **datos
de ejemplo**.

| Ruta | Qué es |
|---|---|
| `/` | Página principal del negocio: hero con panal, categorías, catálogo con precios por sucursal, propuesta, sucursales, promos y contacto |
| `/reservar` | Reserva en línea en 4 pasos con anticipo por **Stripe** o **Mercado Pago** (o pago en sucursal) y pase con QR al confirmar |
| `/cita/[id]` | Pase digital de la cita: QR para recepción, confirmar/cancelar, agregar a Google/Apple/Outlook, compartir |
| `/tarjeta` | Tarjeta de fidelidad digital: sellos en panal, niveles, QR de socia, próxima cita e historial |
| `/login` | Acceso al panel (modo demo: Dueña o Recepción) |
| `/dashboard` | Panel: ingresos del mes, próxima cita, KPIs, ingresos por categoría, gráfica 30 días, top servicios, agenda de hoy, producción del equipo y alertas |
| `/dashboard/agenda` | Vista **Día** por especialista (línea de hora actual), **Semana** en columnas por día y **Lista**; detalle con pase QR, registro de llegada y envío por WhatsApp |
| `/dashboard/escaner` | Escáner QR de recepción: registra llegada + sello, o lee la tarjeta y canjea premios |
| `/dashboard/integraciones` | Estado de Stripe, Mercado Pago, Google Calendar, WhatsApp y GA4 con las variables que faltan |
| `/dashboard/clientas` | CRM: segmentos (VIP, frecuentes, nuevas, en riesgo, cumpleañeras), ficha 360, lealtad, historial |
| `/dashboard/servicios` | Catálogo editable (precio, duración, descripción, visible/oculto). Se refleja en el sitio |
| `/dashboard/equipo` | Especialistas, especialidades, comisiones y producción |
| `/dashboard/inventario` | Existencias por sucursal, mínimos, valor de almacén y compra sugerida |
| `/dashboard/caja` | Corte por periodo: ingresos por método, comisiones, gastos y utilidad |
| `/dashboard/marketing` | Promociones, origen de citas, mensajes de WhatsApp por segmento y datos por confirmar |
| `/dashboard/sucursales` | Comparativo Spa vs Studio |
| `/dashboard/configuracion` | Anticipo, recordatorios, lealtad, mensajes, reinicio de la demo |

El selector **Ambas sucursales / Studio / Spa** de la barra superior filtra todos los módulos.

## Marca

- Logotipo oficial redibujado en alta resolución en tres versiones: `public/logo-color.png`
  (abeja dorada + "CandyBee" rosa), `logo-oro.png` (fondos oscuros) y `logo-blanco.png`; el
  símbolo solo en `marca-*.png`.
- `AbejaAmigable` (SVG): la abeja del logotipo con color, ojitos y alas que aletean. Se usa en el
  preloader (se muestra una vez por sesión), el favicon y los estados vacíos.
- Iconos de línea (lucide) en lugar de emojis; fotos de servicios en `public/img` (Unsplash).

Integraciones y pagos: ver [`docs/INTEGRACIONES.md`](docs/INTEGRACIONES.md).

## Siguiente fase: base de datos

Los tipos de `src/lib/store.ts` ya son el esquema (`servicios`, `citas`, `clientas`,
`equipo`, `productos`, `gastos`, `promociones`, `config`). Al conectar la base solo
cambia la capa de `acciones` y `useStore`; las pantallas no se tocan.

## Datos por confirmar con el negocio

- WhatsApp: 56 4109 9654 (AgendaPro) vs 56 6628 5462 / 55 7845 3844 (Facebook).
- Valoración láser: "Gratis" vs "$300 reembolsables".
- Combo de Facebook: $730 vs $830.
- No hay política de cancelación publicada.

## Desarrollo

```bash
npm install
npm run dev
```
