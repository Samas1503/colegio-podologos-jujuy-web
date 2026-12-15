"use server";

import { revalidatePath } from "next/cache";
import { apiServidor } from "@/lib/api/servidor";
import { esErrorApi, mensajeDeError } from "@/lib/api/errores";
import { requerirPermiso } from "@/lib/auth/sesion";
import { MENSAJE_SIN_PERMISO } from "@/components/estados/estado-sin-permiso";
import { ERRORES_CIRCUITO } from "@/lib/documentacion/circuito";

type ResultadoAccion = { ok: true } | { ok: false; mensaje: string };

function mensajeCircuito(error: unknown, generico: string): string {
  if (esErrorApi(error)) {
    if (error.codigo === "REFERENCIA_INVALIDA") return ERRORES_CIRCUITO.referenciaInvalida;
    if (error.codigo === "DOCUMENTO_DUPLICADO") return ERRORES_CIRCUITO.duplicado;
    if (error.codigo === "TRANSICION_INVALIDA") return ERRORES_CIRCUITO.transicionInvalida;
    if (error.codigo === "CUERPO_DEMASIADO_GRANDE" || error.estado === 413) {
      return ERRORES_CIRCUITO.archivoGrande;
    }
  }
  return mensajeDeError(error, generico);
}

/**
 * Presenta un documento requerido con su respaldo digital. Entra siempre «en revisión»:
 * el personal del Colegio lo revisa después (RN-1.15). El archivo tiene que ser propio
 * y del contexto `documentos/legajo`; si no, la API responde 422 REFERENCIA_INVALIDA.
 */
export async function presentarDocumento(
  tipoDocumentoId: string,
  archivoId: string,
): Promise<ResultadoAccion> {
  const acceso = await requerirPermiso("documentos.presentar");
  if (acceso.estado !== "permitido") return { ok: false, mensaje: MENSAJE_SIN_PERMISO };
  try {
    await apiServidor().presentarDocumento({ tipoDocumentoId, archivoId });
  } catch (error) {
    return {
      ok: false,
      mensaje: mensajeCircuito(error, "No pudimos registrar la presentación. Intente de nuevo."),
    };
  }
  revalidatePath("/profesional/mi-documentacion");
  revalidatePath("/profesional/mi-legajo");
  return { ok: true };
}

/**
 * Vuelve a presentar un documento observado sobre la misma fila: el archivo nuevo
 * reemplaza al anterior y la fila vuelve a «en revisión» (H-1.21).
 */
export async function rePresentarDocumento(
  documentoId: string,
  archivoId: string,
): Promise<ResultadoAccion> {
  const acceso = await requerirPermiso("documentos.presentar");
  if (acceso.estado !== "permitido") return { ok: false, mensaje: MENSAJE_SIN_PERMISO };
  try {
    await apiServidor().rePresentarDocumento(documentoId, { archivoId });
  } catch (error) {
    return {
      ok: false,
      mensaje: mensajeCircuito(error, "No pudimos registrar la presentación. Intente de nuevo."),
    };
  }
  revalidatePath("/profesional/mi-documentacion");
  revalidatePath("/profesional/mi-legajo");
  return { ok: true };
}
