import "server-only";
import { entornoPublico } from "@/config/entorno";
import { entornoServidor } from "@/config/entorno-servidor";
import { crearClienteApi } from "@/lib/api/cliente";
import { cabecerasDelUsuario } from "@/lib/api/servidor";
import { USUARIOS_DEV, type SesionDev, type UsuarioDev } from "@/lib/api/tipos";
import type { CredencialesIngreso, ProveedorAuth } from "@/lib/auth/proveedor";

function esUsuarioDev(valor: unknown): valor is UsuarioDev {
  return typeof valor === "string" && (USUARIOS_DEV as readonly string[]).includes(valor);
}

/**
 * Ingreso de desarrollo contra `POST /v1/auth/dev/sesion` del backend local (`AUTH_DRIVER=dev`).
 * Solo acepta las claves de usuarios ficticios. Nunca existe en producción: ahí el proveedor
 * es Supabase Auth.
 */
export function crearProveedorDev(opciones: { fetchImpl?: typeof fetch } = {}): ProveedorAuth {
  return {
    nombre: "dev",
    async iniciarSesion(credenciales: CredencialesIngreso) {
      const entorno = entornoServidor();
      if (entorno.esProduccion) {
        throw new Error("El ingreso de desarrollo no está disponible en producción.");
      }
      if (credenciales.tipo !== "dev" || !esUsuarioDev(credenciales.usuario)) {
        throw new Error("El proveedor de desarrollo solo acepta usuarios de prueba conocidos.");
      }

      const cliente = crearClienteApi({
        baseUrl: entorno.urlApi,
        tenantSlug: entornoPublico().tenant,
        fetchImpl: opciones.fetchImpl,
        // El ingreso también se audita con la IP del usuario (login y login fallido).
        obtenerCabeceras: opciones.fetchImpl ? undefined : cabecerasDelUsuario,
      });
      const respuesta = await cliente.solicitar<SesionDev>(entorno.rutaIngresoDev, {
        method: "POST",
        cuerpo: { usuario: credenciales.usuario },
      });
      return { token: respuesta.accessToken, expiraEn: respuesta.expiraEn ?? null };
    },
  };
}
