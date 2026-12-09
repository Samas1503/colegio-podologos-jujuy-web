import "server-only";
import { entornoPublico } from "@/config/entorno";
import { entornoServidor } from "@/config/entorno-servidor";
import { crearClienteApi } from "@/lib/api/cliente";
import { crearRecursosApi } from "@/lib/api/recursos";
import { leerTokenSesion } from "@/lib/auth/cookie";

/**
 * API con la sesión del usuario, solo para Server Components y Server Actions.
 * Lee la cookie: usarla dentro de `<Suspense>` por `cacheComponents`.
 * Las respuestas no se cachean (`no-store`): son datos privados del legajo.
 */
export function apiServidor() {
  return crearRecursosApi(
    crearClienteApi({
      baseUrl: entornoServidor().urlApi,
      tenantSlug: entornoPublico().tenant,
      obtenerToken: leerTokenSesion,
    }),
  );
}
