"use server";

import { padronPublico } from "@/lib/api/publico-servidor";
import { mensajeDeError } from "@/lib/api/errores";
import type { Pagina, PadronItem } from "@/lib/api/tipos";
import { FORMATO_MATRICULA } from "@/lib/padron/filtros";

export type ResultadoVerMasPadron =
  | { ok: true; pagina: Pagina<PadronItem> }
  | { ok: false; mensaje: string };

/**
 * Página siguiente del padrón para «Ver más». El cursor viaja en la acción, nunca en la URL.
 * Es información pública (no usa cookies ni caché privada), así que no valida sesión;
 * igual vuelve a validar el formato de los filtros antes de llamar a la API.
 */
export async function verMasPadron(entrada: {
  q?: string;
  matricula?: string;
  cursor: string;
}): Promise<ResultadoVerMasPadron> {
  if (!entrada.cursor || typeof entrada.cursor !== "string") {
    return { ok: false, mensaje: "No hay más profesionales para mostrar." };
  }

  const q = typeof entrada.q === "string" ? entrada.q.trim() : "";
  const matricula = typeof entrada.matricula === "string" ? entrada.matricula.trim() : "";

  try {
    const pagina = await padronPublico({
      limite: 100,
      cursor: entrada.cursor,
      ...(q.length >= 2 && q.length <= 50 ? { q } : {}),
      ...(FORMATO_MATRICULA.test(matricula) ? { matricula } : {}),
    });
    return { ok: true, pagina };
  } catch (error) {
    return {
      ok: false,
      mensaje: mensajeDeError(
        error,
        "No pudimos cargar más profesionales. Intente de nuevo en unos minutos.",
      ),
    };
  }
}
