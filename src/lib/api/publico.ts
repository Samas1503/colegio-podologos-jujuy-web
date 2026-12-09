import { entornoPublico } from "@/config/entorno";
import { crearClienteApi } from "@/lib/api/cliente";
import { crearRecursosApi } from "@/lib/api/recursos";

/**
 * API pública desde el navegador (P-42): sin token, sin cookies (`credentials: "omit"`)
 * y sin referer. Solo para operaciones `@Publico` como la verificación del QR.
 */
export function apiPublicaNavegador(fetchImpl: typeof fetch = fetch) {
  return crearRecursosApi(
    crearClienteApi({
      baseUrl: entornoPublico().urlApi,
      tenantSlug: entornoPublico().tenant,
      fetchImpl: (url, init) =>
        fetchImpl(url, { ...init, credentials: "omit", referrerPolicy: "no-referrer" }),
    }),
    entornoPublico().tenant,
  );
}
