"use server";

import { redirect } from "next/navigation";
import { USUARIOS_DEV, type UsuarioDev } from "@/lib/api/tipos";
import { mensajeDeError } from "@/lib/api/errores";
import { guardarTokenSesion } from "@/lib/auth/cookie";
import { rutaDeVueltaSegura } from "@/lib/auth/politica-rutas";
import { obtenerProveedorAuth } from "@/lib/auth/proveedor";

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

  if (!esUsuarioDev(usuario)) {
    return { error: "Elija un usuario de prueba para ingresar." };
  }

  try {
    const proveedor = await obtenerProveedorAuth();
    const { token, expiraEn } = await proveedor.iniciarSesion({ tipo: "dev", usuario });
    await guardarTokenSesion(token, expiraEn);
  } catch (error) {
    return { error: mensajeDeError(error, ERROR_GENERICO) };
  }

  // Los profesionales van a su espacio; el resto al panel. Si el rol no alcanza,
  // la zona misma muestra el estado sin permiso.
  const porDefecto = usuario.startsWith("profesional") ? "/profesional" : "/panel";
  redirect(rutaDeVueltaSegura(volver, porDefecto));
}
