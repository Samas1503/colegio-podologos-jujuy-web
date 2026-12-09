"use server";

import { revalidatePath, updateTag } from "next/cache";
import { apiServidor } from "@/lib/api/servidor";
import { mensajeDeError } from "@/lib/api/errores";
import { ETIQUETAS_CACHE } from "@/lib/api/publico-servidor";
import type { ContenidoAlta, TipoContenido } from "@/lib/api/tipos";
import { requerirPermiso } from "@/lib/auth/sesion";
import { MENSAJE_SIN_PERMISO } from "@/components/estados/estado-sin-permiso";
import {
  fechaLocalAIso,
  validarBorrador,
  NOMBRE_TIPO_CONTENIDO,
  type ErroresContenido,
} from "@/lib/contenidos/validacion";

export type EstadoFormularioContenido =
  | { ok: true; mensaje: string }
  | { ok: false; mensaje: string; errores?: ErroresContenido };

export type ResultadoContenido = { ok: true; mensaje: string } | { ok: false; mensaje: string };

/**
 * Invalidación de la caché pública después de cada mutación. `updateTag` (solo Server Actions,
 * Next 16) expira la etiqueta de inmediato —read-your-own-writes— y re-renderiza la ruta actual;
 * `revalidatePath` refresca los listados del panel.
 */
function invalidarContenido(tipo: TipoContenido, contenidoId?: string) {
  updateTag(ETIQUETAS_CACHE.contenidos(tipo));
  updateTag(ETIQUETAS_CACHE.contenidos("todos"));
  if (contenidoId) updateTag(ETIQUETAS_CACHE.contenido(contenidoId));
  revalidatePath("/panel/cursos");
  revalidatePath("/panel/portal");
}

function leerBorrador(formData: FormData) {
  return {
    tipo: String(formData.get("tipo") ?? ""),
    titulo: String(formData.get("titulo") ?? ""),
    cuerpo: String(formData.get("cuerpo") ?? ""),
    inicioLocal: String(formData.get("inicio") ?? ""),
    finLocal: String(formData.get("fin") ?? ""),
    abiertoOtrasProvincias: formData.get("abiertoOtrasProvincias") === "on",
  };
}

function armarCampos(borrador: ReturnType<typeof leerBorrador>) {
  return {
    titulo: borrador.titulo.trim(),
    cuerpo: borrador.cuerpo.trim() ? borrador.cuerpo : null,
    inicio: borrador.inicioLocal ? fechaLocalAIso(borrador.inicioLocal) : null,
    fin: borrador.finLocal ? fechaLocalAIso(borrador.finLocal) : null,
    abiertoOtrasProvincias: borrador.abiertoOtrasProvincias,
  };
}

function mensajeExito(tipo: TipoContenido, intencion: string, esNuevo: boolean) {
  const nombre = NOMBRE_TIPO_CONTENIDO[tipo];
  if (intencion === "publicar") return `${nombre} publicado.`;
  if (intencion === "borrador") return "Borrador guardado.";
  return esNuevo ? "Borrador guardado." : "Cambios guardados.";
}

/** Alta de contenido desde `/panel/cursos/nuevo` o `/panel/portal/nuevo` (useActionState). */
export async function guardarNuevoContenido(
  _previo: EstadoFormularioContenido | null,
  formData: FormData,
): Promise<EstadoFormularioContenido> {
  const acceso = await requerirPermiso("contenidos.gestionar", "/panel/cursos");
  if (acceso.estado !== "permitido") return { ok: false, mensaje: MENSAJE_SIN_PERMISO };

  const borrador = leerBorrador(formData);
  const errores = validarBorrador(borrador);
  if (Object.keys(errores).length > 0) {
    return { ok: false, mensaje: "Revise los campos marcados.", errores };
  }

  const tipo = borrador.tipo as TipoContenido;
  const intencion = String(formData.get("intencion") ?? "borrador");
  const alta: ContenidoAlta = {
    tipo,
    ...armarCampos(borrador),
    publicado: intencion === "publicar",
  };

  try {
    const creado = await apiServidor().createContenido(alta);
    invalidarContenido(tipo, creado.id);
    return { ok: true, mensaje: mensajeExito(tipo, intencion, true) };
  } catch (error) {
    return {
      ok: false,
      mensaje: mensajeDeError(error, "No pudimos guardar el contenido. Intente de nuevo."),
    };
  }
}

/** Edición de un contenido existente (useActionState, con el id ligado). */
export async function guardarCambiosContenido(
  contenidoId: string,
  _previo: EstadoFormularioContenido | null,
  formData: FormData,
): Promise<EstadoFormularioContenido> {
  const acceso = await requerirPermiso("contenidos.gestionar", "/panel/cursos");
  if (acceso.estado !== "permitido") return { ok: false, mensaje: MENSAJE_SIN_PERMISO };

  const borrador = leerBorrador(formData);
  const errores = validarBorrador(borrador);
  if (Object.keys(errores).length > 0) {
    return { ok: false, mensaje: "Revise los campos marcados.", errores };
  }

  const tipo = borrador.tipo as TipoContenido;
  const intencion = String(formData.get("intencion") ?? "cambios");
  const cambios = {
    ...armarCampos(borrador),
    ...(intencion === "publicar" ? { publicado: true } : {}),
  };

  try {
    await apiServidor().updateContenido(contenidoId, cambios);
    invalidarContenido(tipo, contenidoId);
    return { ok: true, mensaje: mensajeExito(tipo, intencion, false) };
  } catch (error) {
    return {
      ok: false,
      mensaje: mensajeDeError(error, "No pudimos guardar los cambios. Intente de nuevo."),
    };
  }
}

/** Publicar o despublicar desde el listado (PATCH `{ publicado }`). */
export async function cambiarPublicacion(
  contenidoId: string,
  tipo: TipoContenido,
  publicado: boolean,
): Promise<ResultadoContenido> {
  const acceso = await requerirPermiso("contenidos.gestionar", "/panel/cursos");
  if (acceso.estado !== "permitido") return { ok: false, mensaje: MENSAJE_SIN_PERMISO };

  try {
    await apiServidor().updateContenido(contenidoId, { publicado });
    invalidarContenido(tipo, contenidoId);
    const nombre = NOMBRE_TIPO_CONTENIDO[tipo];
    return {
      ok: true,
      mensaje: publicado ? `${nombre} publicado.` : "Contenido despublicado.",
    };
  } catch (error) {
    return { ok: false, mensaje: mensajeDeError(error, "No pudimos cambiar la publicación.") };
  }
}

/** Borrado lógico: deja de verse en el sitio y en el listado; se puede restaurar. */
export async function eliminarContenido(
  contenidoId: string,
  tipo: TipoContenido,
): Promise<ResultadoContenido> {
  const acceso = await requerirPermiso("contenidos.gestionar", "/panel/cursos");
  if (acceso.estado !== "permitido") return { ok: false, mensaje: MENSAJE_SIN_PERMISO };

  try {
    await apiServidor().deleteContenido(contenidoId);
    invalidarContenido(tipo, contenidoId);
    return { ok: true, mensaje: "Contenido eliminado. Puede restaurarlo." };
  } catch (error) {
    return { ok: false, mensaje: mensajeDeError(error, "No pudimos eliminar el contenido.") };
  }
}

/** Restauración de un eliminado: permiso aparte (`contenidos.restaurar`). */
export async function restaurarContenido(
  contenidoId: string,
  tipo: TipoContenido,
): Promise<ResultadoContenido> {
  const acceso = await requerirPermiso("contenidos.restaurar", "/panel/cursos");
  if (acceso.estado !== "permitido") return { ok: false, mensaje: MENSAJE_SIN_PERMISO };

  try {
    await apiServidor().restoreContenido(contenidoId);
    invalidarContenido(tipo, contenidoId);
    return { ok: true, mensaje: "Contenido restaurado." };
  } catch (error) {
    return { ok: false, mensaje: mensajeDeError(error, "No pudimos restaurar el contenido.") };
  }
}
