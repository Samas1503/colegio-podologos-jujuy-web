import { entornoPublico } from "@/config/entorno";
import { crearClienteApi } from "@/lib/api/cliente";
import { rutasApi } from "@/lib/api/rutas";

/**
 * El cuerpo de estas respuestas no está congelado.
 * Cuando la API publique el esquema, reemplazar `unknown`.
 */
export function crearRecursosApi(
  cliente: ReturnType<typeof crearClienteApi> = crearClienteApi({
    baseUrl: entornoPublico().urlApi,
    tenantSlug: entornoPublico().tenant,
  }),
) {
  return {
    verificacionPublica: (matricula: string) =>
      cliente.solicitar<unknown>(rutasApi.verificacion(matricula)),
    padron: () => cliente.solicitar<unknown>(rutasApi.padron),
    sesion: () => cliente.solicitar<unknown>(rutasApi.sesion),
  };
}
