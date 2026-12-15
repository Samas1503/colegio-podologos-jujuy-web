"use server";

import { revalidatePath, updateTag } from "next/cache";
import { ETIQUETAS_CACHE } from "@/lib/api/publico-servidor";
import { apiServidor } from "@/lib/api/servidor";
import { mensajeDeError } from "@/lib/api/errores";
import { requerirPermiso, requerirRoles } from "@/lib/auth/sesion";
import { ROLES_GESTION_LEGAJOS } from "@/lib/auth/roles";
import { esEstadoHabilitacion } from "@/lib/legajos/estado-habilitacion";

export type ResultadoCambioHabilitacion = { ok: true } | { ok: false; mensaje: string };

/**
 * Cambia el estado de habilitación de un legajo (T-1.08).
 * Vuelve a validar el rol en el servidor: tesorería lee pero no gestiona. El backend decide igual.
 */
export async function cambiarHabilitacion(
  profesionalId: string,
  estado: unknown,
): Promise<ResultadoCambioHabilitacion> {
  const acceso = await requerirRoles(ROLES_GESTION_LEGAJOS, `/panel/legajos/${profesionalId}`);
  if (acceso.estado !== "permitido") {
    return { ok: false, mensaje: "No tiene permiso para cambiar la habilitación." };
  }
  if (!esEstadoHabilitacion(estado)) {
    return { ok: false, mensaje: "El estado de habilitación elegido no es válido." };
  }
  try {
    await apiServidor().updateProfesional(profesionalId, { estadoHabilitacion: estado });
  } catch (error) {
    return {
      ok: false,
      mensaje: mensajeDeError(
        error,
        "No pudimos cambiar la habilitación. Revise su conexión e intente de nuevo.",
      ),
    };
  }
  revalidatePath(`/panel/legajos/${profesionalId}`);
  // H-3.10: el padrón y el perfil público reflejan el cambio sin esperar la caché.
  updateTag(ETIQUETAS_CACHE.padron);
  updateTag(ETIQUETAS_CACHE.perfil(profesionalId));
  return { ok: true };
}

type ResultadoAccion = { ok: true } | { ok: false; mensaje: string };

/**
 * Revisión de un documento del legajo (T-1.22): aprobar sin motivo; observar y rechazar
 * con motivo de 2 a 500 caracteres que el profesional va a ver completo (RN-1.16).
 * El 409 TRANSICION_INVALIDA significa que otro usuario ya la revisó: la interfaz
 * refresca la fila y lo explica.
 */
export async function revisarDocumento(
  profesionalId: string,
  documentoId: string,
  accion: "aprobar" | "observar" | "rechazar",
  motivo?: string,
): Promise<ResultadoAccion> {
  const acceso = await requerirPermisoRevision(profesionalId);
  if (acceso) return acceso;
  try {
    const api = apiServidor();
    if (accion === "aprobar") {
      await api.aprobarDocumento(documentoId);
    } else if (accion === "observar") {
      await api.observarDocumento(documentoId, motivo ?? "");
    } else {
      await api.rechazarDocumento(documentoId, motivo ?? "");
    }
  } catch (error) {
    return {
      ok: false,
      mensaje: mensajeDeError(error, "No pudimos registrar la revisión. Intente de nuevo."),
    };
  }
  revalidatePath(`/panel/legajos/${profesionalId}`);
  return { ok: true };
}

async function requerirPermisoRevision(profesionalId: string): Promise<ResultadoAccion | null> {
  const acceso = await requerirPermiso("documentos.revisar", `/panel/legajos/${profesionalId}`);
  if (acceso.estado !== "permitido") {
    return { ok: false, mensaje: "No tiene permiso para revisar documentación." };
  }
  return null;
}

/**
 * Validación de un ítem de formación contra su respaldo aprobado (T-1.24, RN-1.20).
 * Sin respaldo aprobado la API responde 422 RESPALDO_NO_APROBADO y la interfaz ya
 * no ofrece la acción; si igual llega, se muestra la explicación.
 */
export async function validarFormacionItem(
  profesionalId: string,
  formacionId: string,
): Promise<ResultadoAccion> {
  const acceso = await requerirPermiso("formacion.validar", `/panel/legajos/${profesionalId}`);
  if (acceso.estado !== "permitido") {
    return { ok: false, mensaje: "No tiene permiso para validar formación." };
  }
  try {
    await apiServidor().validarFormacion(profesionalId, formacionId);
  } catch (error) {
    return {
      ok: false,
      mensaje: mensajeDeError(error, "No pudimos validar la formación. Intente de nuevo."),
    };
  }
  revalidatePath(`/panel/legajos/${profesionalId}`);
  return { ok: true };
}

/** Revoca la validación con motivo obligatorio: el ítem desaparece del perfil público. */
export async function revocarValidacionFormacionItem(
  profesionalId: string,
  formacionId: string,
  motivo: string,
): Promise<ResultadoAccion> {
  const acceso = await requerirPermiso("formacion.validar", `/panel/legajos/${profesionalId}`);
  if (acceso.estado !== "permitido") {
    return { ok: false, mensaje: "No tiene permiso para validar formación." };
  }
  try {
    await apiServidor().revocarValidacionFormacion(profesionalId, formacionId, motivo);
  } catch (error) {
    return {
      ok: false,
      mensaje: mensajeDeError(error, "No pudimos revocar la validación. Intente de nuevo."),
    };
  }
  revalidatePath(`/panel/legajos/${profesionalId}`);
  return { ok: true };
}
