"use server";

import { apiServidor } from "@/lib/api/servidor";
import { esErrorApi, mensajeDeError } from "@/lib/api/errores";
import type { EstadoSugerencia } from "@/lib/api/tipos";

export type ResultadoGestion = { ok: true } | { ok: false; mensaje: string };

export async function gestionarSugerencia(
  sugerenciaId: string,
  estado: EstadoSugerencia,
  respuesta?: string,
): Promise<ResultadoGestion> {
  try {
    await apiServidor().gestionarSugerencia(sugerenciaId, {
      estado,
      ...(respuesta ? { respuesta } : {}),
    });
    return { ok: true };
  } catch (error) {
    if (esErrorApi(error)) {
      if (error.estado === 409) {
        return { ok: false, mensaje: "Esta sugerencia ya cambió de estado. Se actualizó." };
      }
      if (error.estado === 403) {
        return { ok: false, mensaje: "No tiene permiso para gestionar la bandeja." };
      }
    }
    return {
      ok: false,
      mensaje: mensajeDeError(error, "No pudimos guardar el cambio. Intente de nuevo."),
    };
  }
}
