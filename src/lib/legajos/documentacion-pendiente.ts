import "server-only";
import { cache } from "react";
import { apiServidor } from "@/lib/api/servidor";
import { conReintento429 } from "@/lib/credencial/lote";

export type ResumenDocumentacionPendiente = {
  /** Legajos con documentación pendiente en el año pedido. */
  legajos: number;
  /** false cuando quedan páginas sin leer al llegar al tope: el número es un piso. */
  completo: boolean;
};

const LIMITE_POR_PAGINA = 100;
const MAXIMA_CANTIDAD_DE_PAGINAS = 20;

/**
 * Cuántos legajos tienen documentación pendiente en `anio`. Recorre el listado de
 * faltantes del backend paginando por cursor (tope de 20 páginas, como
 * `resumenLegajos`) y cada página va con `conReintento429` para tolerar el límite
 * de velocidad de la API. `cache` la resuelve una sola vez por request.
 */
export const resumenDocumentacionPendiente = cache(
  async (anio: number): Promise<ResumenDocumentacionPendiente> => {
    // La reunión 2026-12-13 cambió el criterio: ya no es «sin presentar en el año» sino
    // «obligatorios sin aprobar», y el conteo sale de la bandeja del panel (`panel.leer`).
    // El año queda en la firma porque la renovación anual vuelve cuando PA-1.13 se cierre.
    void anio;
    let legajos = 0;
    let cursor: string | undefined;
    for (let pagina = 0; pagina < MAXIMA_CANTIDAD_DE_PAGINAS; pagina++) {
      const resultado = await conReintento429(() =>
        apiServidor().listPanelDocumentacionFaltante({ limite: LIMITE_POR_PAGINA, cursor }),
      );
      legajos += resultado.datos.length;
      if (!resultado.siguienteCursor) return { legajos, completo: true };
      cursor = resultado.siguienteCursor;
    }
    return { legajos, completo: false };
  },
);
