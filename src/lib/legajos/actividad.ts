import type { Archivo, Documento } from "@/lib/api/tipos";
import { formatearFecha, ZONA_HORARIA } from "@/lib/formato";

/**
 * Entradas de «Actividad reciente» del perfil del legajo: una lista corta de
 * movimientos (documentos presentados, credencial emitida, archivos subidos),
 * ordenada de lo más nuevo a lo más viejo. La fecha se muestra relativa
 * («hoy», «ayer», «hace N días») con la zona horaria del tenant.
 */

export type IconoActividad = "documento" | "credencial" | "foto" | "archivo";

export type ItemActividad = {
  /** Clave estable para React (prefijada por tipo de origen). */
  clave: string;
  icono: IconoActividad;
  titulo: string;
  detalle: string | null;
  /** Fecha ISO del movimiento. */
  fecha: string;
};

/**
 * Arma la lista de actividad reciente a partir de los datos ya cargados de la
 * ficha: documentos con `presentadoEn`, la fecha de emisión de la credencial y
 * los archivos de la ficha (una foto nueva cuenta como «Foto actualizada»).
 * Orden descendente por fecha; `limite` recorta la lista (5 por defecto).
 */
export function actividadDeLegajo({
  documentos = [],
  emitidaEn = null,
  archivos = [],
  limite = 5,
}: {
  documentos?: Documento[] | null;
  emitidaEn?: string | null;
  archivos?: Archivo[] | null;
  limite?: number;
}): ItemActividad[] {
  const items: ItemActividad[] = [];

  for (const documento of documentos ?? []) {
    if (!documento.presentadoEn) continue;
    items.push({
      clave: `documento-${documento.id}`,
      icono: "documento",
      titulo: `Documento presentado: ${documento.tipoDocumento.nombre}`,
      detalle: documento.anio != null ? `Corresponde al año ${documento.anio}` : null,
      fecha: documento.presentadoEn,
    });
  }

  if (emitidaEn) {
    items.push({
      clave: "credencial",
      icono: "credencial",
      titulo: "Credencial emitida",
      detalle: null,
      fecha: emitidaEn,
    });
  }

  for (const archivo of archivos ?? []) {
    items.push({
      clave: `archivo-${archivo.id}`,
      icono: archivo.contexto === "profesionales/foto" ? "foto" : "archivo",
      titulo:
        archivo.contexto === "profesionales/foto"
          ? "Foto actualizada"
          : `Archivo subido: ${archivo.nombreOriginal}`,
      detalle: null,
      fecha: archivo.creadoEn,
    });
  }

  return items
    .sort((a, b) => Date.parse(b.fecha) - Date.parse(a.fecha))
    .slice(0, Math.max(0, limite));
}

const formatoDia = new Intl.DateTimeFormat("en-CA", { timeZone: ZONA_HORARIA });

/** Día de calendario (en la zona del tenant) como número comparable. */
function diaCalendario(fecha: Date): number {
  const partes = formatoDia.formatToParts(fecha);
  const valor = (tipo: Intl.DateTimeFormatPartTypes) =>
    Number(partes.find((parte) => parte.type === tipo)?.value ?? 0);
  return Date.UTC(valor("year"), valor("month") - 1, valor("day"));
}

/** Días de calendario entre `fecha` y `ahora` en la zona horaria del tenant. */
export function diasCalendarioEntre(fecha: Date, ahora: Date): number {
  return Math.round((diaCalendario(ahora) - diaCalendario(fecha)) / 86_400_000);
}

/**
 * Fecha relativa para la actividad: «hoy», «ayer», «hace N días» (hasta 6) o la
 * fecha larga («8 de diciembre de 2026») si es más vieja. Devuelve "" si el
 * valor no es una fecha válida.
 */
export function fechaRelativa(valor: string | null | undefined, ahora: Date): string {
  if (!valor) return "";
  const fecha = new Date(valor);
  if (Number.isNaN(fecha.getTime())) return "";
  const dias = diasCalendarioEntre(fecha, ahora);
  if (dias <= 0) return "hoy";
  if (dias === 1) return "ayer";
  if (dias <= 6) return `hace ${dias} días`;
  return formatearFecha(valor) ?? "";
}
