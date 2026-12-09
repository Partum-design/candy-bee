import type { Clienta, Estado } from "./store";

export type Nivel = { id: "abejita" | "obrera" | "reina"; nombre: string; desde: number };

export const NIVELES: Nivel[] = [
  { id: "abejita", nombre: "Abejita", desde: 0 },
  { id: "obrera", nombre: "Panal de Oro", desde: 10 },
  { id: "reina", nombre: "Abeja Reina", desde: 25 },
];

/** Código corto y estable para la socia (se imprime bajo el QR). */
export function codigoSocia(id: string) {
  let h = 2166136261;
  for (const ch of id) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const n = (h >>> 0) % 1_000_000;
  return `CB-${String(n).padStart(6, "0").replace(/(\d{3})(\d{3})/, "$1-$2")}`;
}

export function tarjetaDe(store: Estado, clienta: Clienta) {
  const N = Math.max(1, store.config.lealtadVisitas);
  const completadas = store.citas
    .filter((c) => c.clienta_id === clienta.id && c.estado === "completada")
    .sort((a, b) => b.inicio.localeCompare(a.inicio));
  const bienvenida = store.config.lealtadSelloBienvenida ? 1 : 0;
  const sellos = completadas.length + bienvenida;
  const ganados = Math.floor(sellos / N);
  const canjes = clienta.canjes ?? [];
  const disponibles = Math.max(0, ganados - canjes.length);
  const progreso = sellos % N;
  const nivel = [...NIVELES].reverse().find((n) => completadas.length >= n.desde) ?? NIVELES[0];
  const siguiente = NIVELES.find((n) => n.desde > completadas.length) ?? null;
  const proxima = store.citas
    .filter((c) => c.clienta_id === clienta.id && new Date(c.inicio) > new Date() && c.estado !== "cancelada")
    .sort((a, b) => a.inicio.localeCompare(b.inicio))[0];
  const gastado = completadas.reduce((s, c) => s + c.precio, 0);
  return {
    N,
    sellos,
    progreso,
    faltan: N - progreso,
    disponibles,
    canjes,
    nivel,
    siguiente,
    completadas,
    proxima,
    gastado,
    codigo: codigoSocia(clienta.id),
    premio: `${store.config.lealtadDescuento}% de descuento en tu siguiente servicio`,
  };
}

/** Busca una socia por código CB-, teléfono o id. */
export function buscarSocia(store: Estado, q: string) {
  const t = q.trim();
  if (!t) return null;
  const dig = t.replace(/\D/g, "");
  return (
    store.clientas.find((c) => c.id === t) ??
    store.clientas.find((c) => codigoSocia(c.id) === t.toUpperCase()) ??
    (dig.length >= 10 ? store.clientas.find((c) => c.telefono.replace(/\D/g, "").endsWith(dig.slice(-10))) : undefined) ??
    null
  );
}
