"use server";

import { apiServidor } from "@/lib/api/servidor";
import { esErrorApi, mensajeDeError } from "@/lib/api/errores";

export type ResultadoEnvioSugerencia = { ok: true } | { ok: false; mensaje: string };

export async function enviarSugerencia(
  tipo: "queja" | "sugerencia",
  texto: string,
): Promise<ResultadoEnvioSugerencia> {
  try {
    await apiServidor().enviarSugerencia(tipo, texto);
    return { ok: true };
  } catch (error) {
    if (esErrorApi(error) && error.codigo === "PROFESIONAL_NO_VINCULADO") {
      return {
        ok: false,
        mensaje: "Su cuenta todavía no está vinculada a un legajo. Avísele a secretaría.",
      };
    }
    return { ok: false, mensaje: mensajeDeError(error, "No se pudo enviar. Probá de nuevo.") };
  }
}
