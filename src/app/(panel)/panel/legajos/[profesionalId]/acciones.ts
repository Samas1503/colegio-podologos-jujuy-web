"use server";

import { revalidatePath } from "next/cache";
import { apiServidor } from "@/lib/api/servidor";
import { mensajeDeError } from "@/lib/api/errores";
import { requerirRoles } from "@/lib/auth/sesion";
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
  return { ok: true };
}
