import "server-only";
import { entornoPublico } from "@/config/entorno";
import { entornoServidor } from "@/config/entorno-servidor";
import { crearClienteApi } from "@/lib/api/cliente";
import { cabecerasDelUsuario } from "@/lib/api/servidor";
import type { SesionIngreso } from "@/lib/api/tipos";
import type { CredencialesIngreso, ProveedorAuth } from "@/lib/auth/proveedor";

/**
 * Ingreso real contra `POST /v1/auth/ingreso` del backend: identificador
 * (username, DNI o correo) y contraseña propia. El 401 es uniforme por diseño
 * del backend: no revela si falló el identificador, la contraseña o la cuenta.
 */
export function crearProveedorPropio(opciones: { fetchImpl?: typeof fetch } = {}): ProveedorAuth {
  return {
    nombre: "propio",
    async iniciarSesion(credenciales: CredencialesIngreso) {
      if (credenciales.tipo !== "contrasena") {
        throw new Error("El ingreso propio solo acepta identificador y contraseña.");
      }
      const cliente = crearClienteApi({
        baseUrl: entornoServidor().urlApi,
        tenantSlug: entornoPublico().tenant,
        fetchImpl: opciones.fetchImpl,
        // El ingreso también se audita con la IP del usuario (login y login fallido).
        obtenerCabeceras: opciones.fetchImpl ? undefined : cabecerasDelUsuario,
      });
      const respuesta = await cliente.solicitar<SesionIngreso>("/v1/auth/ingreso", {
        method: "POST",
        cuerpo: {
          identificador: credenciales.identificador,
          contrasena: credenciales.contrasena,
        },
      });
      return {
        token: respuesta.accessToken,
        expiraEn: respuesta.expiraEn ?? null,
        debeOfrecerCambio: respuesta.debeOfrecerCambio === true,
      };
    },
  };
}
