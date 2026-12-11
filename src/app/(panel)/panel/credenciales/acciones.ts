"use server";

import { revalidatePath } from "next/cache";
import { apiServidor } from "@/lib/api/servidor";
import { mensajeDeError } from "@/lib/api/errores";
import { requerirPermiso } from "@/lib/auth/sesion";
import { habilitadosConCredencial } from "@/lib/credencial/habilitados";
import { mapearEnParalelo } from "@/lib/credencial/lote";
import { MENSAJE_SIN_PERMISO } from "@/components/estados/estado-sin-permiso";

export type FallaEmision = { nombre: string; mensaje: string };
export type ResultadoEmisionLote = { emitidas: number; fallidas: FallaEmision[] };

/**
 * Emite en lote las credenciales faltantes. Una acción de servidor es un
 * endpoint público: no recibe la lista del cliente sino que la recalcula acá,
 * después de re-verificar el permiso —una por cada habilitado sin credencial.
 * A lo sumo 3 emisiones simultáneas; cada una lleva su propia clave de
 * idempotencia para que un reintento no duplique credenciales.
 */
export async function emitirCredencialesFaltantes(): Promise<ResultadoEmisionLote> {
  const acceso = await requerirPermiso("credenciales.emitir");
  if (acceso.estado !== "permitido") {
    return { emitidas: 0, fallidas: [{ nombre: "", mensaje: MENSAJE_SIN_PERMISO }] };
  }

  const faltantes = (await habilitadosConCredencial()).filter(
    (habilitado) => habilitado.emitidaEn === null,
  );

  const api = apiServidor();
  const fallidas: FallaEmision[] = [];
  const resultados = await mapearEnParalelo(faltantes, 3, async ({ id, nombreCompleto }) => {
    try {
      await api.issueCredencial(id, crypto.randomUUID());
      return true;
    } catch (error) {
      fallidas.push({
        nombre: nombreCompleto,
        mensaje: mensajeDeError(error, "No pudimos emitir la credencial. Intente de nuevo."),
      });
      return false;
    }
  });

  const emitidas = resultados.filter(Boolean).length;
  revalidatePath("/panel/credenciales");
  return { emitidas, fallidas };
}
