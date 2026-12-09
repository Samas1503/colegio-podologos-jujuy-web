import "server-only";
import { entornoPublico } from "@/config/entorno";
import { entornoServidor } from "@/config/entorno-servidor";
import { crearClienteApi } from "@/lib/api/cliente";
import { crearRecursosApi } from "@/lib/api/recursos";
import { headers } from "next/headers";
import { leerTokenSesion } from "@/lib/auth/cookie";

/**
 * IP y agente del usuario para la auditoría del backend. La IP sale del proxy de entrada
 * (Vercel u otro) que ya puso `X-Forwarded-For`; Next la reenvía tal cual. El backend la acepta
 * solo desde proxies confiables (`TRUST_PROXY`).
 */
export async function cabecerasDelUsuario(): Promise<Record<string, string>> {
  const entrante = await headers();
  const resultado: Record<string, string> = {};
  const ip = entrante.get("x-forwarded-for") ?? entrante.get("x-real-ip");
  if (ip) resultado["X-Forwarded-For"] = ip;
  const agente = entrante.get("user-agent");
  if (agente) resultado["User-Agent"] = agente;
  return resultado;
}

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
      obtenerCabeceras: cabecerasDelUsuario,
    }),
    entornoPublico().tenant,
  );
}
