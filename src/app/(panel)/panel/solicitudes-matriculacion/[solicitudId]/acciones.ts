"use server";

import { apiServidor } from "@/lib/api/servidor";
import { esErrorApi, mensajeDeError } from "@/lib/api/errores";

export type ResultadoResolucion = { ok: true } | { ok: false; mensaje: string };

/** Traduce los errores del contrato a textos visibles exactos de la spec. */
function mensajeResolucion(error: unknown): string {
  if (esErrorApi(error)) {
    if (error.estado === 409) {
      return "Esta solicitud ya fue resuelta. Actualice la pantalla para ver su estado.";
    }
    if (error.estado === 400 && error.codigo === "MATRICULA_DUPLICADA") {
      return "Esa matrícula ya existe. Revise el número antes de aprobar.";
    }
    if (error.estado === 403) {
      return "No tiene permiso para resolver solicitudes.";
    }
  }
  return mensajeDeError(error, "No pudimos resolver la solicitud. Intente de nuevo.");
}

async function resolver(
  solicitudId: string,
  cuerpo: Parameters<ReturnType<typeof apiServidor>["resolverSolicitudMatriculacion"]>[1],
): Promise<ResultadoResolucion> {
  try {
    await apiServidor().resolverSolicitudMatriculacion(solicitudId, cuerpo);
    return { ok: true };
  } catch (error) {
    return { ok: false, mensaje: mensajeResolucion(error) };
  }
}

export async function aprobarSolicitud(
  solicitudId: string,
  matricula: string,
  motivo?: string,
): Promise<ResultadoResolucion> {
  return resolver(solicitudId, {
    resolucion: "aprobada",
    matricula,
    ...(motivo ? { motivo } : {}),
  });
}

export async function observarSolicitud(
  solicitudId: string,
  motivo: string,
): Promise<ResultadoResolucion> {
  return resolver(solicitudId, { resolucion: "observada", motivo });
}

export async function rechazarSolicitud(
  solicitudId: string,
  motivo: string,
): Promise<ResultadoResolucion> {
  return resolver(solicitudId, { resolucion: "rechazada", motivo });
}
