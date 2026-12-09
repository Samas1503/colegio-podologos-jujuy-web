"use server";

import { revalidatePath } from "next/cache";
import { apiServidor } from "@/lib/api/servidor";
import { esErrorApi, mensajeDeError } from "@/lib/api/errores";
import { requerirPermiso } from "@/lib/auth/sesion";
import { esRolAsignable } from "@/components/usuarios/dominio";

export type ResultadoAccionUsuario = { ok: true } | { ok: false; mensaje: string };

const RUTA_USUARIOS = "/panel/usuarios";

/** Traduce los códigos propios de usuarios sin tocar el catálogo general de errores. */
function mensajeErrorUsuarios(error: unknown, porDefecto: string) {
  if (esErrorApi(error)) {
    if (error.codigo === "REGISTRO_YA_RESUELTO") {
      return "Este registro ya fue validado o rechazado. Actualice la lista.";
    }
    if (error.codigo === "REGISTRO_NO_VALIDADO") {
      return "Primero valide el registro para poder asignarle roles.";
    }
  }
  return mensajeDeError(error, porDefecto);
}

async function permisoValidar() {
  const acceso = await requerirPermiso("usuarios.validar", RUTA_USUARIOS);
  return acceso.estado === "permitido"
    ? ({ ok: true } as const)
    : ({ ok: false, mensaje: "No tiene permiso para resolver registros de usuarios." } as const);
}

/** Valida un registro pendiente. La cuenta podrá ingresar con los roles que se le asignen. */
export async function validarRegistroUsuario(usuarioId: string): Promise<ResultadoAccionUsuario> {
  const permiso = await permisoValidar();
  if (!permiso.ok) return permiso;
  if (!usuarioId) return { ok: false, mensaje: "No pudimos identificar el registro." };

  try {
    await apiServidor().validarUsuario(usuarioId);
  } catch (error) {
    return {
      ok: false,
      mensaje: mensajeErrorUsuarios(
        error,
        "No pudimos validar el registro. Revise su conexión e intente de nuevo.",
      ),
    };
  }
  revalidatePath(RUTA_USUARIOS);
  return { ok: true };
}

/** Rechaza un registro pendiente; el motivo es opcional y viaja a la API si se escribió. */
export async function rechazarRegistroUsuario(
  usuarioId: string,
  motivo?: string,
): Promise<ResultadoAccionUsuario> {
  const permiso = await permisoValidar();
  if (!permiso.ok) return permiso;
  if (!usuarioId) return { ok: false, mensaje: "No pudimos identificar el registro." };

  try {
    const texto = typeof motivo === "string" ? motivo.trim() : "";
    await apiServidor().rechazarUsuario(usuarioId, texto || undefined);
  } catch (error) {
    return {
      ok: false,
      mensaje: mensajeErrorUsuarios(
        error,
        "No pudimos rechazar el registro. Revise su conexión e intente de nuevo.",
      ),
    };
  }
  revalidatePath(RUTA_USUARIOS);
  return { ok: true };
}

async function permisoAsignar(usuarioId: string) {
  const acceso = await requerirPermiso("roles.asignar", RUTA_USUARIOS);
  if (acceso.estado !== "permitido") {
    return { ok: false as const, mensaje: "No tiene permiso para asignar o retirar roles." };
  }
  // Segunda barrera del lado del servidor, además de ocultar la acción en la interfaz.
  if (acceso.sesion.userId === usuarioId) {
    return { ok: false as const, mensaje: "No puede cambiar sus propios roles." };
  }
  return { ok: true as const };
}

/** Asigna un rol dentro de la lista permitida (sin administradores ni paciente). */
export async function asignarRolUsuario(
  usuarioId: string,
  rol: unknown,
): Promise<ResultadoAccionUsuario> {
  const permiso = await permisoAsignar(usuarioId);
  if (!permiso.ok) return permiso;
  if (!esRolAsignable(rol)) {
    return { ok: false, mensaje: "Ese rol no se puede asignar desde esta pantalla." };
  }

  try {
    await apiServidor().asignarRol(usuarioId, rol);
  } catch (error) {
    return {
      ok: false,
      mensaje: mensajeErrorUsuarios(
        error,
        "No pudimos asignar el rol. Revise su conexión e intente de nuevo.",
      ),
    };
  }
  revalidatePath(RUTA_USUARIOS);
  return { ok: true };
}

/** Retiro lógico de un rol: queda auditado y se puede volver a asignar. */
export async function retirarRolUsuario(
  usuarioId: string,
  rol: unknown,
): Promise<ResultadoAccionUsuario> {
  const permiso = await permisoAsignar(usuarioId);
  if (!permiso.ok) return permiso;
  if (!esRolAsignable(rol)) {
    return { ok: false, mensaje: "Ese rol no se puede retirar desde esta pantalla." };
  }

  try {
    await apiServidor().retirarRol(usuarioId, rol);
  } catch (error) {
    return {
      ok: false,
      mensaje: mensajeErrorUsuarios(
        error,
        "No pudimos retirar el rol. Revise su conexión e intente de nuevo.",
      ),
    };
  }
  revalidatePath(RUTA_USUARIOS);
  return { ok: true };
}
