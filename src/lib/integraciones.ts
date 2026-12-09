// Catálogo de integraciones y las variables de entorno que necesita cada una.
// La ruta /api/integraciones/estado responde qué variables están definidas
// (nunca sus valores) para que el panel diga exactamente qué falta.

export type Integracion = {
  id: "stripe" | "mercadopago" | "google-calendar" | "whatsapp" | "google-analytics";
  nombre: string;
  grupo: "Cobros" | "Agenda" | "Mensajería" | "Marketing";
  descripcion: string;
  variables: string[];
  /** Funciona sin credenciales (p. ej. enlaces "Agregar a Google Calendar"). */
  sinCredenciales?: string;
};

export const INTEGRACIONES: Integracion[] = [
  {
    id: "stripe",
    nombre: "Stripe",
    grupo: "Cobros",
    descripcion: "Anticipo con tarjeta de crédito o débito (Visa, Mastercard, Amex) vía Stripe Checkout, con confirmación por webhook firmado.",
    variables: ["STRIPE_SECRET_KEY", "STRIPE_WEBHOOK_SECRET"],
  },
  {
    id: "mercadopago",
    nombre: "Mercado Pago",
    grupo: "Cobros",
    descripcion: "Anticipo con saldo de Mercado Pago, tarjetas locales, OXXO y SPEI mediante Checkout Pro.",
    variables: ["MERCADOPAGO_ACCESS_TOKEN"],
  },
  {
    id: "google-calendar",
    nombre: "Google Calendar",
    grupo: "Agenda",
    descripcion: "Las clientas agregan su cita a Google, Apple u Outlook desde el pase. La sincronización de la agenda de cada especialista usa OAuth 2.0.",
    variables: ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET", "OAUTH_TOKEN_ENCRYPTION_KEY"],
    sinCredenciales: "Agregar al calendario desde el pase de la clienta ya funciona.",
  },
  {
    id: "whatsapp",
    nombre: "WhatsApp Business",
    grupo: "Mensajería",
    descripcion: "Confirmación de cita con el enlace al pase QR y recordatorio automático antes de la cita (Cloud API de Meta).",
    variables: ["WHATSAPP_TOKEN", "WHATSAPP_PHONE_ID"],
    sinCredenciales: "Compartir el pase por WhatsApp con un clic ya funciona.",
  },
  {
    id: "google-analytics",
    nombre: "Google Analytics 4",
    grupo: "Marketing",
    descripcion: "Visitas del sitio, reservas iniciadas y completadas, y origen de cada clienta.",
    variables: ["NEXT_PUBLIC_GA_ID"],
  },
];
