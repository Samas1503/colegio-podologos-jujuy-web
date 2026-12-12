import { entornoPublico } from "@/config/entorno";
import { entornoServidor } from "@/config/entorno-servidor";
import { rutasApi } from "@/lib/api/rutas";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * Proxy de la portada pública de un curso o evento (mismo origen, para `<img>` y caché del
 * navegador). Solo reenvía imágenes: el backend ya responde 404 si el contenido no está
 * publicado o no tiene portada.
 */
export async function GET(
  request: Request,
  contexto: RouteContext<"/api/publico/contenidos/[contenidoId]/portada">,
) {
  const { contenidoId } = await contexto.params;
  const noEncontrada = () =>
    new Response(null, { status: 404, headers: { "Cache-Control": "public, max-age=60" } });
  if (!UUID.test(contenidoId)) return noEncontrada();

  const base = entornoServidor().urlApi.replace(/\/+$/, "");
  const ip = request.headers.get("x-forwarded-for");
  const respuesta = await fetch(
    `${base}${rutasApi.portadaContenidoPublico(entornoPublico().tenant, contenidoId)}`,
    {
      cache: "no-store",
      headers: {
        Accept: "image/*",
        "X-Request-Id": crypto.randomUUID(),
        ...(ip ? { "X-Forwarded-For": ip } : {}),
      },
    },
  ).catch(() => null);

  const tipo = respuesta?.headers.get("content-type") ?? "";
  if (!respuesta?.ok || !respuesta.body || !tipo.startsWith("image/")) return noEncontrada();

  const headers = new Headers({
    "Content-Type": tipo,
    "Cache-Control": "public, max-age=300, stale-while-revalidate=600",
    "Content-Disposition": "inline",
    "X-Content-Type-Options": "nosniff",
  });
  const largo = respuesta.headers.get("content-length");
  if (largo) headers.set("Content-Length", largo);
  return new Response(respuesta.body, { status: 200, headers });
}
