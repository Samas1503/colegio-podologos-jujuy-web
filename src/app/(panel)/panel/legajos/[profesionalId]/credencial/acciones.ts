"use server";

import { revalidatePath } from "next/cache";
import { apiServidor } from "@/lib/api/servidor";
import { mensajeDeError } from "@/lib/api/errores";
import { requerirRoles } from "@/lib/auth/sesion";
import { ROLES_GESTION_LEGAJOS } from "@/lib/auth/roles";
import { MENSAJE_SIN_PERMISO } from "@/components/estados/estado-sin-permiso";

type ResultadoAccion = { ok: true } | { ok: false; mensaje: string };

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
  const acceso = await requerirRoles(ROLES_GESTION_LEGAJOS);
  if (acceso.estado !== "permitido") return { ok: false, mensaje: MENSAJE_SIN_PERMISO };
  try {
    await apiServidor().issueCredencial(profesionalId, claveIdempotencia);
  } catch (error) {
    return {
      ok: false,
      mensaje: mensajeDeError(error, "No pudimos emitir la credencial. Intente de nuevo."),
    };
  }
  revalidar(profesionalId);
  return { ok: true };
}

/** Revoca la credencial vigente: el QR impreso deja de verificar. No se puede deshacer. */
export async function revocarCredencial(profesionalId: string): Promise<ResultadoAccion> {
  const acceso = await requerirRoles(ROLES_GESTION_LEGAJOS);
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
