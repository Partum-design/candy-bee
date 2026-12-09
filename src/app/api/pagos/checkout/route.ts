import { NextRequest, NextResponse } from "next/server";

// POST /api/pagos/checkout
// Crea la sesión de cobro del anticipo con el proveedor elegido y devuelve la
// URL a la que se redirige a la clienta. Sin credenciales responde
// { demo: true } y el sitio simula el pago (fase de diseño).
//
// Se usa fetch contra las APIs REST oficiales en lugar de los SDK: son una
// llamada cada una y evitan sumar dependencias al servidor.

type Cuerpo = {
  proveedor: "stripe" | "mercadopago";
  citaId: string;
  concepto: string;
  monto: number; // MXN
  correo?: string;
  retorno: string; // ruta del pase, p. ej. /cita/abc?d=...
};

export async function POST(req: NextRequest) {
  let b: Cuerpo;
  try {
    b = (await req.json()) as Cuerpo;
  } catch {
    return NextResponse.json({ error: "Solicitud inválida" }, { status: 400 });
  }
  const monto = Math.round(Number(b.monto));
  if (!b.citaId || !b.concepto || !Number.isFinite(monto) || monto <= 0 || monto > 20000 || !b.retorno?.startsWith("/")) {
    return NextResponse.json({ error: "Datos de cobro inválidos" }, { status: 400 });
  }
  const origen = req.nextUrl.origin;
  const exito = `${origen}${b.retorno}${b.retorno.includes("?") ? "&" : "?"}pago=ok&proveedor=${b.proveedor}`;
  const cancelado = `${origen}/reservar?pago=cancelado`;

  if (b.proveedor === "stripe") {
    const clave = process.env.STRIPE_SECRET_KEY;
    if (!clave) return NextResponse.json({ demo: true });
    const f = new URLSearchParams({
      mode: "payment",
      success_url: exito,
      cancel_url: cancelado,
      "line_items[0][quantity]": "1",
      "line_items[0][price_data][currency]": "mxn",
      "line_items[0][price_data][unit_amount]": String(monto * 100),
      "line_items[0][price_data][product_data][name]": `Anticipo · ${b.concepto}`.slice(0, 120),
      "metadata[cita_id]": b.citaId,
      "payment_intent_data[metadata][cita_id]": b.citaId,
      locale: "es-419",
    });
    if (b.correo) f.set("customer_email", b.correo);
    const r = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: { Authorization: `Bearer ${clave}`, "Content-Type": "application/x-www-form-urlencoded" },
      body: f,
    });
    const j = (await r.json()) as { url?: string; error?: { message?: string } };
    if (!r.ok || !j.url) return NextResponse.json({ error: j.error?.message ?? "Stripe rechazó la sesión" }, { status: 502 });
    return NextResponse.json({ url: j.url });
  }

  if (b.proveedor === "mercadopago") {
    const token = process.env.MERCADOPAGO_ACCESS_TOKEN;
    if (!token) return NextResponse.json({ demo: true });
    const r = await fetch("https://api.mercadopago.com/checkout/preferences", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", "X-Idempotency-Key": `cita-${b.citaId}` },
      body: JSON.stringify({
        items: [{ id: b.citaId, title: `Anticipo · ${b.concepto}`.slice(0, 120), quantity: 1, currency_id: "MXN", unit_price: monto }],
        payer: b.correo ? { email: b.correo } : undefined,
        external_reference: b.citaId,
        back_urls: { success: exito, failure: cancelado, pending: exito.replace("pago=ok", "pago=pendiente") },
        auto_return: "approved",
        notification_url: `${origen}/api/webhooks/mercadopago`,
        statement_descriptor: "CANDYBEE",
      }),
    });
    const j = (await r.json()) as { init_point?: string; message?: string };
    if (!r.ok || !j.init_point) return NextResponse.json({ error: j.message ?? "Mercado Pago rechazó la preferencia" }, { status: 502 });
    return NextResponse.json({ url: j.init_point });
  }

  return NextResponse.json({ error: "Proveedor no soportado" }, { status: 400 });
}
