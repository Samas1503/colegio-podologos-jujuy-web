import type { EstadoHabilitacion } from "@/lib/api/tipos";
import { esEstadoHabilitacion } from "@/lib/legajos/estado-habilitacion";

export type FiltrosDocumentacion = {
  anio?: number;
  tipoDocumentoId?: string;
  estadoHabilitacion?: EstadoHabilitacion;
};

type ParametrosDeBusqueda = Record<string, string | string[] | undefined>;

function primero(valor: string | string[] | undefined): string | undefined {
  return Array.isArray(valor) ? valor[0] : valor;
}

/**
 * Lee `anio`, `tipoDocumentoId` y `estadoHabilitacion` de la URL. Lo que no es válido
 * se descarta en silencio: los selects siempre ofrecen opciones válidas.
 */
export function leerFiltrosDocumentacion(parametros: ParametrosDeBusqueda): FiltrosDocumentacion {
  const filtros: FiltrosDocumentacion = {};

  const anioCrudo = primero(parametros.anio);
  if (anioCrudo) {
    const anio = Number(anioCrudo);
    if (Number.isInteger(anio) && anio >= 2000 && anio <= 2100) {
      filtros.anio = anio;
    }
  }

  const tipo = primero(parametros.tipoDocumentoId);
  if (tipo && tipo.trim().length > 0) {
    filtros.tipoDocumentoId = tipo.trim();
  }

  const estado = primero(parametros.estadoHabilitacion);
  if (esEstadoHabilitacion(estado)) {
    filtros.estadoHabilitacion = estado;
  }

  return filtros;
}

/**
 * Arma `/panel/legajos?vista=documentacion&...` sin claves vacías: para enlaces y para
 * «Limpiar filtros». La documentación pendiente es una vista de Legajos (`?vista=`),
 * no una ruta propia; `/panel/documentacion` redirige acá.
 */
export function hrefConFiltrosDocumentacion(filtros: FiltrosDocumentacion): string {
  const parametros = new URLSearchParams();
  parametros.set("vista", "documentacion");
  if (filtros.anio) parametros.set("anio", String(filtros.anio));
  if (filtros.tipoDocumentoId) parametros.set("tipoDocumentoId", filtros.tipoDocumentoId);
  if (filtros.estadoHabilitacion) parametros.set("estadoHabilitacion", filtros.estadoHabilitacion);
  return `/panel/legajos?${parametros.toString()}`;
}

/** Año actual y los cinco anteriores, de más nuevo a más viejo. */
export function aniosParaFiltro(anioActual: number): number[] {
  return Array.from({ length: 6 }, (_, i) => anioActual - i);
}
