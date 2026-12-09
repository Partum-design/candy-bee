# Integraciones de CandyBee

El panel `/dashboard/integraciones` muestra el estado de cada conexión leyendo
`/api/integraciones/estado`, que solo informa si cada variable de entorno existe
(nunca su valor). Sin credenciales todo sigue funcionando en modo demostración.

## Pagos en línea (anticipo)

Flujo: `/reservar` → la clienta elige **Tarjeta (Stripe)**, **Mercado Pago** o
**En sucursal** → `POST /api/pagos/checkout` → redirección a la pasarela →
regreso a `/cita/<id>?pago=ok` con el pase QR.

| Proveedor | Variables | Webhook |
|---|---|---|
| Stripe Checkout | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | `https://<dominio>/api/webhooks/stripe` (evento `checkout.session.completed`) |
| Mercado Pago Checkout Pro | `MERCADOPAGO_ACCESS_TOKEN` | Se registra solo en cada preferencia: `/api/webhooks/mercadopago` |

- Se usan las APIs REST oficiales con `fetch` (sin SDK).
- El webhook de Stripe verifica la firma HMAC-SHA256 con tolerancia de 5 min.
- El de Mercado Pago no confía en la notificación: consulta el pago a la API.
- Pendiente para la fase con base de datos: marcar la cita como pagada en el webhook.

## Google Calendar

- **Ya funciona sin credenciales:** desde el pase, la clienta agrega su cita a
  Google Calendar (enlace `calendar.google.com/calendar/render`), Apple (archivo
  `.ics` con recordatorio 2 h antes) u Outlook.
- **Sincronización de la agenda del equipo** (siguiente fase, requiere base de
  datos para guardar los tokens): OAuth 2.0 con scope `calendar.events`,
  `access_type=offline`, refresh token cifrado con AES-256-GCM
  (`OAUTH_TOKEN_ENCRYPTION_KEY`), canal push `events/watch` renovado por cron.
  El diseño completo está en `BarberByPartum/docs/INTEGRACION_CALENDARIOS_OAUTH.md`.

## Pase de cita con QR

- El QR lleva `/cita/<id>?d=<token>`. El token trae los datos mínimos para que el
  pase se vea en cualquier teléfono durante la fase sin base de datos. Con base
  de datos se cambia por una firma HMAC y el pase se lee del servidor.
- La clienta puede confirmar asistencia, cancelar, compartir y agregar al calendario.
- Recepción escanea en `/dashboard/escaner` (cámara con `BarcodeDetector` nativo
  o `jsQR` como respaldo, o folio/teléfono a mano): la cita pasa a **asistida**,
  se guarda la hora de llegada y se suma el sello.

## Tarjeta de fidelidad

- `/tarjeta`: la clienta entra con su teléfono o código `CB-XXX-XXX`.
- Sellos = visitas asistidas (+1 de bienvenida si está activo). Al llegar a
  `lealtadVisitas` gana `lealtadDescuento`% de descuento; se canjea desde el
  escáner o la ficha de la clienta.
- Niveles: Abejita, Panal de Oro (10 visitas) y Abeja Reina (25).
