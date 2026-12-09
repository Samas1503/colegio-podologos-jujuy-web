"use server";

import { apiServidor } from "@/lib/api/servidor";
import { mensajeDeError } from "@/lib/api/errores";
import type { Pagina, Profesional } from "@/lib/api/tipos";
import { requerirRoles } from "@/lib/auth/sesion";
import { ROLES_LECTURA_LEGAJOS } from "@/lib/auth/roles";
import { esEstadoHabilitacion } from "@/lib/legajos/estado-habilitacion";
import { MENSAJE_SIN_PERMISO } from "@/components/estados/estado-sin-permiso";

export type ResultadoCargarMas =
  | { ok: true; pagina: Pagina<Profesional> }
  | { ok: false; mensaje: string };

/**
 * Página siguiente del listado para «Cargar más». El cursor viaja en la acción, nunca en la URL.
 * Vuelve a validar el rol en el servidor; el backend decide igual.
 */
export async function cargarMasLegajos(entrada: {
  q?: string;
  estadoHabilitacion?: string;
  cursor: string;
}): Promise<ResultadoCargarMas> {
  const acceso = await requerirRoles(ROLES_LECTURA_LEGAJOS, "/panel/legajos");
  if (acceso.estado !== "permitido") {
    return { ok: false, mensaje: MENSAJE_SIN_PERMISO };
  }
  if (!entrada.cursor) {
    return { ok: false, mensaje: "No hay más legajos para cargar." };
  }

  // Las mismas reglas del contrato: q recortado de 2 a 50 y estado conocido; si no, no se envían.
  const q = typeof entrada.q === "string" ? entrada.q.trim() : "";

  try {
    const pagina = await apiServidor().listProfesionales({
      limite: 50,
      cursor: entrada.cursor,
      ...(q.length >= 2 && q.length <= 50 ? { q } : {}),
      ...(esEstadoHabilitacion(entrada.estadoHabilitacion)
        ? { estadoHabilitacion: entrada.estadoHabilitacion }
        : {}),
    });
    return { ok: true, pagina };
  } catch (error) {
    return {
      ok: false,
      mensaje: mensajeDeError(
        error,
        "No pudimos cargar más legajos. Revise su conexión e intente de nuevo.",
      ),
    };
  }
}
