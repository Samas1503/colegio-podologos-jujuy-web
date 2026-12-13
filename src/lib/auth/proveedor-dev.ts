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
 * Ingreso de desarrollo contra `POST /v1/auth/dev/sesion` del backend (`AUTH_DRIVER=dev`).
 * Solo acepta las claves de usuarios ficticios. En producción el backend desplegado es un
 * sandbox con datos inventados y protege este ingreso con `DEV_LOGIN_CLAVE`: la clave la
 * escribe la persona en el formulario y viaja en el cuerpo; sin clave el backend responde
 * el mismo 401 uniforme que para un usuario desconocido.
 */
export function crearProveedorDev(opciones: { fetchImpl?: typeof fetch } = {}): ProveedorAuth {
  return {
    nombre: "dev",
    async iniciarSesion(credenciales: CredencialesIngreso) {
      const entorno = entornoServidor();
      if (credenciales.tipo !== "dev" || !esUsuarioDev(credenciales.usuario)) {
        throw new Error("El proveedor de desarrollo solo acepta usuarios de prueba conocidos.");
      }
      if (entorno.esProduccion && !credenciales.clave) {
        throw new Error("Ingrese la clave compartida del entorno de demostración.");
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
        cuerpo: { usuario: credenciales.usuario, clave: credenciales.clave },
      });
      return { token: respuesta.accessToken, expiraEn: respuesta.expiraEn ?? null };
    },
  };
}
