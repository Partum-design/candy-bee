import { createHmac, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

// POST /api/webhooks/stripe: confirma el anticipo. Verifica la firma
// `Stripe-Signature` (HMAC-SHA256 sobre "t.payload") con tolerancia de 5 min.
// Al conectar la base de datos, aquí se marca la cita como pagada.
export async function POST(req: NextRequest) {
  const secreto = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secreto) return NextResponse.json({ error: "Stripe no configurado" }, { status: 503 });

  const payload = await req.text();
  const firma = req.headers.get("stripe-signature") ?? "";
  const partes = Object.fromEntries(firma.split(",").map((p) => p.split("=") as [string, string]));
  const t = Number(partes.t);
  const v1 = firma.split(",").filter((p) => p.startsWith("v1=")).map((p) => p.slice(3));
  if (!t || !v1.length || Math.abs(Date.now() / 1000 - t) > 300) {
    return NextResponse.json({ error: "Firma inválida" }, { status: 400 });
  }
  const esperado = createHmac("sha256", secreto).update(`${t}.${payload}`).digest();
  const valida = v1.some((s) => {
    const b = Buffer.from(s, "hex");
    return b.length === esperado.length && timingSafeEqual(b, esperado);
  });
  if (!valida) return NextResponse.json({ error: "Firma inválida" }, { status: 400 });

  const evento = JSON.parse(payload) as { type: string; data: { object: { metadata?: { cita_id?: string } } } };
  if (evento.type === "checkout.session.completed") {
    const citaId = evento.data.object.metadata?.cita_id;
    // Siguiente fase: UPDATE citas SET pago = 'pagado', estado = 'confirmada' WHERE id = citaId
    console.info("Anticipo pagado con Stripe", { citaId });
  }
  return NextResponse.json({ received: true });
}
