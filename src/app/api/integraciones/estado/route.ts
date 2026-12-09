import { NextResponse } from "next/server";
import { INTEGRACIONES } from "@/lib/integraciones";

export const dynamic = "force-dynamic";

// GET /api/integraciones/estado: qué variables de entorno están definidas.
// Nunca devuelve valores, solo si existen.
export function GET() {
  const estado = Object.fromEntries(
    INTEGRACIONES.map((i) => {
      const variables = i.variables.map((nombre) => ({ nombre, definida: Boolean(process.env[nombre]) }));
      return [i.id, { variables, conectada: variables.every((v) => v.definida) }];
    }),
  );
  return NextResponse.json(estado);
}
