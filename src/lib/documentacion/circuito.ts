import type {
  Documento,
  EstadoDocumento,
  SituacionDocumento,
  TipoDocumento,
} from "@/lib/api/tipos";

/**
 * Circuito de revisión de la documentación (reunión 2026-12-13, RN-1.15 a RN-1.18).
 * Los textos visibles son los exactos de la spec de la etapa 1, sección 16.
 */

/** Estado del documento en texto visible: nunca solo color ni solo ícono (RN-1.15). */
export const TEXTOS_ESTADO_DOCUMENTO: Record<EstadoDocumento, string> = {
  presentado: "Presentado, en revisión",
  aprobado: "Aprobado",
  observado: "Observado",
  rechazado: "Rechazado",
};

/** Situación derivada de un tipo obligatorio sin aprobar (RN-1.18). */
export const TEXTOS_SITUACION_DOCUMENTO: Record<SituacionDocumento, string> = {
  sin_presentar: "Sin presentar",
  en_revision: "En revisión",
  observado: "Observado",
  rechazado: "Rechazado",
};

/** Acciones de revisión que el personal puede ejecutar según el estado actual (RN-1.17). */
export type AccionRevision = "aprobar" | "observar" | "rechazar";

export function accionesDeRevision(estado: EstadoDocumento): AccionRevision[] {
  // Desde presentado se puede aprobar, observar o rechazar; desde aprobado la
  // revisión solo puede corregirse hacia observado o rechazado (RN-1.20 del backend).
  if (estado === "presentado") return ["aprobar", "observar", "rechazar"];
  if (estado === "aprobado") return ["observar", "rechazar"];
  return [];
}

/** El profesional solo puede volver a presentar filas en revisión u observadas. */
export function puedeRePresentar(estado: EstadoDocumento): boolean {
  return estado === "presentado" || estado === "observado";
}

/** Una fila «activa» ocupa el tipo y el año: no se puede presentar otra igual (409 del backend). */
const ESTADOS_ACTIVOS: EstadoDocumento[] = ["presentado", "aprobado", "observado"];

export function esActivo(documento: Documento): boolean {
  return ESTADOS_ACTIVOS.includes(documento.estado);
}

/**
 * La cobertura de un tipo es independiente del año, como la deriva el backend en
 * RN-1.18: el tipo queda cubierto por cualquier documento aprobado y la unicidad
 * activa bloquea la doble presentación. La renovación anual de algunos tipos (el
 * seguro, por ejemplo) depende de PA-1.13 y todavía no está modelada.
 */

/**
 * Tipos que el profesional todavía puede presentar: los que no tienen ninguna fila
 * activa. El selector del formulario solo los ofrece (H-1.20).
 */
export function tiposPresentables(
  tipos: TipoDocumento[],
  documentos: Documento[],
): TipoDocumento[] {
  return tipos.filter(
    (tipo) => !documentos.some((doc) => doc.tipoDocumento.id === tipo.id && esActivo(doc)),
  );
}

/**
 * Fila activa de un tipo, si existe. A lo sumo hay una por la unicidad activa del
 * backend; si hubiera varias por datos viejos, gana la más reciente.
 */
export function filaActivaDe(
  documentos: Documento[],
  tipoDocumentoId: string,
): Documento | undefined {
  return documentos
    .filter((doc) => doc.tipoDocumento.id === tipoDocumentoId && esActivo(doc))
    .sort((a, b) => (b.presentadoEn ?? "").localeCompare(a.presentadoEn ?? ""))[0];
}

/** Situación visible de un tipo para el profesional, derivada de sus filas. */
export function situacionDeTipo(
  documentos: Documento[],
  tipoDocumentoId: string,
): SituacionDocumento | "aprobado" {
  const delTipo = documentos.filter((doc) => doc.tipoDocumento.id === tipoDocumentoId);
  if (delTipo.some((doc) => doc.estado === "aprobado")) return "aprobado";
  if (delTipo.some((doc) => doc.estado === "presentado")) return "en_revision";
  if (delTipo.some((doc) => doc.estado === "observado")) return "observado";
  if (delTipo.length > 0) return "rechazado";
  return "sin_presentar";
}

export const TEXTO_SITUACION_APROBADO = "Aprobado";

export function textoSituacion(situacion: SituacionDocumento | "aprobado"): string {
  return situacion === "aprobado"
    ? TEXTO_SITUACION_APROBADO
    : TEXTOS_SITUACION_DOCUMENTO[situacion];
}

/** Motivo de la revisión: obligatorio de 2 a 500 caracteres al observar o rechazar (RN-1.16). */
export function esMotivoValido(motivo: string): boolean {
  const limpio = motivo.trim();
  return limpio.length >= 2 && limpio.length <= 500;
}

export const LONGITUD_MAXIMA_MOTIVO = 500;

/** Textos de errores del contrato, exactos de la spec (H-1.20, H-1.22). */
export const ERRORES_CIRCUITO = {
  referenciaInvalida: "El archivo no se puede usar para este documento. Subilo de nuevo.",
  transicionInvalida: "Este documento ya fue revisado. Se actualizó el estado.",
  duplicado: "Ese tipo de documento ya fue presentado para este año.",
  archivoGrande: "El archivo supera el tamaño permitido.",
  emisionBloqueada: "No se puede emitir la credencial: falta aprobar documentación obligatoria.",
} as const;
