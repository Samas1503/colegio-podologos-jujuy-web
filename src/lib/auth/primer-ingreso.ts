"use server";

import { redirect } from "next/navigation";
import { ErrorApi, mensajeDeError } from "@/lib/api/errores";
import { apiServidor } from "@/lib/api/servidor";
import type { Sesion } from "@/lib/api/tipos";
import { obtenerSesion } from "@/lib/auth/sesion";
import { zonaPorDefecto } from "@/lib/auth/zona";
import { rutaDeVueltaSegura } from "@/lib/auth/politica-rutas";
import { esContrasenaCompuestaValida, MENSAJE_COMPOSICION } from "@/lib/auth/reglas-contrasena";

export type EstadoPrimerIngreso = { error: string } | null;

const ERROR_GENERICO = "No pudimos completar la acción. Intente de nuevo.";

async function redirigirAZona(volver?: string): Promise<never> {
  let sesion: Sesion | null = null;
  try {
    sesion = await obtenerSesion();
  } catch {
    sesion = null;
  }
  redirect(rutaDeVueltaSegura(volver, zonaPorDefecto(sesion)));
}

/**
 * «Mantener mi contraseña actual» en la pantalla de primer ingreso:
 * conserva la contraseña inicial generada y resuelve la marca en el backend.
 */
export async function mantenerContrasenaInicial(formData: FormData): Promise<void> {
  const volver = formData.get("volver");
  try {
    await apiServidor().mantenerContrasenaInicial();
  } catch (error) {
    // Si la marca ya no estaba, la pantalla ya no corresponde: se sigue igual.
    if (!(error instanceof ErrorApi && error.estado === 422)) {
      throw error;
    }
  }
  await redirigirAZona(typeof volver === "string" ? volver : "");
}

/**
 * Cambio de contraseña en el primer ingreso (o después, la misma ruta sirve).
 * La validación de composición la hace el backend; acá se traducen los errores.
 */
export async function cambiarContrasena(
  _estadoPrevio: EstadoPrimerIngreso,
  formData: FormData,
): Promise<EstadoPrimerIngreso> {
  const actual = formData.get("contrasenaActual");
  const nueva = formData.get("contrasenaNueva");
  const confirmacion = formData.get("confirmacion");
  const volver = formData.get("volver");

  if (typeof actual !== "string" || typeof nueva !== "string" || !actual || !nueva) {
    return { error: "Complete la contraseña actual y la nueva." };
  }
  if (nueva !== confirmacion) {
    return { error: "La confirmación no coincide con la contraseña nueva." };
  }
  if (!esContrasenaCompuestaValida(nueva)) {
    return { error: MENSAJE_COMPOSICION };
  }

  try {
    await apiServidor().cambiarContrasena({ contrasenaActual: actual, contrasenaNueva: nueva });
  } catch (error) {
    if (error instanceof ErrorApi && error.estado === 401) {
      return { error: "La contraseña actual no es correcta." };
    }
    if (error instanceof ErrorApi && error.estado === 422) {
      return {
        error:
          "La contraseña nueva no cumple las reglas: tiene que ser distinta de su DNI y cumplir la composición pedida.",
      };
    }
    return { error: mensajeDeError(error, ERROR_GENERICO) };
  }
  await redirigirAZona(typeof volver === "string" ? volver : "");
  return null;
}
