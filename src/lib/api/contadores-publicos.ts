import "server-only";
import { contenidosPublicos, padronPublico } from "@/lib/api/publico-servidor";
import type { Pagina } from "@/lib/api/tipos";

const LIMITE_PAGINA = 100;
/** Tope de páginas pedidas para el conteo: el número mostrado nunca es inventado. */
const MAX_PAGINAS = 20;

/**
 * El padrón y los contenidos públicos se paginan por cursor y el contrato no trae
 * `total`: para la cifra se recorren las páginas con un tope defensivo. Si se llega
 * al tope se muestra «N+», siempre menor o igual al total real.
 */
async function contarPaginas<F>(
  pedir: (filtros: F) => Promise<Pagina<unknown>>,
  filtros: F,
): Promise<{ total: number; topeAlcanzado: boolean }> {
  let total = 0;
  let cursor: string | null = null;
  for (let i = 0; i < MAX_PAGINAS; i += 1) {
    const pagina = await pedir({
      ...filtros,
      limite: LIMITE_PAGINA,
      ...(cursor ? { cursor } : {}),
    });
    total += pagina.datos.length;
    cursor = pagina.siguienteCursor;
    if (!cursor) return { total, topeAlcanzado: false };
  }
  return { total, topeAlcanzado: true };
}

export type CifraPublica = { total: number; topeAlcanzado: boolean } | null;

/** Profesionales habilitados del padrón público (la ruta ya filtra solo habilitados). */
export async function contarHabilitados(): Promise<CifraPublica> {
  try {
    return await contarPaginas((f) => padronPublico(f), {});
  } catch {
    return null;
  }
}

/** Cursos y eventos publicados, sumados. */
export async function contarActividades(): Promise<CifraPublica> {
  try {
    const [cursos, eventos] = await Promise.all([
      contarPaginas((f) => contenidosPublicos({ tipo: "curso", ...f }), {}),
      contarPaginas((f) => contenidosPublicos({ tipo: "evento", ...f }), {}),
    ]);
    return {
      total: cursos.total + eventos.total,
      topeAlcanzado: cursos.topeAlcanzado || eventos.topeAlcanzado,
    };
  } catch {
    return null;
  }
}

const formatoNumero = new Intl.NumberFormat("es-AR");

/** «30», «1.200» o «100+» cuando se alcanzó el tope defensivo. */
export function formatearCifra(cifra: Exclude<CifraPublica, null>): string {
  return formatoNumero.format(cifra.total) + (cifra.topeAlcanzado ? "+" : "");
}
