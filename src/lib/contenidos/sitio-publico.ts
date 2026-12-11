import { TIPOS_CONTENIDO, type TipoContenido } from "@/lib/api/tipos";

/**
 * URLs de `/panel/sitio-publico`: una sección con pestañas por `?tipo=` que unifica
 * lo que antes era `/panel/cursos` (curso, evento) y `/panel/portal` (autoridad,
 * legislacion). Las páginas viejas redirigen acá conservando la query.
 */
export const RUTA_SITIO_PUBLICO = "/panel/sitio-publico";

/**
 * Orden de las pestañas (lo que más se publica primero: capacitaciones antes que
 * portal) y también el orden de tipos que ofrece el alta. `TIPOS_CONTENIDO` de la
 * API viene ordenado alfabéticamente.
 */
export const TIPOS_SITIO_PUBLICO: TipoContenido[] = ["curso", "evento", "autoridad", "legislacion"];

type ParametrosDeBusqueda = Record<string, string | string[] | undefined>;

/** Primer valor de un parámetro de query (los repetidos llegan como array). */
export function primerParametro(valor: string | string[] | undefined): string | undefined {
  return Array.isArray(valor) ? valor[0] : valor;
}

/** `?tipo=` solo si es uno de los cuatro tipos del contrato; si no, undefined. */
export function leerTipoContenido(parametros: ParametrosDeBusqueda): TipoContenido | undefined {
  const tipo = primerParametro(parametros.tipo);
  return TIPOS_CONTENIDO.includes(tipo as TipoContenido) ? (tipo as TipoContenido) : undefined;
}

/** Pestaña activa de `/panel/sitio-publico`: `curso` cuando `?tipo=` falta o no vale. */
export function leerTipoSitioPublico(parametros: ParametrosDeBusqueda): TipoContenido {
  return leerTipoContenido(parametros) ?? "curso";
}

/** `/panel/sitio-publico?tipo=…`, más `eliminados=1` en la vista de borrados. */
export function hrefSitioPublico(
  tipo: TipoContenido,
  opciones: { eliminados?: boolean } = {},
): string {
  const parametros = new URLSearchParams({ tipo });
  if (opciones.eliminados) parametros.set("eliminados", "1");
  return `${RUTA_SITIO_PUBLICO}?${parametros.toString()}`;
}

/**
 * `/panel/sitio-publico/nuevo`, con `?tipo=` cuando viene elegido: el alta se inicia
 * desde una pestaña y el formulario respeta ese tipo.
 */
export function hrefNuevoSitioPublico(tipo?: TipoContenido): string {
  return tipo ? `${RUTA_SITIO_PUBLICO}/nuevo?tipo=${tipo}` : `${RUTA_SITIO_PUBLICO}/nuevo`;
}

/** `/panel/sitio-publico/<id>`: la edición cuelga del id, la pestaña sale del contenido. */
export function hrefEdicionSitioPublico(contenidoId: string): string {
  return `${RUTA_SITIO_PUBLICO}/${encodeURIComponent(contenidoId)}`;
}
