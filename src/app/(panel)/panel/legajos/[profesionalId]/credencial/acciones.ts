"use server";

import { revalidatePath } from "next/cache";
import { apiServidor } from "@/lib/api/servidor";
import { esErrorApi, mensajeDeError, ErrorApi } from "@/lib/api/errores";
import { situacionDeTipo, ERRORES_CIRCUITO } from "@/lib/documentacion/circuito";
import { requerirPermiso } from "@/lib/auth/sesion";
import { MENSAJE_SIN_PERMISO } from "@/components/estados/estado-sin-permiso";

export type FaltanteEmision = { codigo: string; nombre: string; situacion: string | null };

type ResultadoAccion = { ok: true } | { ok: false; mensaje: string; faltantes?: FaltanteEmision[] };

function revalidar(profesionalId: string) {
  revalidatePath(`/panel/legajos/${profesionalId}/credencial`);
  revalidatePath(`/panel/legajos/${profesionalId}`);
}

/**
 * Emite una credencial nueva para el legajo. Si había una vigente, la reemplaza y el QR
 * impreso anterior deja de verificar (RN-1.13). La clave de idempotencia la genera el
 * navegador una vez por intento y la reutiliza si reintenta tras un error de red.
 */
export async function emitirCredencial(
  profesionalId: string,
  claveIdempotencia: string,
): Promise<ResultadoAccion> {
  const acceso = await requerirPermiso("credenciales.emitir");
  if (acceso.estado !== "permitido") return { ok: false, mensaje: MENSAJE_SIN_PERMISO };
  try {
    await apiServidor().issueCredencial(profesionalId, claveIdempotencia);
  } catch (error) {
    // RN-1.18: el 409 trae los tipos obligatorios sin aprobar; la situación de cada uno
    // («Sin presentar», «En revisión», «Observado») se deriva de la documentación del legajo.
    if (esErrorApi(error) && error.codigo === "DOCUMENTACION_INCOMPLETA") {
      const faltantes = await faltantesConSituacion(profesionalId, error);
      return {
        ok: false,
        mensaje: mensajeDeError(error, ERRORES_CIRCUITO.emisionBloqueada),
        faltantes,
      };
    }
    return {
      ok: false,
      mensaje: mensajeDeError(error, "No pudimos emitir la credencial. Intente de nuevo."),
    };
  }
  revalidar(profesionalId);
  return { ok: true };
}

/** Enriquece la extensión del 409 con la situación derivada de las filas del legajo. */
async function faltantesConSituacion(
  profesionalId: string,
  error: ErrorApi,
): Promise<FaltanteEmision[]> {
  const lista = error.problema?.documentosFaltantes ?? [];
  try {
    const { datos: documentos } = await apiServidor().listDocumentos({
      profesionalId,
      limite: 100,
    });
    const { datos: tipos } = await apiServidor().listTiposDocumento({ limite: 100 });
    return lista.map((faltante) => {
      const tipo = tipos.find((t) => t.codigo === faltante.codigo);
      const situacion = tipo ? situacionDeTipo(documentos, tipo.id) : null;
      return { ...faltante, situacion: situacion ?? null };
    });
  } catch {
    return lista.map((faltante) => ({ ...faltante, situacion: null }));
  }
}

/** Revoca la credencial vigente: el QR impreso deja de verificar. No se puede deshacer. */
export async function revocarCredencial(profesionalId: string): Promise<ResultadoAccion> {
  const acceso = await requerirPermiso("credenciales.revocar");
  if (acceso.estado !== "permitido") return { ok: false, mensaje: MENSAJE_SIN_PERMISO };
  try {
    await apiServidor().revokeCredencial(profesionalId);
  } catch (error) {
    return {
      ok: false,
      mensaje: mensajeDeError(error, "No pudimos revocar la credencial. Intente de nuevo."),
    };
  }
  revalidar(profesionalId);
  return { ok: true };
}
