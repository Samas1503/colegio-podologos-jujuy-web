"use server";

import { redirect } from "next/navigation";
import { apiServidor } from "@/lib/api/servidor";
import { ErrorApi, mensajeDeError } from "@/lib/api/errores";
import { rutaDeVueltaSegura } from "@/lib/auth/politica-rutas";
import { problemaContrasenaNueva } from "@/lib/auth/reglas-contrasena";

export type EstadoContrasena = { error: string } | null;

const ERROR_GENERICO = "No pudimos cambiar la contraseña. Intente de nuevo.";

function texto(valor: FormDataEntryValue | null): string {
  return typeof valor === "string" ? valor : "";
}

function destinoSeguro(formData: FormData): string {
  return rutaDeVueltaSegura(formData.get("volver"), "/panel");
}

/**
 * Cambio de contraseña verificando la actual (`POST /v1/auth/cambiar-contrasena`).
 * La usa la pantalla de primer ingreso y en el futuro la cuenta de la persona.
 */
export async function cambiarContrasena(
  _estadoPrevio: EstadoContrasena,
  formData: FormData,
): Promise<EstadoContrasena> {
  const actual = texto(formData.get("contrasenaActual"));
  const nueva = texto(formData.get("contrasenaNueva"));
  const repeticion = texto(formData.get("contrasenaRepetida"));

  if (!actual || !nueva) return { error: "Complete la contraseña actual y la nueva." };
  const problema = problemaContrasenaNueva(nueva);
  if (problema) return { error: problema };
  if (nueva !== repeticion) return { error: "La repetición no coincide con la contraseña nueva." };
  if (nueva === actual)
    return { error: "La contraseña nueva tiene que ser distinta de la actual." };

  try {
    await apiServidor().cambiarContrasena(actual, nueva);
  } catch (error) {
    if (error instanceof ErrorApi) {
      if (error.estado === 401) return { error: "La contraseña actual no es correcta." };
      if (error.estado === 422 || error.estado === 400) {
        return {
          error:
            "La contraseña nueva no cumple las reglas: revise que tenga 8 o más caracteres, una letra, un número, un especial y que no sea su DNI.",
        };
      }
    }
    return { error: mensajeDeError(error, ERROR_GENERICO) };
  }

  redirect(destinoSeguro(formData));
}

/**
 * «Mantener la contraseña inicial» en la pantalla de primer ingreso
 * (`POST /v1/auth/mantener-contrasena-inicial`). Si el backend responde que la marca
 * ya estaba resuelta (422), se sigue adelante igual: el objetivo ya se cumplió.
 */
export async function mantenerContrasenaInicial(
  _estadoPrevio: EstadoContrasena,
  formData: FormData,
): Promise<EstadoContrasena> {
  const destino = destinoSeguro(formData);
  try {
    await apiServidor().mantenerContrasenaInicial();
  } catch (error) {
    // 422: la marca ya estaba resuelta — el objetivo se cumplió, se sigue adelante.
    if (error instanceof ErrorApi && error.estado === 422) {
      redirect(destino);
    }
    return {
      error: mensajeDeError(error, "No pudimos confirmar la contraseña. Intente de nuevo."),
    };
  }
  redirect(destino);
}
