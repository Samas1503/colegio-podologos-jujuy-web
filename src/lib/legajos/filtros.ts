import type { EstadoHabilitacion } from "@/lib/api/tipos";
import { esEstadoHabilitacion } from "@/lib/legajos/estado-habilitacion";

export type FiltrosLegajos = {
  q?: string;
  estadoHabilitacion?: EstadoHabilitacion;
};

export type FiltrosLeidosLegajos = FiltrosLegajos & {
  /** Aviso junto al buscador cuando `q` no se puede enviar a la API (1 carácter o más de 50). */
  errorQ?: string;
};

type ParametrosDeBusqueda = Record<string, string | string[] | undefined>;

/** Vistas de `/panel/legajos`: la lista (por defecto) y la documentación pendiente. */
export type VistaLegajos = "lista" | "documentacion";

function primero(valor: string | string[] | undefined): string | undefined {
  return Array.isArray(valor) ? valor[0] : valor;
}

/**
 * Lee `?vista=` de la URL: solo `documentacion` es una vista válida; cualquier otro
 * valor (o la ausencia) muestra la lista de legajos.
 */
export function leerVistaLegajos(parametros: ParametrosDeBusqueda): VistaLegajos {
  return primero(parametros.vista) === "documentacion" ? "documentacion" : "lista";
}

/**
 * Lee `q` y `estadoHabilitacion` de la URL. La búsqueda del backend es de 2 a 50 caracteres:
 * un `q` inválido no se envía a la API y se avisa con `errorQ` junto al campo.
 * El cursor nunca va a la URL: lo maneja «Cargar más».
 */
export function leerFiltrosLegajos(parametros: ParametrosDeBusqueda): FiltrosLeidosLegajos {
  const filtros: FiltrosLeidosLegajos = {};

  const crudo = primero(parametros.q);
  if (crudo) {
    const q = crudo.trim();
    if (q.length === 1) {
      filtros.errorQ = "Escriba al menos 2 caracteres.";
    } else if (q.length > 50) {
      filtros.errorQ = "Use 50 caracteres o menos.";
    } else if (q.length > 0) {
      filtros.q = q;
    }
  }

  const estado = primero(parametros.estadoHabilitacion);
  if (esEstadoHabilitacion(estado)) {
    filtros.estadoHabilitacion = estado;
  }

  return filtros;
}

function consultaDeFiltros(filtros: FiltrosLegajos): string {
  const parametros = new URLSearchParams();
  if (filtros.q) parametros.set("q", filtros.q);
  if (filtros.estadoHabilitacion) parametros.set("estadoHabilitacion", filtros.estadoHabilitacion);
  return parametros.toString();
}

/** Arma `/panel/legajos?...` sin claves vacías: para enlaces y para «Limpiar filtros». */
export function hrefConFiltros(filtros: FiltrosLegajos): string {
  const consulta = consultaDeFiltros(filtros);
  return consulta ? `/panel/legajos?${consulta}` : "/panel/legajos";
}

/** Arma `/api/legajos/csv?...` con los mismos filtros de la lista para «Exportar CSV». */
export function hrefCsvLegajos(filtros: FiltrosLegajos): string {
  const consulta = consultaDeFiltros(filtros);
  return consulta ? `/api/legajos/csv?${consulta}` : "/api/legajos/csv";
}
