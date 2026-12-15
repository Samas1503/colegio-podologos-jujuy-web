import "server-only";
import { entornoPublico } from "@/config/entorno";

/**
 * Variables de solo servidor. Ninguna es secreta: son rutas y nombres de driver.
 * El token de sesión vive en una cookie httpOnly, no en variables.
 */
export function entornoServidor() {
  const leer = (nombre: string) => {
    const valor = process.env[nombre];
    return valor && valor.length > 0 ? valor : undefined;
  };
  return {
    /** URL de la API para llamadas desde el servidor de Next. Sin barra final. */
    urlApi: (leer("API_BASE_URL") ?? entornoPublico().urlApi).replace(/\/+$/, ""),
  };
}
