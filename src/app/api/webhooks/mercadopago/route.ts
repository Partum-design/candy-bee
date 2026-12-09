import { NextRequest, NextResponse } from "next/server";

// POST /api/webhooks/mercadopago: notificación de pago. La notificación solo
// trae el id; el estado real se consulta a la API (evita notificaciones falsas).
export async function POST(req: NextRequest) {
  const token = process.env.MERCADOPAGO_ACCESS_TOKEN;
  if (!token) return NextResponse.json({ error: "Mercado Pago no configurado" }, { status: 503 });

  const cuerpo = (await req.json().catch(() => ({}))) as { type?: string; data?: { id?: string } };
  const id = cuerpo.data?.id ?? req.nextUrl.searchParams.get("data.id");
  if ((cuerpo.type ?? req.nextUrl.searchParams.get("type")) !== "payment" || !id || !/^\d+$/.test(id)) {
    return NextResponse.json({ received: true });
  }
  const r = await fetch(`https://api.mercadopago.com/v1/payments/${id}`, { headers: { Authorization: `Bearer ${token}` } });
  if (r.ok) {
    const pago = (await r.json()) as { status?: string; external_reference?: string };
    if (pago.status === "approved") {
      // Siguiente fase: marcar la cita pago.external_reference como pagada
      console.info("Anticipo pagado con Mercado Pago", { citaId: pago.external_reference });
    }
  }
  return NextResponse.json({ received: true });
}
