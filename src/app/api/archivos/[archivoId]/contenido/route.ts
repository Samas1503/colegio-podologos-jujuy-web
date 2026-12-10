import { entornoPublico } from "@/config/entorno";
import { entornoServidor } from "@/config/entorno-servidor";
import { leerTokenSesion } from "@/lib/auth/cookie";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/** Proxy BFF de descarga autenticada. El archivo binario nunca queda público por URL. */
export async function GET(
  _request: Request,
  contexto: RouteContext<"/api/archivos/[archivoId]/contenido">,
) {
  const { archivoId } = await contexto.params;
  if (!UUID.test(archivoId)) return Response.json({ mensaje: "Archivo inválido" }, { status: 400 });
  const token = await leerTokenSesion();
  if (!token) return Response.json({ mensaje: "Ingrese para ver el archivo" }, { status: 401 });

  const base = entornoServidor().urlApi.replace(/\/+$/, "");
  const respuesta = await fetch(`${base}/v1/archivos/${archivoId}/contenido`, {
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${token}`,
      "X-Tenant-Slug": entornoPublico().tenant,
      "X-Request-Id": crypto.randomUUID(),
    },
  });
  const headers = new Headers();
  for (const clave of ["content-type", "content-length", "content-disposition"]) {
    const valor = respuesta.headers.get(clave);
    if (valor) headers.set(clave, valor);
  }
  headers.set("Cache-Control", "private, no-store");
  headers.set("X-Content-Type-Options", "nosniff");
  return new Response(respuesta.body, { status: respuesta.status, headers });
}
