"use server";

import { redirect } from "next/navigation";
import { entornoPublico } from "@/config/entorno";
import { entornoServidor } from "@/config/entorno-servidor";
import { crearClienteApi } from "@/lib/api/cliente";
import { ErrorApi, mensajeDeError } from "@/lib/api/errores";
import type { Sesion } from "@/lib/api/tipos";
import { guardarTokenSesion } from "@/lib/auth/cookie";
import { rutaDeVueltaSegura } from "@/lib/auth/politica-rutas";
import { obtenerProveedorAuth } from "@/lib/auth/proveedor";
import { ROLES_PROFESIONAL, esRol, tieneAlgunRol } from "@/lib/auth/roles";

export type EstadoIngreso = { error: string } | null;

const ERROR_GENERICO = "No pudimos iniciar la sesión. Intente de nuevo.";
/** El backend responde 401 uniforme: no revela si falló el identificador, la clave o la cuenta. */
const ERROR_CREDENCIALES =
  "Los datos de ingreso no coinciden. Revise el usuario, DNI o correo y la contraseña, e intente de nuevo.";

/**
 * Roles de la cuenta recién autenticada, con el token explícito (la cookie todavía no se
 * guardó). Si esta consulta falla no se guarda nada: el ingreso se puede reintentar limpio.
 */
async function rolesConToken(token: string) {
  const cliente = crearClienteApi({
    baseUrl: entornoServidor().urlApi,
    tenantSlug: entornoPublico().tenant,
    obtenerToken: async () => token,
  });
  const sesion = await cliente.solicitar<Sesion>("/v1/auth/me");
  return (sesion.roles as unknown[]).filter(esRol);
}

/**
 * Action de `/ingresar` para `useActionState`. Pide el token al backend con el identificador
 * y la contraseña, lo guarda en la cookie httpOnly y redirige a `volver` (solo rutas internas)
 * o al inicio de la zona según los roles. Si la contraseña es la inicial, primero pasa por
 * `/primer-ingreso`. Nunca devuelve ni registra el token ni la contraseña.
 */
export async function ingresar(
  _estadoPrevio: EstadoIngreso,
  formData: FormData,
): Promise<EstadoIngreso> {
  const identificadorCrudo = formData.get("identificador");
  const contrasena = formData.get("contrasena");
  const volver = formData.get("volver");

  const identificador = typeof identificadorCrudo === "string" ? identificadorCrudo.trim() : "";
  if (!identificador || typeof contrasena !== "string" || contrasena.length === 0) {
    return { error: "Escriba su usuario, DNI o correo y su contraseña." };
  }

  let resultado;
  let roles;
  try {
    const proveedor = await obtenerProveedorAuth();
    resultado = await proveedor.iniciarSesion({
      tipo: "contrasena",
      identificador,
      contrasena,
    });
    roles = await rolesConToken(resultado.token);
  } catch (error) {
    if (error instanceof ErrorApi && (error.estado === 401 || error.estado === 400)) {
      return { error: ERROR_CREDENCIALES };
    }
    return { error: mensajeDeError(error, ERROR_GENERICO) };
  }

  await guardarTokenSesion(resultado.token, resultado.expiraEn);

  // Los profesionales van a su espacio; el resto al panel. Si el rol no alcanza,
  // la zona misma muestra el estado sin permiso.
  const porDefecto = tieneAlgunRol(roles, ROLES_PROFESIONAL) ? "/profesional" : "/panel";
  const destino = rutaDeVueltaSegura(volver, porDefecto);
  if (resultado.debeOfrecerCambio) {
    redirect(`/primer-ingreso?volver=${encodeURIComponent(destino)}`);
  }
  redirect(destino);
}
