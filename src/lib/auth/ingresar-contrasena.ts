"use server";

import { redirect } from "next/navigation";
import type { SesionIngreso, Sesion } from "@/lib/api/tipos";
import { ErrorApi, mensajeDeError } from "@/lib/api/errores";
import { crearClienteApi } from "@/lib/api/cliente";
import { rutasApi } from "@/lib/api/rutas";
import { entornoPublico } from "@/config/entorno";
import { entornoServidor } from "@/config/entorno-servidor";
import { cabecerasDelUsuario } from "@/lib/api/servidor";
import { guardarTokenSesion } from "@/lib/auth/cookie";
import { rutaDeVueltaSegura } from "@/lib/auth/politica-rutas";
import { zonaPorDefecto } from "@/lib/auth/zona";

export type EstadoIngresoContrasena = { error: string } | null;

const ERROR_GENERICO = "No pudimos iniciar la sesión. Intente de nuevo.";
const ERROR_CREDENCIALES = "El identificador o la contraseña no son correctos.";

/**
 * Action de ingreso con identificador (username, DNI o correo) y contraseña propia,
 * contra `POST /v1/auth/ingreso`. Es independiente del proveedor de autenticación:
 * el endpoint existe en el backend con los drivers de firma local. El 401 uniforme
 * del backend no revela si falló el identificador, la contraseña o hay un bloqueo.
 * Si el flag de primer ingreso viene activo redirige a `/primer-ingreso`.
 */
export async function ingresarContrasena(
  _estadoPrevio: EstadoIngresoContrasena,
  formData: FormData,
): Promise<EstadoIngresoContrasena> {
  const identificador = formData.get("identificador");
  const contrasena = formData.get("contrasena");
  const volver = formData.get("volver");

  if (
    typeof identificador !== "string" ||
    typeof contrasena !== "string" ||
    !identificador.trim() ||
    !contrasena
  ) {
    return { error: "Ingrese su identificador y su contraseña." };
  }

  let ingreso: SesionIngreso;
  try {
    const cliente = crearClienteApi({
      baseUrl: entornoServidor().urlApi,
      tenantSlug: entornoPublico().tenant,
      obtenerCabeceras: cabecerasDelUsuario,
    });
    ingreso = await cliente.solicitar<SesionIngreso>(rutasApi.ingreso, {
      method: "POST",
      cuerpo: { identificador: identificador.trim(), contrasena },
    });
    await guardarTokenSesion(ingreso.accessToken, ingreso.expiraEn);
  } catch (error) {
    if (error instanceof ErrorApi && error.estado === 401) {
      return { error: ERROR_CREDENCIALES };
    }
    return { error: mensajeDeError(error, ERROR_GENERICO) };
  }

  if (ingreso.debeOfrecerCambio) {
    const destino = typeof volver === "string" ? rutaDeVueltaSegura(volver, "") : "";
    redirect(destino ? `/primer-ingreso?volver=${encodeURIComponent(destino)}` : "/primer-ingreso");
  }

  // Sin oferta pendiente: a la zona que corresponde por rol (la sesión ya quedó en cookie).
  let sesion: Sesion | null = null;
  try {
    const clienteSesion = crearClienteApi({
      baseUrl: entornoServidor().urlApi,
      tenantSlug: entornoPublico().tenant,
      obtenerToken: async () => ingreso.accessToken,
      obtenerCabeceras: cabecerasDelUsuario,
    });
    sesion = await clienteSesion.solicitar<Sesion>(rutasApi.sesion);
  } catch {
    sesion = null;
  }
  redirect(rutaDeVueltaSegura(volver, zonaPorDefecto(sesion)));
}
