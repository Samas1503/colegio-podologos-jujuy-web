"use server";

import { redirect } from "next/navigation";
import { USUARIOS_DEV, type UsuarioDev } from "@/lib/api/tipos";
import { ErrorApi, mensajeDeError } from "@/lib/api/errores";
import { guardarTokenSesion } from "@/lib/auth/cookie";
import { rutaDeVueltaSegura } from "@/lib/auth/politica-rutas";
import { obtenerProveedorAuth } from "@/lib/auth/proveedor";
import { entornoServidor } from "@/config/entorno-servidor";

export type EstadoIngreso = { error: string } | null;

const ERROR_GENERICO = "No pudimos iniciar la sesión. Intente de nuevo.";

function esUsuarioDev(valor: unknown): valor is UsuarioDev {
  return typeof valor === "string" && (USUARIOS_DEV as readonly string[]).includes(valor);
}

/**
 * Action de `/ingresar` para `useActionState`. Pide el token al proveedor de autenticación,
 * lo guarda en la cookie httpOnly y redirige a `volver` (solo rutas internas) o al inicio
 * de la zona que corresponde a la clave de prueba. Nunca devuelve ni registra el token.
 */
export async function ingresar(
  _estadoPrevio: EstadoIngreso,
  formData: FormData,
): Promise<EstadoIngreso> {
  const usuario = formData.get("usuario");
  const volver = formData.get("volver");
  const clave = formData.get("clave");

  if (!esUsuarioDev(usuario)) {
    return { error: "Elija un usuario de prueba para ingresar." };
  }

  // En el sandbox desplegado el campo es obligatorio en el formulario; se valida acá también.
  if (
    entornoServidor().esProduccion &&
    !(typeof clave === "string" && clave.trim().length > 0)
  ) {
    return { error: "Ingrese la clave compartida del entorno de demostración." };
  }

  try {
    const proveedor = await obtenerProveedorAuth();
    const { token, expiraEn } = await proveedor.iniciarSesion({
      tipo: "dev",
      usuario,
      clave: typeof clave === "string" && clave.trim().length > 0 ? clave.trim() : undefined,
    });
    await guardarTokenSesion(token, expiraEn);
  } catch (error) {
    // En el sandbox el mismo 401 cubre usuario desconocido y clave errada; como el
    // usuario se elige de una lista, un 401 en la práctica es la clave del entorno.
    if (error instanceof ErrorApi && error.estado === 401) {
      return { error: "La clave del entorno no es correcta." };
    }
    return { error: mensajeDeError(error, ERROR_GENERICO) };
  }

  // Los profesionales van a su espacio; el resto al panel. Si el rol no alcanza,
  // la zona misma muestra el estado sin permiso.
  const porDefecto = usuario.startsWith("profesional") ? "/profesional" : "/panel";
  redirect(rutaDeVueltaSegura(volver, porDefecto));
}
