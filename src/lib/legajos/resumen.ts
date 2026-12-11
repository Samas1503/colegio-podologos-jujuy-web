import "server-only";
import { cache } from "react";
import { apiServidor } from "@/lib/api/servidor";

export type ResumenLegajos = {
  total: number;
  habilitado: number;
  no_habilitado: number;
  pendiente: number;
  /** false cuando quedan páginas sin leer al llegar al tope: los números son un piso. */
  completo: boolean;
};

const LIMITE_POR_PAGINA = 100;
const MAXIMA_CANTIDAD_DE_PAGINAS = 20;

/**
 * Totales del registro completo de legajos, sin los filtros de la lista. Recorre el
 * listado paginado del backend (tope de 100 por página) hasta 20 páginas: con más de
 * 2.000 legajos devuelve `completo: false` y la pantalla muestra los números con «+».
 * `cache` la resuelve una sola vez por request (la usan las tarjetas y las pestañas).
 */
export const resumenLegajos = cache(async (): Promise<ResumenLegajos> => {
  const resumen: ResumenLegajos = {
    total: 0,
    habilitado: 0,
    no_habilitado: 0,
    pendiente: 0,
    completo: true,
  };

  let cursor: string | undefined;
  for (let pagina = 0; pagina < MAXIMA_CANTIDAD_DE_PAGINAS; pagina++) {
    const resultado = await apiServidor().listProfesionales({
      limite: LIMITE_POR_PAGINA,
      cursor,
    });
    for (const profesional of resultado.datos) {
      resumen.total += 1;
      resumen[profesional.estadoHabilitacion] += 1;
    }
    if (!resultado.siguienteCursor) return resumen;
    cursor = resultado.siguienteCursor;
  }

  resumen.completo = false;
  return resumen;
});
